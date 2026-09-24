import React from 'react';
import { Plus, Trash2, Trophy, ArrowUp, ArrowDown } from 'lucide-react';
import { HackathonItem } from '../../types/resume';
import { InputField } from '../common/InputField';
import { DescriptionEditor } from './DescriptionEditor';

interface HackathonsFormProps {
  hackathons: HackathonItem[];
  onChange: (hackathons: HackathonItem[]) => void;
  onOpenApiKeyModal: () => void;
}

export const HackathonsForm: React.FC<HackathonsFormProps> = ({
  hackathons,
  onChange,
  onOpenApiKeyModal,
}) => {
  const handleAdd = () => {
    const newItem: HackathonItem = {
      id: `hack-${Date.now()}`,
      name: '',
      organizer: '',
      role: '',
      year: new Date().getFullYear().toString(),
      bullets: ['• '],
    };
    onChange([...hackathons, newItem]);
  };

  const handleUpdate = (id: string, updates: Partial<HackathonItem>) => {
    onChange(
      hackathons.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDelete = (id: string) => {
    onChange(hackathons.filter((item) => item.id !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newItems = [...hackathons];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    onChange(newItems);
  };

  const handleMoveDown = (index: number) => {
    if (index === hackathons.length - 1) return;
    const newItems = [...hackathons];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    onChange(newItems);
  };

  return (
    <div className="space-y-4">
      {hackathons.length === 0 ? (
        <div className="p-4 text-center border border-dashed border-gray-200 rounded-lg">
          <p className="text-[13px] text-gray-500 mb-2">No hackathons or competitions added.</p>
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Plus size={14} /> Add Competition
          </button>
        </div>
      ) : (
        hackathons.map((item, idx) => (
          <div
            key={item.id}
            className="p-3.5 bg-gray-50/70 border border-gray-200 rounded-xl space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
                <Trophy size={14} className="text-blue-600" />
                {item.name || `Competition #${idx + 1}`}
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
                  disabled={idx === hackathons.length - 1}
                  className="text-gray-400 hover:text-gray-700 disabled:opacity-30 p-1 rounded transition-colors"
                  title="Move down"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-gray-400 hover:text-red-500 p-1 rounded ml-1 transition-colors"
                  title="Remove competition entry"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Competition / Hackathon Name"
                value={item.name}
                onChange={(e) => handleUpdate(item.id, { name: e.target.value })}
                placeholder="Technoxian 9.0 – World Robotics Championship"
              />
              <InputField
                label="Organizer / Host"
                value={item.organizer}
                onChange={(e) => handleUpdate(item.id, { organizer: e.target.value })}
                placeholder="AICRA"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Position / Role"
                value={item.role}
                onChange={(e) => handleUpdate(item.id, { role: e.target.value })}
                placeholder="Participant – RC Electric Car Race"
              />
              <InputField
                label="Year"
                value={item.year}
                onChange={(e) => handleUpdate(item.id, { year: e.target.value })}
                placeholder="2025"
              />
            </div>

            {/* Single unified description box with inline AI enhancement */}
            <DescriptionEditor
              bullets={item.bullets}
              onChange={(bullets) => handleUpdate(item.id, { bullets })}
              sectionContext={{
                section: 'Hackathons & Competitions',
                title: `${item.name} (${item.role})`,
              }}
              onOpenApiKeyModal={onOpenApiKeyModal}
            />
          </div>
        ))
      )}

      {hackathons.length > 0 && (
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus size={14} /> Add Competition
        </button>
      )}
    </div>
  );
};
