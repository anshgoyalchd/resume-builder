import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { PromptContext } from '../../services/ai/promptTemplate';
import { AiEnhanceModal } from './AiEnhanceModal';

interface DescriptionEditorProps {
  label?: string;
  bullets: string[];
  onChange: (bullets: string[]) => void;
  sectionContext: {
    section: string;
    title: string;
    technologies?: string;
  };
  onOpenApiKeyModal: () => void;
}

export const DescriptionEditor: React.FC<DescriptionEditorProps> = ({
  label = 'Description / Bullet Points',
  bullets,
  onChange,
  sectionContext,
  onOpenApiKeyModal,
}) => {
  const [text, setText] = useState<string>(() => bullets.join('\n'));
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // Sync internal text state if external bullets change (e.g. sample load or AI accept)
  useEffect(() => {
    const joined = bullets.join('\n');
    if (joined !== text) {
      setText(joined);
    }
  }, [bullets]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newText = e.target.value;
    
    // Auto-format: break inline bullet points into newlines
    // Matches common bullet characters used in copy-pasting
    const bulletRegex = /[•●○▪❖➢➣➤◘◙]/g;
    
    if (bulletRegex.test(newText)) {
      newText = newText
        .split(bulletRegex)
        .map((s) => s.trim())
        .filter(Boolean)
        .join('\n');
    }

    setText(newText);
    const lines = newText.split('\n');
    onChange(lines);
  };

  const handleAcceptAi = (enhancedBullets: string[]) => {
    setText(enhancedBullets.join('\n'));
    onChange(enhancedBullets);
    setIsAiModalOpen(false);
  };

  const contextForAi: PromptContext = {
    section: sectionContext.section,
    title: sectionContext.title,
    technologies: sectionContext.technologies || '',
    description: text.trim(),
  };

  return (
    <div className="flex flex-col gap-1.5 w-full mt-1">
      <div className="flex items-center justify-between">
        <label className="text-[13px] font-medium text-[#374151] select-none">
          {label}
        </label>
        <button
          type="button"
          onClick={() => setIsAiModalOpen(true)}
          disabled={!text.trim()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-40 disabled:hover:bg-blue-50 rounded-md transition-colors shadow-2xs"
          title="Enhance description into ATS bullet points with Gemini AI"
        >
          <Sparkles size={12} className="text-blue-600" />
          <span>✨ Enhance with AI</span>
        </button>
      </div>

      <textarea
        value={text}
        onChange={handleChange}
        rows={4}
        placeholder="• Engineered responsive web applications utilizing React and Node.js...&#10;• Implemented secure RESTful API endpoints..."
        className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#d9d9d9] hover:border-[#b0b0b0] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100 rounded-lg outline-none resize-y leading-relaxed text-[#111111] transition-all duration-150 font-sans"
      />
      <span className="text-[11.5px] text-[#6b7280]">
        Each line creates a separate bullet point on the resume. Press Enter to start a new bullet.
      </span>

      {/* AI Enhancement Modal */}
      {isAiModalOpen && (
        <AiEnhanceModal
          isOpen={true}
          context={contextForAi}
          onClose={() => setIsAiModalOpen(false)}
          onAccept={handleAcceptAi}
          onOpenApiKeyModal={onOpenApiKeyModal}
        />
      )}
    </div>
  );
};
