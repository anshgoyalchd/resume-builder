import React from 'react';
import { Plus, Trash2, GraduationCap, Eye, EyeOff } from 'lucide-react';
import { EducationItem } from '../../types/resume';
import { InputField } from '../common/InputField';

interface EducationFormProps {
  education: EducationItem[];
  onChange: (education: EducationItem[]) => void;
}

export const EducationForm: React.FC<EducationFormProps> = ({ education, onChange }) => {
  const handleUpdate = (id: string, updates: Partial<EducationItem>) => {
    onChange(
      education.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleAddCustom = () => {
    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      type: 'custom',
      institution: '',
      location: '',
      degree: '',
      score: '',
      endDate: '',
    };
    onChange([...education, newItem]);
  };

  const handleDelete = (id: string) => {
    onChange(education.filter((item) => item.id !== id));
  };

  const collegeItem = education.find((e) => e.type === 'college');
  const class12Item = education.find((e) => e.type === 'class12');
  const class10Item = education.find((e) => e.type === 'class10');
  const customItems = education.filter((e) => e.type === 'custom');

  return (
    <div className="space-y-4">
      {/* College / University */}
      {collegeItem && (
        <div
          className={`p-3.5 border rounded-lg space-y-3 transition-opacity ${
            collegeItem.hidden
              ? 'bg-gray-50/40 border-dashed border-gray-300 opacity-60'
              : 'bg-gray-50/70 border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between pb-1 border-b border-gray-200">
            <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
              <GraduationCap size={15} className="text-blue-600" /> College / University
              {collegeItem.hidden && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/80">
                  Hidden
                </span>
              )}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleUpdate(collegeItem.id, { hidden: !collegeItem.hidden })}
                className={`p-1 rounded transition-colors ${
                  collegeItem.hidden
                    ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={collegeItem.hidden ? 'Show on resume' : 'Hide from resume'}
              >
                {collegeItem.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(collegeItem.id)}
                className="text-gray-400 hover:text-red-500 p-1 rounded"
                title="Remove college entry"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="College / University Name"
              value={collegeItem.institution}
              onChange={(e) => handleUpdate(collegeItem.id, { institution: e.target.value })}
              placeholder="Chandigarh University"
            />
            <InputField
              label="Location"
              value={collegeItem.location}
              onChange={(e) => handleUpdate(collegeItem.id, { location: e.target.value })}
              placeholder="Mohali, Punjab, India"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Course / Degree & Specialization"
              value={collegeItem.degree}
              onChange={(e) => handleUpdate(collegeItem.id, { degree: e.target.value })}
              placeholder="B.E. – Computer Science & Engineering"
            />
            <InputField
              label="Current CGPA / Score"
              value={collegeItem.score}
              onChange={(e) => handleUpdate(collegeItem.id, { score: e.target.value })}
              placeholder="CGPA: 7.75/10.0"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Timeline / Duration"
              value={collegeItem.endDate}
              onChange={(e) => handleUpdate(collegeItem.id, { endDate: e.target.value })}
              placeholder="July 2024 – May 2028"
            />
          </div>
        </div>
      )}

      {/* Class 12 */}
      {class12Item && (
        <div
          className={`p-3.5 border rounded-lg space-y-3 transition-opacity ${
            class12Item.hidden
              ? 'bg-gray-50/40 border-dashed border-gray-300 opacity-60'
              : 'bg-gray-50/70 border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between pb-1 border-b border-gray-200">
            <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
              Class 12 (Senior Secondary)
              {class12Item.hidden && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/80">
                  Hidden
                </span>
              )}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleUpdate(class12Item.id, { hidden: !class12Item.hidden })}
                className={`p-1 rounded transition-colors ${
                  class12Item.hidden
                    ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={class12Item.hidden ? 'Show on resume' : 'Hide from resume'}
              >
                {class12Item.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(class12Item.id)}
                className="text-gray-400 hover:text-red-500 p-1 rounded"
                title="Remove Class 12 entry"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="School Name"
              value={class12Item.institution}
              onChange={(e) => handleUpdate(class12Item.id, { institution: e.target.value })}
              placeholder="Chandigarh Baptist School"
            />
            <InputField
              label="Location"
              value={class12Item.location}
              onChange={(e) => handleUpdate(class12Item.id, { location: e.target.value })}
              placeholder="Chandigarh, India"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Board & Stream"
              value={class12Item.degree}
              onChange={(e) => handleUpdate(class12Item.id, { degree: e.target.value })}
              placeholder="Class XII – Science (PCM + CS)"
            />
            <InputField
              label="Percentage / Score"
              value={class12Item.score}
              onChange={(e) => handleUpdate(class12Item.id, { score: e.target.value })}
              placeholder="82.4%"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Passing Year"
              value={class12Item.endDate}
              onChange={(e) => handleUpdate(class12Item.id, { endDate: e.target.value })}
              placeholder="2024"
            />
          </div>
        </div>
      )}

      {/* Class 10 */}
      {class10Item && (
        <div
          className={`p-3.5 border rounded-lg space-y-3 transition-opacity ${
            class10Item.hidden
              ? 'bg-gray-50/40 border-dashed border-gray-300 opacity-60'
              : 'bg-gray-50/70 border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between pb-1 border-b border-gray-200">
            <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
              Class 10 (Secondary)
              {class10Item.hidden && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/80">
                  Hidden
                </span>
              )}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleUpdate(class10Item.id, { hidden: !class10Item.hidden })}
                className={`p-1 rounded transition-colors ${
                  class10Item.hidden
                    ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={class10Item.hidden ? 'Show on resume' : 'Hide from resume'}
              >
                {class10Item.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(class10Item.id)}
                className="text-gray-400 hover:text-red-500 p-1 rounded"
                title="Remove Class 10 entry"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="School Name"
              value={class10Item.institution}
              onChange={(e) => handleUpdate(class10Item.id, { institution: e.target.value })}
              placeholder="Chandigarh Baptist School"
            />
            <InputField
              label="Location"
              value={class10Item.location}
              onChange={(e) => handleUpdate(class10Item.id, { location: e.target.value })}
              placeholder="Chandigarh, India"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Course / Class & Board"
              value={class10Item.degree}
              onChange={(e) => handleUpdate(class10Item.id, { degree: e.target.value })}
              placeholder="Class X – CBSE"
            />
            <InputField
              label="Percentage / CGPA"
              value={class10Item.score}
              onChange={(e) => handleUpdate(class10Item.id, { score: e.target.value })}
              placeholder="92.4%"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Passing Year"
              value={class10Item.endDate}
              onChange={(e) => handleUpdate(class10Item.id, { endDate: e.target.value })}
              placeholder="2022"
            />
          </div>
        </div>
      )}

      {/* Custom Education Items */}
      {customItems.map((item) => (
        <div
          key={item.id}
          className={`p-3.5 border rounded-lg space-y-3 transition-opacity ${
            item.hidden
              ? 'bg-gray-50/40 border-dashed border-gray-300 opacity-60'
              : 'bg-gray-50/70 border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between pb-1 border-b border-gray-200">
            <span className="text-[13px] font-semibold text-gray-800 flex items-center gap-1.5">
              Additional Degree / Institution
              {item.hidden && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/80">
                  Hidden
                </span>
              )}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleUpdate(item.id, { hidden: !item.hidden })}
                className={`p-1 rounded transition-colors ${
                  item.hidden
                    ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={item.hidden ? 'Show on resume' : 'Hide from resume'}
              >
                {item.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="text-gray-400 hover:text-red-500 p-1 rounded"
                title="Remove entry"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Institution Name"
              value={item.institution}
              onChange={(e) => handleUpdate(item.id, { institution: e.target.value })}
              placeholder="Institution name"
            />
            <InputField
              label="Location"
              value={item.location}
              onChange={(e) => handleUpdate(item.id, { location: e.target.value })}
              placeholder="City, Country"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Degree / Certificate"
              value={item.degree}
              onChange={(e) => handleUpdate(item.id, { degree: e.target.value })}
              placeholder="Degree or certification"
            />
            <InputField
              label="Grade / Score"
              value={item.score}
              onChange={(e) => handleUpdate(item.id, { score: e.target.value })}
              placeholder="Score or CGPA"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Duration / Passing Year"
              value={item.endDate}
              onChange={(e) => handleUpdate(item.id, { endDate: e.target.value })}
              placeholder="e.g. 2023 – 2025"
            />
          </div>
        </div>
      ))}

      {/* Add options if any standard is missing */}
      <div className="flex flex-wrap gap-2 pt-1">
        {!collegeItem && (
          <button
            type="button"
            onClick={() =>
              onChange([
                ...education,
                {
                  id: 'edu-college',
                  type: 'college',
                  institution: '',
                  location: '',
                  degree: '',
                  score: '',
                  endDate: '',
                },
              ])
            }
            className="text-[12px] font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md hover:bg-blue-100 transition-colors"
          >
            + Add College / University
          </button>
        )}
        {!class12Item && (
          <button
            type="button"
            onClick={() =>
              onChange([
                ...education,
                {
                  id: 'edu-class12',
                  type: 'class12',
                  institution: '',
                  location: '',
                  degree: 'Class XII',
                  score: '',
                  endDate: '',
                },
              ])
            }
            className="text-[12px] font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md hover:bg-blue-100 transition-colors"
          >
            + Add Class 12
          </button>
        )}
        {!class10Item && (
          <button
            type="button"
            onClick={() =>
              onChange([
                ...education,
                {
                  id: 'edu-class10',
                  type: 'class10',
                  institution: '',
                  location: '',
                  degree: 'Class X',
                  score: '',
                  endDate: '',
                },
              ])
            }
            className="text-[12px] font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md hover:bg-blue-100 transition-colors"
          >
            + Add Class 10
          </button>
        )}
        <button
          type="button"
          onClick={handleAddCustom}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus size={13} /> Add Other Education
        </button>
      </div>
    </div>
  );
};
