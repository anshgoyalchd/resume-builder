import React from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label
        htmlFor={inputId}
        className="text-[13px] font-medium text-[#374151] select-none"
      >
        {label}
      </label>
      <input
        id={inputId}
        className={`w-full px-3 py-1.5 text-[14px] bg-white border rounded-[8px] transition-all duration-150 outline-none
          ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
              : 'border-[#d9d9d9] hover:border-[#b0b0b0] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100'
          } placeholder:text-[#9ca3af] text-[#111111] disabled:bg-gray-50 disabled:text-gray-400 ${className}`}
        {...props}
      />
      {error && <span className="text-[12px] text-red-500 mt-0.5">{error}</span>}
      {!error && helperText && (
        <span className="text-[12px] text-[#6b7280] mt-0.5">{helperText}</span>
      )}
    </div>
  );
};

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export const TextareaField: React.FC<TextareaFieldProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `textarea-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label
        htmlFor={inputId}
        className="text-[13px] font-medium text-[#374151] select-none"
      >
        {label}
      </label>
      <textarea
        id={inputId}
        className={`w-full px-3 py-2 text-[14px] bg-white border rounded-[8px] transition-all duration-150 outline-none resize-y min-h-[64px]
          ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
              : 'border-[#d9d9d9] hover:border-[#b0b0b0] focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100'
          } placeholder:text-[#9ca3af] text-[#111111] ${className}`}
        {...props}
      />
      {error && <span className="text-[12px] text-red-500 mt-0.5">{error}</span>}
      {!error && helperText && (
        <span className="text-[12px] text-[#6b7280] mt-0.5">{helperText}</span>
      )}
    </div>
  );
};
