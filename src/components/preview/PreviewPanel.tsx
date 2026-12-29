import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize2, CheckCircle2, Minus, Plus } from 'lucide-react';
import { ResumeData } from '../../types/resume';
import { ResumeDocument } from './ResumeDocument';
import { OverflowBanner } from './OverflowBanner';
import { useOverflowDetector } from '../../hooks/useOverflowDetector';

const MIN_FONT_SIZE = 8.0;
const MAX_FONT_SIZE = 11.5;
const DEFAULT_FONT_SIZE = 9.5;
const FONT_STEP = 0.5;

interface PreviewPanelProps {
  data: ResumeData;
  resumeRef: React.RefObject<HTMLDivElement>;
  fontSize: number;
  onChangeFontSize: (size: number) => void;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  data,
  resumeRef,
  fontSize,
  onChangeFontSize,
}) => {
  const [zoom, setZoom] = useState<number>(0.85);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const handleDecreaseFont = () =>
    onChangeFontSize(Math.max(MIN_FONT_SIZE, Math.round((fontSize - FONT_STEP) * 10) / 10));
  const handleIncreaseFont = () =>
    onChangeFontSize(Math.min(MAX_FONT_SIZE, Math.round((fontSize + FONT_STEP) * 10) / 10));
  const handleResetFont = () => onChangeFontSize(DEFAULT_FONT_SIZE);
  const isCompactActive = fontSize <= 9.0;
  const handleToggleCompact = () => onChangeFontSize(isCompactActive ? DEFAULT_FONT_SIZE : 9.0);

  // Measure overflow against standard A4 element
  const overflowStatus = useOverflowDetector(resumeRef, contentRef);

  // Auto-fit zoom to available canvas width on load and resize
  const handleFitToScreen = useCallback(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth - 48; // padding
      // A4 width is 210mm (~794px at 96 DPI)
      const a4WidthPx = 794;
      const calculatedZoom = Math.min(1.1, Math.max(0.45, containerWidth / a4WidthPx));
      setZoom(Math.round(calculatedZoom * 100) / 100);
    }
  }, []);

  useEffect(() => {
    handleFitToScreen();
    window.addEventListener('resize', handleFitToScreen);
    return () => window.removeEventListener('resize', handleFitToScreen);
  }, [handleFitToScreen]);

  const handleZoomIn = () => setZoom((prev) => Math.min(1.5, Math.round((prev + 0.1) * 10) / 10));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.4, Math.round((prev - 0.1) * 10) / 10));
  const handleResetZoom = () => setZoom(1.0);

  return (
    <div className="h-full min-h-0 flex flex-col bg-[#f5f5f5] select-none overflow-hidden print:overflow-visible print:bg-transparent">
      {/* Compact preview toolbar: zoom controls + 1-page status */}
      <div
        id="preview-header-bar"
        className="no-print h-[40px] px-4 bg-white/90 backdrop-blur-sm border-b border-gray-200/80 flex items-center justify-between shrink-0"
      >
        <div className="flex items-center gap-1 text-gray-700">
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
            title="Zoom out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            className="text-[12px] font-medium px-1.5 py-0.5 rounded hover:bg-gray-100 text-gray-700 w-11 text-center transition-colors"
            title="Reset to 100%"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
            title="Zoom in"
          >
            <ZoomIn size={14} />
          </button>
          <div className="w-[1px] h-3.5 bg-gray-200 mx-1" />
          <button
            type="button"
            onClick={handleFitToScreen}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[12px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
            title="Fit to canvas width"
          >
            <Maximize2 size={12} />
            <span>Fit</span>
          </button>

          <div className="w-[1px] h-3.5 bg-gray-200 mx-1.5" />

          {/* Font size adjuster */}
          <div className="flex items-center gap-0.5" title="Adjust resume font size (preview & PDF)">
            <span className="text-[11px] font-medium text-gray-400 mr-0.5 select-none">Font</span>
            <button
              type="button"
              onClick={handleDecreaseFont}
              disabled={fontSize <= MIN_FONT_SIZE}
              className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
              title="Decrease font size"
            >
              <Minus size={12} />
            </button>
            <button
              type="button"
              onClick={handleResetFont}
              className="text-[12px] font-medium px-1.5 py-0.5 rounded hover:bg-gray-100 text-gray-700 min-w-[38px] text-center transition-colors"
              title="Reset font size to 9.5pt"
            >
              {fontSize}pt
            </button>
            <button
              type="button"
              onClick={handleIncreaseFont}
              disabled={fontSize >= MAX_FONT_SIZE}
              className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
              title="Increase font size"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>

        {!overflowStatus.isOverflowing && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-medium text-emerald-700">
            <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
            <span>1 Page · {overflowStatus.overflowPercentage}% filled</span>
          </div>
        )}
      </div>

      {/* Overflow Warning Banner (only shown when exceeding 1 page) */}
      {overflowStatus.isOverflowing && (
        <div className="px-4 pt-2.5 shrink-0">
          <OverflowBanner
            status={overflowStatus}
            isCompactMode={isCompactActive}
            onToggleCompactMode={handleToggleCompact}
          />
        </div>
      )}

      {/* Canvas workspace with floating A4 document */}
      <div
        ref={containerRef}
        id="resume-preview-wrapper"
        className="flex-1 min-h-0 overflow-auto p-4 sm:p-8 flex items-start justify-center bg-[#f5f5f5] print:overflow-visible print:bg-transparent print:p-0"
      >
        <div
          className="relative transition-transform duration-100 ease-out origin-top shrink-0"
          style={{
            transform: `scale(${zoom})`,
            marginBottom: `${40 - 1123 * (1 - zoom)}px`,
          }}
        >
          <ResumeDocument
            ref={resumeRef}
            contentRef={contentRef}
            data={data}
            fontSize={fontSize}
          />

          {/* Visual page overflow indicator line if content extends past single page */}
          {overflowStatus.isOverflowing && (
            <div
              className="absolute left-0 right-0 border-b-2 border-dashed border-red-500 pointer-events-none z-10"
              style={{
                top: `${overflowStatus.maxPageHeight}px`,
              }}
            >
              <span className="absolute right-2 -top-6 bg-red-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow">
                Page 1 Cutoff Limit
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
