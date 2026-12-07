export interface NavItem {
  label: string;
  href: string;
  sectionId: string;
}

export type ProjectCategoryGroup = 'FULLSTACK' | 'MOBILE' | 'WEB';

export type ProjectIconKind =
  | 'shield'
  | 'layers'
  | 'shopping'
  | 'globe'
  | 'terminal'
  | 'plane'
  | 'compass'
  | 'bus';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  group: ProjectCategoryGroup;
  category: string;
  badge: string;
  description: string;
  highlights: string[];
  technologies: string[];
  liveUrl?: string;
  liveLabel?: string;
  urlNote?: string;
  iconKind: ProjectIconKind;
  thumbnailSrc?: string;
  thumbnailAlt?: string;
}

export type SkillCategoryKey =
  | 'LANGUAGES'
  | 'FRONTEND_MOBILE'
  | 'BACKEND_APIS'
  | 'DATA_REALTIME'
  | 'SECURITY_TESTING'
  | 'DEVOPS_TOOLS';

export interface SkillCategory {
  key: SkillCategoryKey;
  label: string;
  summary: string;
  items: {
    name: string;
    role: string;
  }[];
}

export interface ExperienceItem {
  id: string;
  order: string;
  statusLabel: string;
  role: string;
  company: string;
  location: string;
  period: string;
  responsibilities: string[];
  stack: string[];
}

export interface AdditionalExperienceItem {
  title: string;
  period: string;
  description: string;
  url?: string;
  urlLabel?: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
}

export interface ServiceItem {
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
}
