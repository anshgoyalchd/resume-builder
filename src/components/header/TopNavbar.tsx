import React from 'react';
import { Download, Printer, Key, Check, RotateCcw } from 'lucide-react';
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
}) => {
  const hasKey = Boolean(getGeminiApiKey());

  return (
    <header className="h-[60px] border-b border-[#eeeeee] bg-white sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between transition-colors">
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
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-transparent hover:border-gray-200"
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
        <div className="hidden md:flex items-center border-l border-r border-gray-200 px-1 mx-1 gap-1">
          <button
            type="button"
            onClick={onLoadSample}
            className="px-2.5 py-1 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            title="Load reference sample data"
          >
            Sample
          </button>
          <button
            type="button"
            onClick={onStartBlank}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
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
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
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
          <span>{isExportingPdf ? 'Exporting...' : 'Export PDF'}</span>
        </button>
      </div>
    </header>
  );
};
