import React from 'react';
import { Plus, Trash2, Briefcase, ArrowUp, ArrowDown } from 'lucide-react';
import { ExperienceItem } from '../../types/resume';
import { InputField } from '../common/InputField';
import { DescriptionEditor } from './DescriptionEditor';

interface ExperienceFormProps {
  experience: ExperienceItem[];
  onChange: (experience: ExperienceItem[]) => void;
  onOpenApiKeyModal: () => void;
}

export const ExperienceForm: React.FC<ExperienceFormProps> = ({
  experience,
  onChange,
  onOpenApiKeyModal,
}) => {
  const handleAdd = () => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bullets: ['• '],
    };
    onChange([...experience, newItem]);
  };

  const handleUpdate = (id: string, updates: Partial<ExperienceItem>) => {
    onChange(
      experience.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDelete = (id: string) => {
    onChange(experience.filter((item) => item.id !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newItems = [...experience];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    onChange(newItems);
  };

  const handleMoveDown = (index: number) => {
    if (index === experience.length - 1) return;
    const newItems = [...experience];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    onChange(newItems);
  };

  return (
    <div className="space-y-4">
      {experience.length === 0 ? (
        <div className="p-4 text-center border border-dashed border-gray-200 rounded-lg">
          <p className="text-[13px] text-gray-500 mb-2">No work experience entries added.</p>
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Plus size={14} /> Add Experience
          </button>
        </div>
      ) : (
        experience.map((item, idx) => (
          <div
            key={item.id}
            className="p-3.5 bg-gray-50/70 border border-gray-200 rounded-xl space-y-3"
          >
            {/* Header row */}
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
                <Briefcase size={14} className="text-blue-600" />
                {item.role || item.company ? `${item.role || 'Role'} ${item.company ? `at ${item.company}` : ''}` : `Experience #${idx + 1}`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMoveUp(idx)}
                  disabled={idx === 0}
                  className="text-gray-400 hover:text-gray-700 disabled:opacity-30 p-1 rounded transition-colors"
                  title="Move up"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveDown(idx)}
                  disabled={idx === experience.length - 1}
                  className="text-gray-400 hover:text-gray-700 disabled:opacity-30 p-1 rounded transition-colors"
                  title="Move down"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-gray-400 hover:text-red-500 p-1 rounded ml-1 transition-colors"
                  title="Remove experience entry"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Job Role"
                value={item.role}
                onChange={(e) => handleUpdate(item.id, { role: e.target.value })}
                placeholder="Full Stack Web Developer Intern"
              />
              <InputField
                label="Company Name"
                value={item.company}
                onChange={(e) => handleUpdate(item.id, { company: e.target.value })}
                placeholder="Expert Techrogers Pvt. Ltd."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InputField
                label="Location"
                value={item.location}
                onChange={(e) => handleUpdate(item.id, { location: e.target.value })}
                placeholder="Zirakpur, Punjab"
              />
              <InputField
                label="Start Date / Month"
                value={item.startDate}
                onChange={(e) => handleUpdate(item.id, { startDate: e.target.value })}
                placeholder="May 2026"
              />
              <div>
                <InputField
                  label="End Date / Month"
                  value={item.current ? 'Present' : item.endDate}
                  disabled={item.current}
                  onChange={(e) => handleUpdate(item.id, { endDate: e.target.value })}
                  placeholder="July 2026"
                />
                <label className="flex items-center gap-1.5 mt-1.5 text-[12px] text-gray-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={item.current}
                    onChange={(e) =>
                      handleUpdate(item.id, {
                        current: e.target.checked,
                        endDate: e.target.checked ? 'Present' : item.endDate,
                      })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <span>Currently working here</span>
                </label>
              </div>
            </div>

            {/* Single unified description box with inline AI enhancement */}
            <DescriptionEditor
              bullets={item.bullets}
              onChange={(bullets) => handleUpdate(item.id, { bullets })}
              sectionContext={{
                section: 'Work Experience',
                title: `${item.role} at ${item.company}`,
                technologies: '',
              }}
              onOpenApiKeyModal={onOpenApiKeyModal}
            />
          </div>
        ))
      )}

      {experience.length > 0 && (
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus size={14} /> Add Experience
        </button>
      )}
    </div>
  );
};
