import React from 'react';
import { PersonalInfo } from '../../types/resume';
import { InputField } from '../common/InputField';

interface PersonalInfoFormProps {
  data: PersonalInfo;
  onChange: (info: Partial<PersonalInfo>) => void;
}

export const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InputField
          label="Full Name"
          value={data.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          placeholder="Ansh Goyal"
        />
        <InputField
          label="Phone Number"
          value={data.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          placeholder="+91 98765 43210"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InputField
          label="Email Address"
          type="email"
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder="ansh@example.com"
        />
        <InputField
          label="LinkedIn Profile URL"
          value={data.linkedin}
          onChange={(e) => onChange({ linkedin: e.target.value })}
          placeholder="https://linkedin.com/in/username"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InputField
          label="GitHub Profile URL"
          value={data.github}
          onChange={(e) => onChange({ github: e.target.value })}
          placeholder="https://github.com/username"
        />
        <InputField
          label="Portfolio URL (Optional)"
          value={data.portfolio || ''}
          onChange={(e) => onChange({ portfolio: e.target.value })}
          placeholder="https://yourportfolio.dev"
        />
      </div>
    </div>
  );
};
