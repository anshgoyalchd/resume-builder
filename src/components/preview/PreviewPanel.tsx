import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Download, Printer } from 'lucide-react';
import { ResumeData } from '../../types/resume';
import { ResumeDocument } from './ResumeDocument';
import { OverflowBanner } from './OverflowBanner';
import { useOverflowDetector } from '../../hooks/useOverflowDetector';

interface PreviewPanelProps {
  data: ResumeData;
  resumeRef: React.RefObject<HTMLDivElement>;
  onExportPdf: () => void;
  onPrint: () => void;
  isExportingPdf: boolean;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  data,
  resumeRef,
  onExportPdf,
  onPrint,
  isExportingPdf,
}) => {
  const [zoom, setZoom] = useState<number>(0.85);
  const [isCompactMode, setIsCompactMode] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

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
    <div className="h-full flex flex-col bg-[#f5f5f5] select-none overflow-hidden print:overflow-visible print:bg-transparent">
      {/* Subtle preview toolbar */}
      <div
        id="preview-header-bar"
        className="no-print h-[48px] px-5 bg-white/80 backdrop-blur-sm border-b border-gray-200/80 flex items-center justify-between shrink-0"
      >
        <div className="flex items-center gap-1.5 text-gray-700">
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
            title="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            className="text-[12px] font-medium px-2 py-0.5 rounded hover:bg-gray-100 text-gray-700 w-12 text-center transition-colors"
            title="Reset to 100%"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
            title="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <div className="w-[1px] h-4 bg-gray-200 mx-1" />
          <button
            type="button"
            onClick={handleFitToScreen}
            className="inline-flex items-center gap-1 px-2 py-1 text-[12px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
            title="Fit to canvas width"
          >
            <Maximize2 size={13} />
            <span>Fit</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrint}
            className="p-1.5 rounded text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            title="Print Resume"
          >
            <Printer size={15} />
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors shadow-sm disabled:opacity-60"
            title="Download PDF"
          >
            <Download size={13} />
            <span>{isExportingPdf ? 'Exporting...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Overflow Status Banner */}
      <div className="px-5 pt-3 shrink-0">
        <OverflowBanner
          status={overflowStatus}
          isCompactMode={isCompactMode}
          onToggleCompactMode={() => setIsCompactMode(!isCompactMode)}
        />
      </div>

      {/* Canvas workspace with floating A4 document */}
      <div
        ref={containerRef}
        id="resume-preview-wrapper"
        className="flex-1 overflow-auto p-4 sm:p-8 flex items-start justify-center bg-[#f5f5f5] print:overflow-visible print:bg-transparent print:p-0"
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
            isCompactMode={isCompactMode}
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
