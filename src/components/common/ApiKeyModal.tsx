import React, { useState, useEffect } from 'react';
import { X, Key, Check, ExternalLink, AlertCircle } from 'lucide-react';
import { getGeminiApiKey, setGeminiApiKey } from '../../services/ai/geminiProvider';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (key: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave }) => {
  const [apiKey, setApiKey] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(getGeminiApiKey());
      setSavedSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    setGeminiApiKey(apiKey.trim());
    setSavedSuccess(true);
    if (onSave) onSave(apiKey.trim());
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleClear = () => {
    setApiKey('');
    setGeminiApiKey('');
    setSavedSuccess(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Key size={18} />
          </div>
          <h2 className="text-[17px] font-semibold text-gray-900">Google Gemini API Key</h2>
        </div>

        <p className="text-[13px] text-gray-600 mb-4 leading-relaxed">
          The Gemini API powers the <strong>✨ Enhance with AI</strong> feature to rewrite your resume bullets into high-impact, ATS-optimized statements.
        </p>

        <div className="space-y-4">
          <div>
            <label htmlFor="gemini-key-input" className="block text-[13px] font-medium text-gray-700 mb-1">
              API Key
            </label>
            <input
              id="gemini-key-input"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3 py-2 text-[14px] bg-white border border-[#d9d9d9] rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none font-mono"
            />
          </div>

          <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg text-[12px] text-gray-600 border border-gray-100">
            <AlertCircle size={15} className="text-gray-400 mt-0.5 shrink-0" />
            <div>
              Keys are stored locally in your browser’s localStorage. You can also specify{' '}
              <code className="bg-gray-200 px-1 py-0.5 rounded text-[11px]">VITE_GEMINI_API_KEY</code> in a <code className="bg-gray-200 px-1 py-0.5 rounded text-[11px]">.env</code> file.
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium block"
              >
                Get a free Gemini API Key <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="text-[13px] text-gray-500 hover:text-red-600 transition-colors"
            >
              Clear key
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-1.5 text-[13px] font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                {savedSuccess ? (
                  <>
                    <Check size={14} /> Saved
                  </>
                ) : (
                  'Save Key'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
