import React, { useRef } from 'react';
import { Download, Printer, Key, Check, RotateCcw, Upload, FileJson } from 'lucide-react';
import { getGeminiApiKey } from '../../services/ai/geminiProvider';

interface TopNavbarProps {
  lastSaved: string | null;
  isSaving: boolean;
  onOpenApiKeyModal: () => void;
  onLoadSample: () => void;
  onStartBlank: () => void;
  onPrint: () => void;
  onExportPdf: () => void;
  isExportingPdf: boolean;
  onExportData: () => void;
  onImportData: (data: string) => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  lastSaved,
  isSaving,
  onOpenApiKeyModal,
  onLoadSample,
  onStartBlank,
  onPrint,
  onExportPdf,
  isExportingPdf,
  onExportData,
  onImportData,
}) => {
  const hasKey = Boolean(getGeminiApiKey());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const result = event.target?.result;
        if (typeof result === 'string') {
          onImportData(result);
        }
      } catch (err) {
        alert('Failed to parse imported file. Make sure it is a valid JSON resume file.');
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <header className="h-[60px] border-b border-[#eeeeee] bg-white sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between transition-colors print:hidden">
      {/* Brand / Logo */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#111111] text-white flex items-center justify-center font-semibold text-[14px] shadow-sm select-none">
            R
          </div>
          <span className="font-semibold text-[16px] tracking-tight text-[#111111]">
            Resume Builder
          </span>
        </div>

        {/* Minimal tag */}
        <span className="hidden md:inline-flex items-center text-[11px] font-medium tracking-wide uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-600">
          ATS Overleaf A4
        </span>
      </div>

      {/* Center status: Saved indicator */}
      <div className="hidden sm:flex items-center gap-2 text-[12px] text-gray-500 font-normal">
        {isSaving ? (
          <span className="inline-flex items-center gap-1.5 text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            Saving...
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-gray-500">
            <Check size={13} className="text-emerald-600" />
            Saved {lastSaved && <span className="text-gray-400">({lastSaved})</span>}
          </span>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* API Key configuration */}
        <button
          type="button"
          onClick={onOpenApiKeyModal}
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-transparent hover:border-gray-200"
          title="Configure Gemini API Key"
        >
          <Key size={14} className={hasKey ? 'text-emerald-600' : 'text-amber-500'} />
          <span className="hidden lg:inline">Gemini AI</span>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              hasKey ? 'bg-emerald-500' : 'bg-amber-400 ring-2 ring-amber-100'
            }`}
          />
        </button>

        {/* Quick data options */}
        <div className="flex items-center border-l border-r border-gray-200 px-1 mx-1 gap-1">
          {/* Hidden File Input */}
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            title="Import Data (.json)"
          >
            <Upload size={14} />
            <span className="hidden md:inline">Import</span>
          </button>
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            title="Export Data (.json)"
          >
            <FileJson size={14} />
            <span className="hidden md:inline">Export</span>
          </button>
          
          <button
            type="button"
            onClick={onLoadSample}
            className="hidden lg:inline-flex px-2.5 py-1 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            title="Load reference sample data"
          >
            Sample
          </button>
          
          <button
            type="button"
            onClick={onStartBlank}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            title="Clear form and start blank"
          >
            <RotateCcw size={12} />
            Blank
          </button>
        </div>

        {/* Print Resume */}
        <button
          type="button"
          onClick={onPrint}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
          title="Print using system print dialog"
        >
          <Printer size={15} />
          <span className="hidden sm:inline">Print</span>
        </button>

        {/* Export PDF */}
        <button
          type="button"
          onClick={onExportPdf}
          disabled={isExportingPdf}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#2563eb] hover:bg-[#1d4ed8] active:bg-[#1e40af] disabled:opacity-60 rounded-lg transition-all shadow-sm"
          title="Download single-page A4 PDF"
        >
          <Download size={15} />
          <span className="hidden sm:inline">{isExportingPdf ? 'Exporting...' : 'Export PDF'}</span>
          <span className="sm:hidden">{isExportingPdf ? 'Wait...' : 'PDF'}</span>
        </button>
      </div>
    </header>
  );
};
