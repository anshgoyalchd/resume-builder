import React from 'react';
import { Plus, Trash2, FolderGit2, ArrowUp, ArrowDown } from 'lucide-react';
import { ProjectItem } from '../../types/resume';
import { InputField } from '../common/InputField';
import { DescriptionEditor } from './DescriptionEditor';

interface ProjectsFormProps {
  projects: ProjectItem[];
  onChange: (projects: ProjectItem[]) => void;
  onOpenApiKeyModal: () => void;
}

export const ProjectsForm: React.FC<ProjectsFormProps> = ({
  projects,
  onChange,
  onOpenApiKeyModal,
}) => {
  const handleAdd = () => {
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: '',
      liveUrl: '',
      githubUrl: '',
      technologies: '',
      bullets: ['• '],
    };
    onChange([...projects, newItem]);
  };

  const handleUpdate = (id: string, updates: Partial<ProjectItem>) => {
    onChange(
      projects.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDelete = (id: string) => {
    onChange(projects.filter((item) => item.id !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newItems = [...projects];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    onChange(newItems);
  };

  const handleMoveDown = (index: number) => {
    if (index === projects.length - 1) return;
    const newItems = [...projects];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    onChange(newItems);
  };

  return (
    <div className="space-y-4">
      {projects.length === 0 ? (
        <div className="p-4 text-center border border-dashed border-gray-200 rounded-lg">
          <p className="text-[13px] text-gray-500 mb-2">No projects added yet.</p>
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Plus size={14} /> Add Project
          </button>
        </div>
      ) : (
        projects.map((item, idx) => (
          <div
            key={item.id}
            className="p-3.5 bg-gray-50/70 border border-gray-200 rounded-xl space-y-3"
          >
            {/* Header row */}
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
                <FolderGit2 size={14} className="text-blue-600" />
                {item.name || `Project #${idx + 1}`}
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
                  disabled={idx === projects.length - 1}
                  className="text-gray-400 hover:text-gray-700 disabled:opacity-30 p-1 rounded transition-colors"
                  title="Move down"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-gray-400 hover:text-red-500 p-1 rounded ml-1 transition-colors"
                  title="Remove project"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Project Name"
                value={item.name}
                onChange={(e) => handleUpdate(item.id, { name: e.target.value })}
                placeholder="AstroAI"
              />
              <InputField
                label="Technologies Used"
                value={item.technologies}
                onChange={(e) => handleUpdate(item.id, { technologies: e.target.value })}
                placeholder="React, Node.js, Express.js, MongoDB, Gemini API"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Live Demo Link (Optional)"
                value={item.liveUrl || ''}
                onChange={(e) => handleUpdate(item.id, { liveUrl: e.target.value })}
                placeholder="https://astroai-demo.vercel.app"
              />
              <InputField
                label="GitHub Repo Link (Optional)"
                value={item.githubUrl || ''}
                onChange={(e) => handleUpdate(item.id, { githubUrl: e.target.value })}
                placeholder="https://github.com/username/astroai"
              />
            </div>

            {/* Single unified description box with inline AI enhancement */}
            <DescriptionEditor
              bullets={item.bullets}
              onChange={(bullets) => handleUpdate(item.id, { bullets })}
              sectionContext={{
                section: 'Projects',
                title: item.name,
                technologies: item.technologies,
              }}
              onOpenApiKeyModal={onOpenApiKeyModal}
            />
          </div>
        ))
      )}

      {projects.length > 0 && (
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus size={14} /> Add Project
        </button>
      )}
    </div>
  );
};
