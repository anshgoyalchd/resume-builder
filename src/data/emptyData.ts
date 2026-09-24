import { ResumeData } from '../types/resume';

export const emptyResumeData: ResumeData = {
  personalInfo: {
    fullName: '',
    phone: '',
    email: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  education: [],
  skills: {
    languages: '',
    frontend: '',
    backend: '',
    databases: '',
    tools: '',
    customCategories: [],
  },
  experience: [],
  projects: [],
  hackathons: [],
  certifications: [],
};
