import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  badge?: string | number;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  subtitle,
  defaultOpen = false,
  badge,
  action,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#eeeeee] last:border-b-0 py-3 transition-colors">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 flex items-center justify-between text-left py-1 pr-2 group select-none"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-[15px] font-semibold text-[#111111] group-hover:text-blue-600 transition-colors">
              {title}
            </span>
            {badge !== undefined && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                {badge}
              </span>
            )}
            {subtitle && (
              <span className="text-[12px] text-gray-400 font-normal hidden sm:inline">
                {subtitle}
              </span>
            )}
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-400 transition-transform duration-200 ease-out group-hover:text-gray-600 ${
              isOpen ? 'rotate-180 text-gray-700' : ''
            }`}
          />
        </button>

        {action && <div className="ml-2 shrink-0">{action}</div>}
      </div>

      <div
        className={`grid transition-all duration-200 ease-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100 mt-3 pt-1' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden space-y-4">{children}</div>
      </div>
    </div>
  );
};
