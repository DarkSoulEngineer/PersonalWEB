export interface PostListItem {
  id: string;
  title: string;
  author: string;
  category: string | null;
  tags: string[];
  created_at: string | null;
  updated_at: string | null;
  excerpt: string;
  reading_minutes: number;
}

/** Header photo for an article, with the attribution its licence requires. */
export interface PostCover {
  src: string;
  alt: string;
  position?: string;
  credit: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

export interface PostDetail extends PostListItem {
  description: string;
  content: string;
  cover: PostCover | null;
}

export interface Tag {
  id: string;
  name: string;
  posts_count: number;
}

export interface Profile {
  name: string;
  aliases: string[];
  photo: string;
  avatar: string;
  jobTitle: string;
  headline: string;
  location: string;
  bio: string;
  worksFor: string[];
  memberOf: string[];
  education: {
    school: string;
    faculty: string;
    domain: string;
    extracurriculars: string[];
  };
  skills: string[];
  github: {
    login: string;
    url: string;
  };
  links: { linkedin: string; github: string };
}

export interface Project {
  id: number;
  name: string;
  description: string;
  language: string;
  category: string;
  url: string;
  featured: boolean;
  github_updated_at: string | null;
}

export interface LanguageCount {
  language: string;
  count: number;
}

export interface ProjectCaseStudy {
  slug: string;
  title: string;
  description: string;
  reviewedAt: string;
  sources: { url: string }[];
  license?: string;
}

export interface Milestone {
  id: number;
  title: string;
  description: string;
  date: string | null;
  category: string;
  url: string | null;
  featured: boolean;
}

export interface CvEntry {
  id: string;
  organization: string;
  role: string;
  start?: string;
  end?: string;
  current: boolean;
  points: string[];
}

export interface CvSkillGroup {
  group: string;
  items: string[];
}

export interface CvHighlight {
  label: string;
  text: string;
  sources: string[];
}

export interface CvData {
  photo?: string;
  title: string;
  summary: string;
  summaryShort: string;
  contact: { email: string };
  highlights: CvHighlight[];
  experience: CvEntry[];
  community: CvEntry[];
  skillGroups: CvSkillGroup[];
  projectIds: number[];
  interests: string[];
  achievements: Milestone[];
}

export interface Cv extends Omit<CvData, "projectIds"> {
  profile: Profile;
  featuredProjects: Project[];
}
