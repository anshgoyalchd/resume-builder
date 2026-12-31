import React, { forwardRef } from 'react';
import { ResumeData, EducationItem } from '../../types/resume';

interface ResumeDocumentProps {
  data: ResumeData;
  fontSize?: number;
  contentRef?: React.RefObject<HTMLDivElement>;
}

const SectionHeading: React.FC<{ title: string; headingSizePt: number }> = ({ title, headingSizePt }) => (
  <div className="mb-[2.5px]">
    <h2
      className="font-bold tracking-wider uppercase font-latex text-black m-0 p-0 pb-[1.5px]"
      style={{ fontSize: `${headingSizePt}pt` }}
    >
      {title}
    </h2>
    <div className="w-full h-[0.75px] bg-black" />
  </div>
);

export const ResumeDocument = forwardRef<HTMLDivElement, ResumeDocumentProps>(
  ({ data, fontSize = 9.5, contentRef }, ref) => {
    const { personalInfo, skills } = data;
    const hiddenSections = data.hiddenSections ?? [];
    const showSection = (key: string) => !hiddenSections.includes(key as never);

    const education = showSection('education') ? data.education.filter((i) => !i.hidden) : [];
    const experience = showSection('experience') ? data.experience.filter((i) => !i.hidden) : [];
    const projects = showSection('projects') ? data.projects.filter((i) => !i.hidden) : [];
    const hackathons = showSection('hackathons') ? data.hackathons.filter((i) => !i.hidden) : [];
    const certifications = showSection('certifications') ? data.certifications.filter((i) => !i.hidden) : [];
    const showSkills = showSection('skills');

    const secondarySizePt = Math.max(7.5, fontSize - 0.5);
    const headingSizePt = fontSize + 1.5;
    const nameSizePt = Math.max(18, Math.min(26, 22 + (fontSize - 9.5) * 1.2));
    const lineHeight = fontSize <= 9 ? '1.22em' : '1.28em';

    const hasData =
      personalInfo.fullName ||
      education.length > 0 ||
      (showSkills && skills.languages) ||
      experience.length > 0 ||
      projects.length > 0 ||
      hackathons.length > 0 ||
      certifications.length > 0;

    const formatDates = (start: string, end: string, current: boolean) => {
      if (!start) return current ? 'Present' : end;
      if (current) return `${start} – Present`;
      if (!end) return start;
      
      const startMatch = start.match(/\b(19|20)\d{2}\b/);
      const endMatch = end.match(/\b(19|20)\d{2}\b/);
      
      if (startMatch && endMatch && startMatch[0] === endMatch[0]) {
        const year = startMatch[0];
        const cleanStart = start.replace(year, '').trim().replace(/,$/, '').trim();
        if (cleanStart) {
          return `${cleanStart} – ${end}`;
        }
      }
      return `${start} – ${end}`;
    };

    const formatDisplayUrl = (raw: string) =>
      raw.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

    // Group consecutive education items by institution + location
    interface GroupedEducation {
      institution: string;
      location: string;
      items: EducationItem[];
    }
    const groupedEducation: GroupedEducation[] = [];
    education.forEach((item) => {
      const lastGroup = groupedEducation[groupedEducation.length - 1];
      if (
        lastGroup &&
        lastGroup.institution.trim().toLowerCase() === item.institution.trim().toLowerCase() &&
        lastGroup.location.trim().toLowerCase() === item.location.trim().toLowerCase()
      ) {
        lastGroup.items.push(item);
      } else {
        groupedEducation.push({
          institution: item.institution,
          location: item.location,
          items: [item],
        });
      }
    });

    return (
      <div
        ref={ref}
        id="resume-a4-document"
        className="bg-white text-black font-latex select-text shadow-paper mx-auto box-border transition-all"
        style={{
          width: '210mm',
          minHeight: '297mm',
          height: '297mm',
          fontSize: `${fontSize}pt`,
          lineHeight,
          boxSizing: 'border-box',
          backgroundColor: '#ffffff',
          color: '#000000',
        }}
      >
        {!hasData ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 font-sans p-8">
            <p className="text-[15px] font-medium text-gray-600 mb-1">Your resume will appear here</p>
            <p className="text-[13px] text-gray-400 max-w-sm">
              Start filling in your information on the left, or click <strong>Sample</strong> in the top bar to preview a pre-formatted resume.
            </p>
          </div>
        ) : (
          <div 
            className="flex flex-col h-full justify-between overflow-hidden"
            style={{ padding: '6mm 10mm 8mm 10mm', boxSizing: 'border-box' }}
          >
            <div ref={contentRef}>
              {/* ==================== 1. HEADER (NAME + CONTACT INFO) ==================== */}
              <header className="text-center pb-1.5 mb-2.5">
                <h1
                  className="font-bold tracking-tight text-black leading-none uppercase font-latex"
                  style={{ fontSize: `${nameSizePt}pt` }}
                >
                  {personalInfo.fullName || 'YOUR NAME'}
                </h1>

                {/* Compact single-line contact information */}
                <div className="flex flex-wrap items-center justify-center gap-y-0.5 text-black mt-1.5 font-latex">
                  {personalInfo.phone && (
                    <a href={`tel:${personalInfo.phone.replace(/\s+/g, '')}`} className="text-black hover:underline">
                      {personalInfo.phone}
                    </a>
                  )}

                  {personalInfo.phone && personalInfo.email && <span className="select-none mx-1">|</span>}
                  {personalInfo.email && (
                    <a
                      href={`mailto:${personalInfo.email}`}
                      className="text-black hover:underline"
                    >
                      {personalInfo.email}
                    </a>
                  )}

                  {personalInfo.email && personalInfo.linkedin && <span className="select-none mx-1">|</span>}
                  {personalInfo.linkedin && (
                    <a
                      href={personalInfo.linkedin.startsWith('http') ? personalInfo.linkedin : `https://${personalInfo.linkedin}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-black hover:underline"
                    >
                      {formatDisplayUrl(personalInfo.linkedin)}
                    </a>
                  )}

                  {personalInfo.linkedin && personalInfo.github && <span className="select-none mx-1">|</span>}
                  {personalInfo.github && (
                    <a
                      href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-black hover:underline"
                    >
                      {formatDisplayUrl(personalInfo.github)}
                    </a>
                  )}

                  {(personalInfo.github || personalInfo.linkedin || personalInfo.email) && personalInfo.portfolio && (
                    <span className="select-none mx-1">|</span>
                  )}
                  {personalInfo.portfolio && (
                    <a
                      href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-black hover:underline"
                    >
                      {formatDisplayUrl(personalInfo.portfolio)}
                    </a>
                  )}
                </div>
              </header>

              {/* ==================== 2. EDUCATION ==================== */}
              {education.length > 0 && (
                <section className="mb-[5px]">
                  <SectionHeading title="Education" headingSizePt={headingSizePt} />

                  <div className="space-y-[4px]">
                    {groupedEducation.map((group, gIdx) => (
                      <div key={gIdx}>
                        <div className="flex justify-between items-baseline">
                          <span className="font-bold text-black">{group.institution}</span>
                          <span className="text-black text-right whitespace-nowrap">{group.location}</span>
                        </div>
                        {group.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-baseline">
                            <span className="text-black">
                              {item.degree}
                              {item.score && (
                                <>
                                  {' '}| <span className="text-black">{item.score}</span>
                                </>
                              )}
                            </span>
                            <span className="text-black text-right whitespace-nowrap">{item.endDate}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ==================== 3. TECHNICAL SKILLS ==================== */}
              {showSkills && (skills.languages ||
                skills.frontend ||
                skills.backend ||
                skills.databases ||
                skills.tools ||
                (skills.customCategories && skills.customCategories.length > 0)) && (
                <section className="mb-[5px]">
                  <SectionHeading title="Technical Skills" headingSizePt={headingSizePt} />

                  <div className="grid grid-cols-2 gap-x-6 gap-y-[1.5px]">
                    {skills.languages && (
                      <div>
                        <span className="font-bold">Languages:</span>{' '}
                        <span>{skills.languages}</span>
                      </div>
                    )}
                    {skills.frontend && (
                      <div>
                        <span className="font-bold">Frontend:</span>{' '}
                        <span>{skills.frontend}</span>
                      </div>
                    )}
                    {skills.backend && (
                      <div>
                        <span className="font-bold">Backend:</span>{' '}
                        <span>{skills.backend}</span>
                      </div>
                    )}
                    {skills.databases && (
                      <div>
                        <span className="font-bold">Databases:</span>{' '}
                        <span>{skills.databases}</span>
                      </div>
                    )}
                    {skills.tools && (
                      <div>
                        <span className="font-bold">Tools & Platforms:</span>{' '}
                        <span>{skills.tools}</span>
                      </div>
                    )}
                    {skills.customCategories &&
                      skills.customCategories.map((cat) => (
                        <div key={cat.id}>
                          <span className="font-bold">{cat.label}:</span>{' '}
                          <span>{cat.value}</span>
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {/* ==================== 4. EXPERIENCE ==================== */}
              {experience.length > 0 && (
                <section className="mb-[5px]">
                  <SectionHeading title="Experience" headingSizePt={headingSizePt} />

                  <div className="space-y-[3.5px]">
                    {experience.map((item) => (
                      <div key={item.id}>
                        {/* Single line: Role & Company on left, Location & Dates on right */}
                        <div className="flex justify-between items-baseline">
                          <div>
                            <span className="font-bold text-black">{item.role}</span>
                            {item.company && (
                              <>
                                {item.role && <span className="mx-1.5 text-black">|</span>}
                                <span className="italic text-black">{item.company}</span>
                              </>
                            )}
                          </div>
                          <div className="text-right whitespace-nowrap shrink-0 ml-4">
                            {item.location && (
                              <>
                                <span className="text-black">{item.location}</span>
                                {(item.startDate || item.endDate || item.current) && <span className="mx-1.5 text-black">|</span>}
                              </>
                            )}
                            <span className="text-black">
                              {formatDates(item.startDate, item.endDate, !!item.current)}
                            </span>
                          </div>
                        </div>

                        {/* Bullets with hanging indentation */}
                        {item.bullets.length > 0 && (
                          <div className="space-y-[1.5px] mt-[2px]">
                            {item.bullets.map((b, bIdx) => {
                              const cleanText = b.replace(/^[•*\-\s]+/, '');
                              if (!cleanText) return null;
                              return (
                                <div key={bIdx} className="flex items-start gap-1.5 text-black">
                                  <span className="shrink-0 select-none text-[0.78em] leading-[1.65em]">•</span>
                                  <span className="flex-1">{cleanText}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ==================== 5. PROJECTS ==================== */}
              {projects.length > 0 && (
                <section className="mb-[5px]">
                  <SectionHeading title="Projects" headingSizePt={headingSizePt} />

                  <div className="space-y-[3.5px]">
                    {projects.map((item) => (
                      <div key={item.id}>
                        <div className="flex justify-between items-baseline">
                          <div className="font-bold text-black">
                            <span>{item.name}</span>
                            {item.technologies && (
                              <span className="font-normal text-black" style={{ fontSize: `${secondarySizePt}pt` }}>
                                {' '}| <span className="italic">{item.technologies}</span>
                              </span>
                            )}
                          </div>

                          <div className="text-right space-x-1.5 shrink-0" style={{ fontSize: `${secondarySizePt}pt` }}>
                            {item.liveUrl && (
                              <a
                                href={item.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-black hover:underline"
                              >
                                Live Demo
                              </a>
                            )}
                            {item.liveUrl && item.githubUrl && <span>|</span>}
                            {item.githubUrl && (
                              <a
                                href={item.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-black hover:underline"
                              >
                                GitHub
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Bullets with hanging indentation */}
                        {item.bullets.length > 0 && (
                          <div className="space-y-[1.5px] mt-[2px]">
                            {item.bullets.map((b, bIdx) => {
                              const cleanText = b.replace(/^[•*\-\s]+/, '');
                              if (!cleanText) return null;
                              return (
                                <div key={bIdx} className="flex items-start gap-1.5 text-black">
                                  <span className="shrink-0 select-none text-[0.78em] leading-[1.65em]">•</span>
                                  <span className="flex-1">{cleanText}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ==================== 6. HACKATHONS & COMPETITIONS ==================== */}
              {hackathons.length > 0 && (
                <section className="mb-[5px]">
                  <SectionHeading title="Hackathons & Competitions" headingSizePt={headingSizePt} />

                  <div className="space-y-[3.5px]">
                    {hackathons.map((item) => (
                      <div key={item.id}>
                        <div className="flex justify-between items-baseline">
                          <div>
                            <span className="font-bold text-black">
                              {item.name}
                              {item.organizer && !item.name.toLowerCase().includes(item.organizer.toLowerCase()) && (
                                <span> | {item.organizer}</span>
                              )}
                            </span>
                            {item.role && (
                              <>
                                <span className="mx-1.5 text-black">|</span>
                                <span className="italic text-black">{item.role}</span>
                              </>
                            )}
                          </div>
                          <span className="text-black text-right whitespace-nowrap shrink-0 ml-4">{item.year}</span>
                        </div>

                        {/* Bullets */}
                        {item.bullets.length > 0 && (
                          <div className="space-y-[1.5px] mt-[2px]">
                            {item.bullets.map((b, bIdx) => {
                              const cleanText = b.replace(/^[•*\-\s]+/, '');
                              if (!cleanText) return null;
                              return (
                                <div key={bIdx} className="flex items-start gap-1.5 text-black">
                                  <span className="shrink-0 select-none text-[0.78em] leading-[1.65em]">•</span>
                                  <span className="flex-1">{cleanText}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ==================== 7. CERTIFICATIONS ==================== */}
              {certifications.length > 0 && (
                <section className="mb-[4px]">
                  <SectionHeading title="Certifications" headingSizePt={headingSizePt} />

                  <div className="space-y-[2px]">
                    {certifications.map((item) => (
                      <div key={item.id} className="flex justify-between items-baseline">
                        <div className="text-black">
                          {item.url ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold hover:underline"
                            >
                              {item.name}
                            </a>
                          ) : (
                            <span className="font-bold">{item.name}</span>
                          )}
                          {item.issuer && (
                            <span className="text-black"> – {item.issuer}</span>
                          )}
                        </div>
                        {item.year && <span className="text-black text-right whitespace-nowrap">{item.year}</span>}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);

ResumeDocument.displayName = 'ResumeDocument';
