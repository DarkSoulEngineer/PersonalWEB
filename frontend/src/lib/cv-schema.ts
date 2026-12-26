import type { CvData, CvEntry, CvHighlight, CvSkillGroup, Milestone } from "./types";

type Obj = Record<string, unknown>;
type Parser<T> = (value: unknown, path: string) => T;

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SOURCE = /^([a-z]+):([^:\s]+)$/;
const ENTRY_KEYS = ["id", "organization", "role", "start", "end", "current", "points"];
const CV_KEYS = [
  "photo",
  "title",
  "summary",
  "summaryShort",
  "contact",
  "highlights",
  "experience",
  "community",
  "skillGroups",
  "projectIds",
  "interests",
  "achievements",
];

function fail(path: string, expected: string): never {
  throw new Error(`Invalid cv.json: "${path}" must be ${expected}.`);
}

function object(value: unknown, path: string): Obj {
  if (typeof value !== "object" || value === null || Array.isArray(value)) fail(path, "an object");
  return value as Obj;
}

const text: Parser<string> = (value, path) =>
  typeof value === "string" && value.trim() !== "" ? value : fail(path, "a non-empty string");

const flag: Parser<boolean> = (value, path) => (typeof value === "boolean" ? value : fail(path, "true or false"));

const integer: Parser<number> = (value, path) => (Number.isInteger(value) ? (value as number) : fail(path, "an integer"));

const month: Parser<string> = (value, path) =>
  typeof value === "string" && MONTH.test(value) ? value : fail(path, 'a "YYYY-MM" month');

function isCalendarDate(value: string): boolean {
  const [year, monthNumber, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, monthNumber - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === monthNumber - 1 && parsed.getUTCDate() === day;
}

const date: Parser<string> = (value, path) =>
  typeof value === "string" && DATE.test(value) && isCalendarDate(value)
    ? value
    : fail(path, 'a real "YYYY-MM-DD" date');

function exactKeys(o: Obj, allowed: readonly string[], path: string): void {
  const extra = Object.keys(o).find((key) => !allowed.includes(key));
  if (extra !== undefined) throw new Error(`Invalid cv.json: "${path}.${extra}" is not a known field.`);
}

function list<T>(value: unknown, path: string, item: Parser<T>): T[] {
  if (!Array.isArray(value)) fail(path, "an array");
  return value.map((entry, index) => item(entry, `${path}[${index}]`));
}

function optional<T>(value: unknown, path: string, parse: Parser<T>): T | undefined {
  return value === undefined ? undefined : parse(value, path);
}

function nullable<T>(value: unknown, path: string, parse: Parser<T>): T | null {
  return value === null ? null : parse(value, path);
}

function entry(value: unknown, path: string): CvEntry {
  const o = object(value, path);
  exactKeys(o, ENTRY_KEYS, path);
  const parsed: CvEntry = {
    id: text(o.id, `${path}.id`),
    organization: text(o.organization, `${path}.organization`),
    role: text(o.role, `${path}.role`),
    start: optional(o.start, `${path}.start`, month),
    end: optional(o.end, `${path}.end`, month),
    current: flag(o.current, `${path}.current`),
    points: list(o.points, `${path}.points`, text),
  };
  if (parsed.current && parsed.end !== undefined) fail(`${path}.end`, "absent for a current entry");
  if (parsed.start !== undefined && parsed.end !== undefined && parsed.start > parsed.end) {
    fail(`${path}.end`, `on or after start (${parsed.start})`);
  }
  return parsed;
}

function skillGroup(value: unknown, path: string): CvSkillGroup {
  const o = object(value, path);
  exactKeys(o, ["group", "items"], path);
  return { group: text(o.group, `${path}.group`), items: list(o.items, `${path}.items`, text) };
}

function milestone(value: unknown, path: string): Milestone {
  const o = object(value, path);
  exactKeys(o, ["id", "title", "description", "date", "category", "url", "featured"], path);
  return {
    id: integer(o.id, `${path}.id`),
    title: text(o.title, `${path}.title`),
    description: text(o.description, `${path}.description`),
    date: nullable(o.date, `${path}.date`, date),
    category: text(o.category, `${path}.category`),
    url: nullable(o.url, `${path}.url`, text),
    featured: flag(o.featured, `${path}.featured`),
  };
}

function highlight(value: unknown, path: string): CvHighlight {
  const o = object(value, path);
  exactKeys(o, ["label", "text", "sources"], path);
  const sources = list(o.sources, `${path}.sources`, text);
  if (sources.length === 0) fail(`${path}.sources`, "a list with at least one source");
  return { label: text(o.label, `${path}.label`), text: text(o.text, `${path}.text`), sources };
}

function unique(values: string[], path: string, what: string): string[] {
  const repeated = values.find((value, index) => values.indexOf(value) !== index);
  if (repeated !== undefined) fail(path, `unique (duplicate ${what} "${repeated}")`);
  return values;
}

export function parseSource(source: string, path = "source"): { collection: string; id: string } {
  const match = SOURCE.exec(source);
  if (!match) fail(path, `a "collection:id" reference (got "${source}")`);
  return { collection: match[1], id: match[2] };
}

export function parseCv(raw: unknown, known: { projectIds: readonly number[] }): CvData {
  const o = object(raw, "cv");
  exactKeys(o, CV_KEYS, "cv");
  const contact = object(o.contact, "contact");
  exactKeys(contact, ["email"], "contact");
  const experience = list(o.experience, "experience", entry);
  const community = list(o.community, "community", entry);
  const achievements = list(o.achievements, "achievements", milestone);
  const projectIds = list(o.projectIds, "projectIds", integer);

  const sourceIds: Record<string, string[]> = {
    experience: unique(experience.map((item) => item.id), "experience", "id"),
    community: unique(community.map((item) => item.id), "community", "id"),
    achievements: unique(achievements.map((item) => String(item.id)), "achievements", "id"),
    projects: known.projectIds.map(String),
  };
  for (const id of projectIds) {
    if (!known.projectIds.includes(id)) fail("projectIds", `a list of existing project ids (unknown id ${id})`);
  }

  const highlights = list(o.highlights, "highlights", highlight);
  unique(highlights.map((item) => item.label), "highlights", "label");
  highlights.forEach((item, index) => {
    item.sources.forEach((source, sourceIndex) => {
      const path = `highlights[${index}].sources[${sourceIndex}]`;
      const { collection, id } = parseSource(source, path);
      if (!Object.hasOwn(sourceIds, collection) || !sourceIds[collection].includes(id)) {
        fail(path, `a reference to an existing entry (got "${source}")`);
      }
    });
  });

  return {
    photo: optional(o.photo, "photo", text),
    title: text(o.title, "title"),
    summary: text(o.summary, "summary"),
    summaryShort: text(o.summaryShort, "summaryShort"),
    contact: { email: text(contact.email, "contact.email") },
    highlights,
    experience,
    community,
    skillGroups: list(o.skillGroups, "skillGroups", skillGroup),
    projectIds,
    interests: list(o.interests, "interests", text),
    achievements,
  };
}
