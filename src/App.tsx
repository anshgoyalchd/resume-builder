import React, { useState, useRef } from 'react';
import { TopNavbar } from './components/header/TopNavbar';
import { FormPanel } from './components/form/FormPanel';
import { PreviewPanel } from './components/preview/PreviewPanel';
import { ApiKeyModal } from './components/common/ApiKeyModal';
import { useResumeStorage } from './hooks/useResumeStorage';
import { downloadResumePdf, printResume } from './services/pdf/pdfExport';
import { FileText, Eye } from 'lucide-react';

export const App: React.FC = () => {
  const {
    data,
    setData,
    lastSaved,
    isSaving,
    loadSample,
    startBlank,
    updatePersonalInfo,
    updateEducation,
    updateSkills,
    updateExperience,
    updateProjects,
    updateHackathons,
    updateCertifications,
    toggleSectionVisibility,
  } = useResumeStorage();

  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('resume_font_size_pt');
      const parsed = saved ? parseFloat(saved) : NaN;
      if (!Number.isNaN(parsed) && parsed >= 8 && parsed <= 11.5) return parsed;
    } catch {
      // Ignore storage errors
    }
    return 9.5;
  });
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const resumeRef = useRef<HTMLDivElement>(null);

  const handleFontSizeChange = (nextSize: number) => {
    setFontSize(nextSize);
    try {
      localStorage.setItem('resume_font_size_pt', String(nextSize));
    } catch {
      // Ignore storage errors
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const filename = data.personalInfo.fullName
        ? `${data.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.pdf`
        : 'Resume.pdf';
      await downloadResumePdf(data, filename, { fontSizePt: fontSize });
    } catch (err) {
      console.error('Failed to download PDF:', err);
      alert('Could not generate PDF. Please try using the Print button to save as PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => {
    printResume();
  };

  const handleExportData = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resume-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed === 'object' && 'personalInfo' in parsed) {
        setData(parsed);
      } else {
        alert('Invalid resume data format.');
      }
    } catch (e) {
      alert('Failed to parse JSON file.');
    }
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-white text-[#111111] print:h-auto print:overflow-visible">
      {/* Top Navbar */}
      <TopNavbar
        lastSaved={lastSaved}
        isSaving={isSaving}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onLoadSample={loadSample}
        onStartBlank={startBlank}
        onPrint={handlePrint}
        onExportPdf={handleExportPdf}
        isExportingPdf={isExportingPdf}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden flex items-center justify-around border-b border-gray-200 bg-white px-4 py-2 sticky top-[60px] z-30 print:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`flex items-center gap-1.5 px-4 py-1.5 text-[13px] font-medium rounded-lg transition-colors ${
            mobileTab === 'form'
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FileText size={15} />
          <span>Editor</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex items-center gap-1.5 px-4 py-1.5 text-[13px] font-medium rounded-lg transition-colors ${
            mobileTab === 'preview'
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Eye size={15} />
          <span>A4 Preview</span>
        </button>
      </div>

      {/* Main Two-Panel Layout */}
      <main className="flex-1 min-h-0 flex flex-col lg:flex-row lg:h-[calc(100vh-60px)] lg:overflow-hidden print:overflow-visible print:h-auto">
        {/* Left Panel: Form Input */}
        <section
          className={`lg:w-[42%] xl:w-[40%] lg:h-full min-h-0 border-r border-[#eeeeee] bg-white flex flex-col print:hidden ${
            mobileTab === 'form' ? 'block' : 'hidden lg:flex'
          }`}
        >
          <FormPanel
            data={data}
            onUpdatePersonalInfo={updatePersonalInfo}
            onUpdateEducation={updateEducation}
            onUpdateSkills={updateSkills}
            onUpdateExperience={updateExperience}
            onUpdateProjects={updateProjects}
            onUpdateHackathons={updateHackathons}
            onUpdateCertifications={updateCertifications}
            onToggleSectionVisibility={toggleSectionVisibility}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
          />
        </section>

        {/* Right Panel: Live A4 Preview */}
        <section
          className={`lg:w-[58%] xl:w-[60%] lg:h-full min-h-0 bg-[#f5f5f5] flex flex-col print:w-full print:flex ${
            mobileTab === 'preview' ? 'block' : 'hidden lg:flex'
          }`}
        >
          <PreviewPanel
            data={data}
            resumeRef={resumeRef}
            fontSize={fontSize}
            onChangeFontSize={handleFontSizeChange}
          />
        </section>
      </main>

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
    </div>
  );
};

export default App;
