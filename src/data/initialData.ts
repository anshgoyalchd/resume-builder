import { ResumeData } from '../types/resume';

export const initialSampleData: ResumeData = {
  personalInfo: {
    fullName: 'Ansh Goyal',
    phone: '+91 98765 43210',
    email: 'anshgoyal.dev@gmail.com',
    linkedin: 'https://linkedin.com/in/anshgoyal',
    github: 'https://github.com/anshgoyal',
    portfolio: 'https://anshgoyal.dev',
  },
  education: [
    {
      id: 'edu-college',
      type: 'college',
      institution: 'Chandigarh University',
      location: 'Mohali, Punjab, India',
      degree: 'B.E. – Computer Science & Engineering',
      score: 'CGPA: 7.75/10.0',
      startDate: 'July 2024',
      endDate: 'July 2024 – May 2028',
    },
    {
      id: 'edu-class12',
      type: 'class12',
      institution: 'Chandigarh Baptist School',
      location: 'Chandigarh, India',
      degree: 'Class XII – Science (PCM + CS)',
      score: '82.4%',
      endDate: '2024',
    },
    {
      id: 'edu-class10',
      type: 'class10',
      institution: 'Chandigarh Baptist School',
      location: 'Chandigarh, India',
      degree: 'Class X',
      score: '92.4%',
      endDate: '2022',
    },
  ],
  skills: {
    languages: 'C, C++, Java, Python, JavaScript, TypeScript',
    frontend: 'React, Next.js, HTML5, CSS3, Tailwind CSS',
    backend: 'Node.js, Express.js, REST APIs',
    databases: 'MongoDB, MySQL, PostgreSQL',
    tools: 'Git, GitHub, AWS, Docker, Postman',
    customCategories: [],
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Full Stack Web Developer Intern',
      company: 'Expert Techrogers Pvt. Ltd.',
      location: 'Zirakpur, Punjab',
      startDate: 'May 2026',
      endDate: 'July 2026',
      current: false,
      bullets: [
        '• Engineered responsive web applications utilizing React and Node.js, delivering high-performance features for internal business platforms.',
        '• Implemented secure RESTful API endpoints and integrated MongoDB schemas, accelerating data transaction speeds by 25%.',
        '• Collaborated with senior engineers using Git version control and participated in daily standups and agile code reviews.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'AstroAI',
      liveUrl: 'https://astroai-demo.vercel.app',
      githubUrl: 'https://github.com/anshgoyal/astroai',
      technologies: 'React, Node.js, Express.js, MongoDB, Gemini API',
      bullets: [
        '• Architected a full-stack AI-powered analytics platform integrating Gemini API to provide real-time automated document synthesis.',
        '• Implemented secure JWT-based authentication and role-based access control protecting sensitive multi-tenant user records.',
        '• Deployed backend microservices using Docker and automated CI/CD pipelines for zero-downtime releases.',
      ],
    },
    {
      id: 'proj-2',
      name: 'ResumeCraft – One-Page ATS Builder',
      liveUrl: 'https://resumecraft.dev',
      githubUrl: 'https://github.com/anshgoyal/resumecraft',
      technologies: 'React, TypeScript, Tailwind CSS, jsPDF',
      bullets: [
        '• Engineered an ATS-optimized resume builder generating pixel-perfect single-page A4 PDFs with instant DOM overflow recalculation.',
        '• Implemented client-side local caching and state synchronization to guarantee zero data loss during network disruptions.',
      ],
    },
  ],
  hackathons: [
    {
      id: 'hack-1',
      name: 'Technoxian 9.0 – World Robotics Championship',
      organizer: 'AICRA',
      role: 'Participant – RC Electric Car Race',
      year: '2025',
      bullets: [
        '• Represented Chandigarh University in the RC Electric Car Racing division against 120+ international collegiate teams.',
        '• Secured Top 10 globally among participating teams through aerodynamic chassis tuning and motor telemetry optimization.',
      ],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Internet of Things',
      issuer: 'NPTEL (IIT Kharagpur)',
      year: '2024',
      url: 'https://nptel.ac.in',
    },
    {
      id: 'cert-2',
      name: 'Python for Data Science',
      issuer: 'IBM Cognitive Class',
      year: '2023',
      url: 'https://cognitiveclass.ai',
    },
    {
      id: 'cert-3',
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      year: '2024',
    },
  ],
};
