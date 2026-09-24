import React from 'react';
import { ResumeData } from '../../types/resume';
import { CollapsibleSection } from './CollapsibleSection';
import { PersonalInfoForm } from './PersonalInfoForm';
import { EducationForm } from './EducationForm';
import { TechnicalSkillsForm } from './TechnicalSkillsForm';
import { ExperienceForm } from './ExperienceForm';
import { ProjectsForm } from './ProjectsForm';
import { HackathonsForm } from './HackathonsForm';
import { CertificationsForm } from './CertificationsForm';

interface FormPanelProps {
  data: ResumeData;
  onUpdatePersonalInfo: (info: Partial<ResumeData['personalInfo']>) => void;
  onUpdateEducation: (education: ResumeData['education']) => void;
  onUpdateSkills: (skills: Partial<ResumeData['skills']>) => void;
  onUpdateExperience: (experience: ResumeData['experience']) => void;
  onUpdateProjects: (projects: ResumeData['projects']) => void;
  onUpdateHackathons: (hackathons: ResumeData['hackathons']) => void;
  onUpdateCertifications: (certifications: ResumeData['certifications']) => void;
  onOpenApiKeyModal: () => void;
}

export const FormPanel: React.FC<FormPanelProps> = ({
  data,
  onUpdatePersonalInfo,
  onUpdateEducation,
  onUpdateSkills,
  onUpdateExperience,
  onUpdateProjects,
  onUpdateHackathons,
  onUpdateCertifications,
  onOpenApiKeyModal,
}) => {
  return (
    <div id="form-panel-container" className="h-full overflow-y-auto px-5 py-6 space-y-2">
      <div className="mb-4">
        <h1 className="text-[20px] font-semibold text-gray-900 tracking-tight">Resume Content</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Fill out your details below. The A4 preview will update in real time.
        </p>
      </div>

      {/* 1. Personal Information */}
      <CollapsibleSection
        title="Personal Information"
        subtitle={data.personalInfo.fullName || 'Contact Details'}
        defaultOpen={true}
      >
        <PersonalInfoForm data={data.personalInfo} onChange={onUpdatePersonalInfo} />
      </CollapsibleSection>

      {/* 2. Education */}
      <CollapsibleSection
        title="Education"
        badge={data.education.length}
        defaultOpen={true}
      >
        <EducationForm education={data.education} onChange={onUpdateEducation} />
      </CollapsibleSection>

      {/* 3. Technical Skills */}
      <CollapsibleSection
        title="Technical Skills"
        defaultOpen={false}
      >
        <TechnicalSkillsForm skills={data.skills} onChange={onUpdateSkills} />
      </CollapsibleSection>

      {/* 4. Experience */}
      <CollapsibleSection
        title="Experience"
        badge={data.experience.length}
        defaultOpen={true}
      >
        <ExperienceForm
          experience={data.experience}
          onChange={onUpdateExperience}
          onOpenApiKeyModal={onOpenApiKeyModal}
        />
      </CollapsibleSection>

      {/* 5. Projects */}
      <CollapsibleSection
        title="Projects"
        badge={data.projects.length}
        defaultOpen={true}
      >
        <ProjectsForm
          projects={data.projects}
          onChange={onUpdateProjects}
          onOpenApiKeyModal={onOpenApiKeyModal}
        />
      </CollapsibleSection>

      {/* 6. Hackathons & Competitions */}
      <CollapsibleSection
        title="Hackathons & Competitions"
        badge={data.hackathons.length}
        defaultOpen={false}
      >
        <HackathonsForm
          hackathons={data.hackathons}
          onChange={onUpdateHackathons}
          onOpenApiKeyModal={onOpenApiKeyModal}
        />
      </CollapsibleSection>

      {/* 7. Certifications */}
      <CollapsibleSection
        title="Certifications"
        badge={data.certifications.length}
        defaultOpen={false}
      >
        <CertificationsForm
          certifications={data.certifications}
          onChange={onUpdateCertifications}
        />
      </CollapsibleSection>
    </div>
  );
};
