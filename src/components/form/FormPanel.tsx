import React from 'react';
import { ResumeData, ResumeSectionKey } from '../../types/resume';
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
  onToggleSectionVisibility: (section: ResumeSectionKey) => void;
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
  onToggleSectionVisibility,
  onOpenApiKeyModal,
}) => {
  const hiddenSections = data.hiddenSections ?? [];
  const isSectionHidden = (key: ResumeSectionKey) => hiddenSections.includes(key);

  return (
    <div id="form-panel-container" className="h-full overflow-y-auto px-5 py-3 space-y-2">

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
        isHidden={isSectionHidden('education')}
        onToggleVisibility={() => onToggleSectionVisibility('education')}
      >
        <EducationForm education={data.education} onChange={onUpdateEducation} />
      </CollapsibleSection>

      {/* 3. Technical Skills */}
      <CollapsibleSection
        title="Technical Skills"
        defaultOpen={false}
        isHidden={isSectionHidden('skills')}
        onToggleVisibility={() => onToggleSectionVisibility('skills')}
      >
        <TechnicalSkillsForm skills={data.skills} onChange={onUpdateSkills} />
      </CollapsibleSection>

      {/* 4. Experience */}
      <CollapsibleSection
        title="Experience"
        badge={data.experience.length}
        defaultOpen={true}
        isHidden={isSectionHidden('experience')}
        onToggleVisibility={() => onToggleSectionVisibility('experience')}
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
        isHidden={isSectionHidden('projects')}
        onToggleVisibility={() => onToggleSectionVisibility('projects')}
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
        isHidden={isSectionHidden('hackathons')}
        onToggleVisibility={() => onToggleSectionVisibility('hackathons')}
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
        isHidden={isSectionHidden('certifications')}
        onToggleVisibility={() => onToggleSectionVisibility('certifications')}
      >
        <CertificationsForm
          certifications={data.certifications}
          onChange={onUpdateCertifications}
        />
      </CollapsibleSection>
    </div>
  );
};
