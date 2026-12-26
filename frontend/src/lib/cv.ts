import cvJson from "../../data/cv.json";

import { parseCv } from "./cv-schema";
import { getProfile } from "./profile";
import { getProjects } from "./projects";
import type { Cv } from "./types";

export function getCv(): Cv {
  const projects = getProjects();
  const { projectIds, ...cv } = parseCv(cvJson, { projectIds: projects.map((project) => project.id) });

  return {
    ...cv,
    profile: getProfile(),
    featuredProjects: projectIds.flatMap((id) => projects.filter((project) => project.id === id)),
  };
}
