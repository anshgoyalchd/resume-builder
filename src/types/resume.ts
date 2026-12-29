export interface PersonalInfo {
  fullName: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  portfolio?: string;
}

export type EducationLevel = 'college' | 'class12' | 'class10' | 'custom';

export type ResumeSectionKey =
  | 'education'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'hackathons'
  | 'certifications';

export interface EducationItem {
  id: string;
  type: EducationLevel;
  institution: string;
  location: string;
  degree: string; // e.g. "B.E. – Computer Science & Engineering", "Class XII – Science (PCM + CS)", "Class X"
  score: string; // e.g. "CGPA: 7.75/10.0", "82.4%", "92.4%"
  startDate?: string;
  endDate: string; // e.g. "July 2024 – May 2028", "2024", "2022"
  hidden?: boolean;
}

export interface SkillCategory {
  id: string;
  label: string;
  value: string;
}

export interface TechnicalSkills {
  languages: string;
  frontend: string;
  backend: string;
  databases: string;
  tools: string;
  customCategories: SkillCategory[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
  hidden?: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  liveUrl?: string;
  githubUrl?: string;
  technologies: string;
  bullets: string[];
  hidden?: boolean;
}

export interface HackathonItem {
  id: string;
  name: string;
  organizer: string;
  role: string;
  year: string;
  bullets: string[];
  hidden?: boolean;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year?: string;
  url?: string;
  hidden?: boolean;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  education: EducationItem[];
  skills: TechnicalSkills;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  hackathons: HackathonItem[];
  certifications: CertificationItem[];
  hiddenSections?: ResumeSectionKey[];
}
