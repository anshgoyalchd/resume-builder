import { useState, useEffect, RefObject } from 'react';

export interface OverflowStatus {
  isOverflowing: boolean;
  overflowPercentage: number;
  contentHeight: number;
  maxPageHeight: number;
  overflowPx: number;
}

export function useOverflowDetector(
  containerRef: RefObject<HTMLElement | null> | RefObject<any>,
  contentRef: RefObject<HTMLElement | null> | RefObject<any>
): OverflowStatus {
  const [status, setStatus] = useState<OverflowStatus>({
    isOverflowing: false,
    overflowPercentage: 0,
    contentHeight: 0,
    maxPageHeight: 0,
    overflowPx: 0,
  });

  useEffect(() => {
    const checkOverflow = () => {
      if (!containerRef.current || !contentRef.current) return;

      const container = containerRef.current;
      const content = contentRef.current;

      // The container has exact A4 height (297mm in pixels).
      // However, we want to check if the inner content exceeds its own wrapper's available height.
      // Since the inner content is inside a padding area, its parent has the true available height.
      const maxPageHeight = content.parentElement?.clientHeight || container.clientHeight;
      const contentHeight = content.scrollHeight;

      // Allow 4px threshold for subpixel rounding
      const overflowPx = Math.max(0, contentHeight - maxPageHeight);
      const isOverflowing = overflowPx > 4;
      const overflowPercentage = maxPageHeight > 0 
        ? Math.round((contentHeight / maxPageHeight) * 100)
        : 100;

      setStatus({
        isOverflowing,
        overflowPercentage,
        contentHeight,
        maxPageHeight,
        overflowPx,
      });
    };

    checkOverflow();

    const resizeObserver = new ResizeObserver(() => {
      checkOverflow();
    });

    if (contentRef.current) {
      resizeObserver.observe(contentRef.current);
    }
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener('resize', checkOverflow);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, [containerRef, contentRef]);

  return status;
}
