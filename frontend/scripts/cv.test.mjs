import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

await import("./ts-loader.mjs");

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const cvJson = readJson("../data/cv.json");
const projects = readJson("../data/projects.json");
const { parseCv } = await import("../src/lib/cv-schema.ts");
const { formatPeriod } = await import("../src/lib/cv-format.ts");
const { getCv } = await import("../src/lib/cv.ts");
const { default: CvView } = await import("../src/components/cv/CvView.tsx");

const known = { projectIds: projects.map((project) => project.id) };
const clone = () => structuredClone(cvJson);

function decode(html) {
  return html
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function section(html, id) {
  const match = html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`));
  assert.ok(match, `section #${id} is rendered`);
  return decode(match[0]);
}

test("cv.json passes the guard and every highlight points at an existing entry", () => {
  const cv = parseCv(cvJson, known);
  assert.ok(cv.highlights.length >= 3 && cv.highlights.length <= 4);
});

test("the guard names the field that is missing or malformed", () => {
  const noSummary = clone();
  delete noSummary.summary;
  assert.throws(() => parseCv(noSummary, known), /"summary" must be a non-empty string/);

  const noRole = clone();
  delete noRole.experience[0].role;
  assert.throws(() => parseCv(noRole, known), /"experience\[0\]\.role"/);

  const badMonth = clone();
  badMonth.experience[2].start = "May 2025";
  assert.throws(() => parseCv(badMonth, known), /"experience\[2\]\.start" must be a "YYYY-MM" month/);
});

test("a highlight cannot reference an entry that does not exist", () => {
  const unknownEntry = clone();
  unknownEntry.highlights[0].sources = ["achievements:9999"];
  assert.throws(() => parseCv(unknownEntry, known), /"highlights\[0\]\.sources\[0\]".*achievements:9999/);

  const unknownCollection = clone();
  unknownCollection.highlights[0].sources = ["awards:1"];
  assert.throws(() => parseCv(unknownCollection, known), /"highlights\[0\]\.sources\[0\]"/);

  const unknownProject = clone();
  unknownProject.projectIds = [9999];
  assert.throws(() => parseCv(unknownProject, known), /"projectIds".*9999/);
});

test("the guard rejects unknown keys, impossible dates and inconsistent periods", () => {
  const topLevel = clone();
  topLevel.sumary = "typo";
  assert.throws(() => parseCv(topLevel, known), /"cv\.sumary" is not a known field/);

  const entryKey = clone();
  entryKey.community[0].period = "2026";
  assert.throws(() => parseCv(entryKey, known), /"community\[0\]\.period" is not a known field/);

  const month13 = clone();
  month13.experience[2].start = "2025-13";
  assert.throws(() => parseCv(month13, known), /"experience\[2\]\.start" must be a "YYYY-MM" month/);

  const badDay = clone();
  badDay.achievements[0].date = "2025-02-30";
  assert.throws(() => parseCv(badDay, known), /"achievements\[0\]\.date" must be a real "YYYY-MM-DD" date/);

  const reversed = clone();
  reversed.experience[2].start = "2025-07";
  assert.throws(() => parseCv(reversed, known), /"experience\[2\]\.end" must be on or after start \(2025-07\)/);

  const currentWithEnd = clone();
  currentWithEnd.experience[0].end = "2026-01";
  assert.throws(() => parseCv(currentWithEnd, known), /"experience\[0\]\.end" must be absent for a current entry/);
});

test("the guard rejects unknown keys on every object type", () => {
  const targets = [
    ["contact", (cv) => cv.contact],
    ["skillGroups[0]", (cv) => cv.skillGroups[0]],
    ["achievements[0]", (cv) => cv.achievements[0]],
    ["highlights[0]", (cv) => cv.highlights[0]],
  ];
  for (const [path, pick] of targets) {
    const cv = clone();
    pick(cv).extra = "typo";
    assert.throws(() => parseCv(cv, known), new RegExp(`"${path.replace(/[[\]]/g, "\\$&")}\\.extra" is not a known field`), path);
  }
});

test("the guard rejects duplicate ids, duplicate labels and malformed sources", () => {
  const duplicateAchievement = clone();
  duplicateAchievement.achievements[1].id = duplicateAchievement.achievements[0].id;
  assert.throws(() => parseCv(duplicateAchievement, known), /"achievements" must be unique \(duplicate id/);

  const duplicateLabel = clone();
  duplicateLabel.highlights[1].label = duplicateLabel.highlights[0].label;
  assert.throws(() => parseCv(duplicateLabel, known), /"highlights" must be unique \(duplicate label/);

  for (const source of ["achievements:12:extra", "achievements: 12", "achievements", "Achievements:12"]) {
    const malformed = clone();
    malformed.highlights[0].sources = [source];
    assert.throws(() => parseCv(malformed, known), /"highlights\[0\]\.sources\[0\]" must be a "collection:id" reference/, source);
  }
});

test("periods render Present for current roles and stay empty without dates", () => {
  assert.equal(formatPeriod({ current: true }), "Present");
  assert.equal(formatPeriod({ start: "2024-03", current: true }), "Mar 2024 – Present");
  assert.equal(formatPeriod({ start: "2025-05", end: "2025-06", current: false }), "May–Jun 2025");
  assert.equal(formatPeriod({ start: "2019-08", end: "2022-05", current: false }), "Aug 2019 – May 2022");
  assert.equal(formatPeriod({ current: false }), "");
});

test("the CV page renders one summary source, paid roles only, and project descriptions", () => {
  const cv = getCv();
  const html = renderToStaticMarkup(createElement(CvView, { cv }));

  assert.ok(html.includes(`<h1 class="cv-name">${cv.profile.name}</h1>`));
  assert.ok(decode(html).includes(`<p class="cv-title">${cv.title}</p>`));
  assert.ok(decode(html).includes(`<p class="cv-text cv-summary--full">${cv.summary}</p>`));
  assert.ok(decode(html).includes(`<p class="cv-text cv-summary--print">${cv.summaryShort}</p>`));

  const experience = section(html, "experience");
  for (const job of cv.experience) assert.ok(experience.includes(job.role), `${job.role} is under Experience`);
  for (const entry of cv.community) {
    assert.ok(!experience.includes(entry.organization), `${entry.organization} is not under Experience`);
  }

  const community = section(html, "community");
  for (const entry of cv.community) assert.ok(community.includes(entry.organization));
  assert.equal(community.match(/cv-entry__date/g)?.length, 1, "undated community entries render no date cell");

  const work = section(html, "work");
  for (const project of cv.featuredProjects) assert.ok(work.includes(project.description));

  const highlights = section(html, "highlights");
  for (const item of cv.highlights) assert.ok(highlights.includes(item.text));

  const printHidden = (name, scope) => {
    const entry = scope.match(new RegExp(`<li class="([^"]*)">(?:(?!</li>)[\\s\\S])*?${name}`));
    assert.ok(entry, `${name} entry is rendered`);
    return entry[1].includes("cv-entry--highlighted");
  };
  assert.ok(printHidden("InfoTRON 2026", community), "a highlighted community entry is hidden in print");
  assert.ok(!printHidden("DefCamp", community), "other community entries stay in print");
  assert.ok(section(html, "achievements").includes("cv-entry--highlighted"));
  assert.equal(
    section(html, "achievements").match(/cv-entry__kind/g)?.length,
    cv.achievements.length,
    "every achievement is labelled with its type",
  );

  assert.ok(!decode(html).includes("XDR_C2"), "XDR_C2 stays off the CV");
});

test("the CV page has no at-a-glance stats table", () => {
  const cv = getCv();
  const html = renderToStaticMarkup(createElement(CvView, { cv }));

  assert.ok(!html.includes("cv-stats"), "the stats table markup is not rendered");
  assert.ok(!html.includes("At a glance"), "the stats table label is not rendered");
});
