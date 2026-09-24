import React, { useState, useEffect } from 'react';
import { Sparkles, Check, RefreshCw, X, ArrowDown, AlertTriangle, Key } from 'lucide-react';
import { PromptContext } from '../../services/ai/promptTemplate';
import { defaultAiService } from '../../services/ai/geminiProvider';
import { AIServiceError } from '../../services/ai/aiService';

interface AiEnhanceModalProps {
  isOpen: boolean;
  context: PromptContext;
  onClose: () => void;
  onAccept: (enhancedBullets: string[]) => void;
  onOpenApiKeyModal: () => void;
}

export const AiEnhanceModal: React.FC<AiEnhanceModalProps> = ({
  isOpen,
  context,
  onClose,
  onAccept,
  onOpenApiKeyModal,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enhancedBullets, setEnhancedBullets] = useState<string[]>([]);

  const runEnhancement = async (forceDemo: boolean = false) => {
    setLoading(true);
    setError(null);
    try {
      const results = await defaultAiService.enhanceDescription(context, forceDemo);
      setEnhancedBullets(results);
    } catch (err: unknown) {
      if (err instanceof AIServiceError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to enhance bullet point. Please verify your internet connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setEnhancedBullets([]);
      setError(null);
      runEnhancement();
    }
  }, [isOpen, context.description]);

  if (!isOpen) return null;

  const handleAccept = () => {
    if (enhancedBullets.length > 0) {
      onAccept(enhancedBullets);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg p-6 relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sparkles size={16} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-gray-900">AI Description Enhancement</h2>
              <p className="text-[12px] text-gray-500">
                {context.section} • {context.title || 'Entry'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-4 space-y-4 overflow-y-auto flex-1 text-[13px]">
          {/* Original Box */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Original Description
            </span>
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 leading-relaxed font-sans select-text">
              {context.description || <em className="text-gray-400">No content provided</em>}
            </div>
          </div>

          <div className="flex items-center justify-center text-gray-400 py-0.5">
            <ArrowDown size={16} />
          </div>

          {/* AI Enhanced Output Box */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-blue-600 flex items-center gap-1">
                <Sparkles size={12} /> AI Enhanced (ATS-Optimized)
              </span>
              {loading && (
                <span className="text-[11px] text-blue-600 animate-pulse font-medium">
                  Enhancing with Gemini...
                </span>
              )}
            </div>

            {loading ? (
              <div className="p-6 bg-blue-50/40 border border-blue-100 rounded-lg flex flex-col items-center justify-center gap-2 text-center">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-[12px] text-blue-700 font-medium">
                  Synthesizing action verbs and technical impact...
                </p>
              </div>
            ) : error ? (
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg space-y-2">
                <div className="flex items-start gap-2 text-amber-800">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
                  <div className="text-[12px] leading-relaxed">{error}</div>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {error.includes('key') && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenApiKeyModal();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-[12px] font-medium transition-colors"
                    >
                      <Key size={13} /> Set Gemini API Key
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => runEnhancement(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-300 hover:bg-amber-50 text-amber-900 rounded-md text-[12px] font-medium transition-colors"
                  >
                    <Sparkles size={13} /> Try Demo AI
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-blue-50/30 border border-blue-200/80 rounded-lg text-gray-900 font-sans space-y-2 select-text">
                {enhancedBullets.map((bullet, idx) => (
                  <div key={idx} className="leading-relaxed font-normal">
                    {bullet}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => runEnhancement(false)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 rounded-lg transition-colors border border-gray-200"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Regenerate</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-[13px] font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAccept}
              disabled={loading || enhancedBullets.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-[13px] font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors shadow-sm"
            >
              <Check size={14} />
              <span>Accept</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
