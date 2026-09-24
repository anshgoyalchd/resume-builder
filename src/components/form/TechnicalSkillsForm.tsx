import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { TechnicalSkills, SkillCategory } from '../../types/resume';
import { InputField } from '../common/InputField';

interface TechnicalSkillsFormProps {
  skills: TechnicalSkills;
  onChange: (skills: Partial<TechnicalSkills>) => void;
}

export const TechnicalSkillsForm: React.FC<TechnicalSkillsFormProps> = ({ skills, onChange }) => {
  const handleAddCategory = () => {
    const newCat: SkillCategory = {
      id: `cat-${Date.now()}`,
      label: '',
      value: '',
    };
    onChange({
      customCategories: [...(skills.customCategories || []), newCat],
    });
  };

  const handleUpdateCategory = (id: string, updates: Partial<SkillCategory>) => {
    const updated = (skills.customCategories || []).map((cat) =>
      cat.id === id ? { ...cat, ...updates } : cat
    );
    onChange({ customCategories: updated });
  };

  const handleDeleteCategory = (id: string) => {
    const updated = (skills.customCategories || []).filter((cat) => cat.id !== id);
    onChange({ customCategories: updated });
  };

  return (
    <div className="space-y-3">
      <InputField
        label="Programming Languages"
        value={skills.languages}
        onChange={(e) => onChange({ languages: e.target.value })}
        placeholder="C, C++, Java, Python, JavaScript, TypeScript"
        helperText="Separate languages with commas"
      />

      <InputField
        label="Frontend Development"
        value={skills.frontend}
        onChange={(e) => onChange({ frontend: e.target.value })}
        placeholder="React, Next.js, HTML5, CSS3, Tailwind CSS"
      />

      <InputField
        label="Backend Development"
        value={skills.backend}
        onChange={(e) => onChange({ backend: e.target.value })}
        placeholder="Node.js, Express.js, REST APIs, GraphQL"
      />

      <InputField
        label="Databases"
        value={skills.databases}
        onChange={(e) => onChange({ databases: e.target.value })}
        placeholder="MongoDB, PostgreSQL, MySQL, Redis"
      />

      <InputField
        label="Tools & Platforms"
        value={skills.tools}
        onChange={(e) => onChange({ tools: e.target.value })}
        placeholder="Git, GitHub, AWS, Docker, Linux, Postman"
      />

      {/* Custom Categories */}
      {(skills.customCategories || []).map((cat) => (
        <div key={cat.id} className="p-3 bg-gray-50 border border-gray-200 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-gray-700">Custom Category</span>
            <button
              type="button"
              onClick={() => handleDeleteCategory(cat.id)}
              className="text-gray-400 hover:text-red-500 p-1"
              title="Delete category"
            >
              <Trash2 size={13} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <InputField
              label="Category Label"
              value={cat.label}
              onChange={(e) => handleUpdateCategory(cat.id, { label: e.target.value })}
              placeholder="e.g. Cloud & DevOps"
            />
            <div className="sm:col-span-2">
              <InputField
                label="Skills"
                value={cat.value}
                onChange={(e) => handleUpdateCategory(cat.id, { value: e.target.value })}
                placeholder="Kubernetes, Terraform, CI/CD"
              />
            </div>
          </div>
        </div>
      ))}

      <div>
        <button
          type="button"
          onClick={handleAddCategory}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus size={13} /> Add Custom Skill Category
        </button>
      </div>
    </div>
  );
};
