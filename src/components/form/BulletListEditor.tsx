import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, ArrowUp, ArrowDown } from 'lucide-react';
import { PromptContext } from '../../services/ai/promptTemplate';
import { AiEnhanceModal } from './AiEnhanceModal';

interface BulletListEditorProps {
  bullets: string[];
  onChange: (bullets: string[]) => void;
  sectionContext: {
    section: string;
    title: string;
    technologies?: string;
  };
  onOpenApiKeyModal: () => void;
}

export const BulletListEditor: React.FC<BulletListEditorProps> = ({
  bullets,
  onChange,
  sectionContext,
  onOpenApiKeyModal,
}) => {
  const [activeModalIndex, setActiveModalIndex] = useState<number | null>(null);

  const handleBulletChange = (index: number, val: string) => {
    const updated = [...bullets];
    updated[index] = val;
    onChange(updated);
  };

  const handleAddBullet = () => {
    onChange([...bullets, '• ']);
  };

  const handleDeleteBullet = (index: number) => {
    const updated = bullets.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...bullets];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    onChange(updated);
  };

  const handleMoveDown = (index: number) => {
    if (index === bullets.length - 1) return;
    const updated = [...bullets];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    onChange(updated);
  };

  const handleAcceptAi = (index: number, newBullets: string[]) => {
    const updated = [...bullets];
    if (newBullets.length === 1) {
      updated[index] = newBullets[0];
    } else {
      // Replace single bullet with multiple improved bullets
      updated.splice(index, 1, ...newBullets);
    }
    onChange(updated);
  };

  const currentBulletToEnhance =
    activeModalIndex !== null && bullets[activeModalIndex]
      ? bullets[activeModalIndex].replace(/^[•*\-\s]+/, '')
      : '';

  const activeContext: PromptContext = {
    section: sectionContext.section,
    title: sectionContext.title,
    technologies: sectionContext.technologies || '',
    description: currentBulletToEnhance,
  };

  return (
    <div className="space-y-2 mt-2">
      <div className="flex items-center justify-between">
        <label className="text-[12px] font-medium text-gray-500 uppercase tracking-wider">
          Bullet Points
        </label>
        <button
          type="button"
          onClick={handleAddBullet}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-blue-600 hover:text-blue-700 py-0.5 px-1.5 rounded hover:bg-blue-50 transition-colors"
        >
          <Plus size={13} /> Add Bullet
        </button>
      </div>

      {bullets.length === 0 ? (
        <div className="p-3 text-center border border-dashed border-gray-200 rounded-lg">
          <p className="text-[12px] text-gray-400 mb-1.5">No bullet points added yet.</p>
          <button
            type="button"
            onClick={handleAddBullet}
            className="text-[12px] text-blue-600 font-medium hover:underline"
          >
            + Add first bullet
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {bullets.map((bullet, idx) => (
            <div
              key={idx}
              className="p-2.5 bg-gray-50/70 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors space-y-2"
            >
              <div className="flex items-start gap-2">
                <span className="text-gray-400 mt-1 select-none font-bold text-sm">•</span>
                <textarea
                  value={bullet.replace(/^[•*\-\s]+/, '')}
                  onChange={(e) => handleBulletChange(idx, `• ${e.target.value}`)}
                  placeholder="Describe your contribution, technologies used, or outcome..."
                  rows={2}
                  className="w-full text-[13px] bg-white border border-[#d9d9d9] rounded-md px-2.5 py-1.5 focus:border-blue-600 focus:ring-1 focus:ring-blue-100 outline-none resize-y leading-relaxed text-[#111111]"
                />
              </div>

              {/* Bullet actions bar */}
              <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[12px]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 rounded hover:bg-gray-200/60 transition-colors"
                    title="Move up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === bullets.length - 1}
                    className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 rounded hover:bg-gray-200/60 transition-colors"
                    title="Move down"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBullet(idx)}
                    className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50 transition-colors ml-1"
                    title="Delete bullet"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* AI Enhance Button */}
                <button
                  type="button"
                  onClick={() => setActiveModalIndex(idx)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50/80 hover:bg-blue-100 rounded-md transition-colors"
                >
                  <Sparkles size={12} className="text-blue-600" />
                  <span>Enhance with AI</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Enhancement Modal */}
      {activeModalIndex !== null && (
        <AiEnhanceModal
          isOpen={true}
          context={activeContext}
          onClose={() => setActiveModalIndex(null)}
          onAccept={(newBullets) => handleAcceptAi(activeModalIndex, newBullets)}
          onOpenApiKeyModal={onOpenApiKeyModal}
        />
      )}
    </div>
  );
};
