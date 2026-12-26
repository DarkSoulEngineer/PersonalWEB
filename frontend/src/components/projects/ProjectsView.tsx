"use client";

import { useState } from "react";
import { languageColor } from "@/lib/projects";
import type { LanguageCount, Project } from "@/lib/types";
import ProjectCard from "./ProjectCard";

export default function ProjectsView({
  projects,
  languages,
}: {
  projects: Project[];
  languages: LanguageCount[];
}) {
  const [activeLanguage, setActiveLanguage] = useState("");

  const matchesLanguage = (project: Project) =>
    !activeLanguage || project.language === activeLanguage;

  const flagships = projects.filter((project) => project.featured && matchesLanguage(project));
  const archive = projects.filter((project) => !project.featured && matchesLanguage(project));
  const visibleCount = flagships.length + archive.length;

  return (
    <>
      <div className="chip-row" role="group" aria-label="Filter by language">
        <button
          type="button"
          onClick={() => setActiveLanguage("")}
          className="chip"
          aria-pressed={activeLanguage === ""}
        >
          All <span className="chip-count">{projects.length}</span>
        </button>
        {languages.map((l) => (
          <button
            key={l.language}
            type="button"
            onClick={() => setActiveLanguage(l.language)}
            className="chip"
            aria-pressed={activeLanguage === l.language}
          >
            <span className="lang-dot" style={{ backgroundColor: languageColor(l.language) }} aria-hidden />
            {l.language} <span className="chip-count">{l.count}</span>
          </button>
        ))}
      </div>

      <p className="results-count" role="status">
        {visibleCount} {visibleCount === 1 ? "project" : "projects"}
        {activeLanguage ? ` in ${activeLanguage}` : ""}
      </p>

      {flagships.length > 0 ? (
        <ul className="card-grid">
          {flagships.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No flagship projects match this filter.</p>
      )}

      {archive.length > 0 ? (
        <details className="project-archive">
          <summary className="project-archive__summary">
            <span className="project-archive__title">Experiments / Archive</span>
            <span className="project-archive__count">{archive.length}</span>
          </summary>
          <p className="project-archive__note">
            Smaller utilities, learning builds, and experiments kept for reference.
          </p>
          <ul className="card-grid">
            {archive.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
