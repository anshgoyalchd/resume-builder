import React from 'react';
import { AlertTriangle, Sliders, CheckCircle2 } from 'lucide-react';
import { OverflowStatus } from '../../hooks/useOverflowDetector';

interface OverflowBannerProps {
  status: OverflowStatus;
  isCompactMode: boolean;
  onToggleCompactMode: () => void;
}

export const OverflowBanner: React.FC<OverflowBannerProps> = ({
  status,
  isCompactMode,
  onToggleCompactMode,
}) => {
  if (!status.isOverflowing) {
    return (
      <div
        id="overflow-banner-alert"
        className="no-print bg-emerald-50/90 border border-emerald-200/80 rounded-lg px-3.5 py-2 flex items-center justify-between text-[12px] text-emerald-800 transition-all duration-200"
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
          <span>
            <strong>Fits on 1 Page:</strong> Resume fits comfortably inside the A4 single-page boundary ({status.overflowPercentage}% filled).
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      id="overflow-banner-alert"
      className="no-print bg-amber-50/95 border border-amber-200/90 rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[12px] text-amber-900 shadow-sm transition-all duration-200 animate-in fade-in"
    >
      <div className="flex items-start sm:items-center gap-2">
        <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
        <div>
          <span className="font-semibold">Your resume is exceeding one page ({status.overflowPercentage}% of A4).</span>{' '}
          <span className="text-amber-800">
            Consider shortening some descriptions or bullet points to ensure a single-page ATS export.
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <button
          type="button"
          onClick={onToggleCompactMode}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
            isCompactMode
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-100'
          }`}
          title="Toggle compact line spacing within ATS standards"
        >
          <Sliders size={11} />
          <span>{isCompactMode ? 'Compact (9pt) Active' : 'Try Compact (9pt)'}</span>
        </button>
      </div>
    </div>
  );
};
