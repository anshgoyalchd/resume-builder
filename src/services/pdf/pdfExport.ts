import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function downloadResumePdf(
  element: HTMLElement,
  filename: string = 'Resume.pdf'
): Promise<void> {
  // 1. Wait for document fonts to finish loading
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue even if font check throws
    }
  }

  // 2. Create an isolated off-screen sandbox container attached to document.body
  const sandbox = document.createElement('div');
  sandbox.id = 'pdf-render-sandbox';
  sandbox.style.position = 'fixed';
  sandbox.style.top = '0';
  sandbox.style.left = '0';
  sandbox.style.width = '794px';
  sandbox.style.height = '1123px';
  sandbox.style.zIndex = '-9999';
  sandbox.style.overflow = 'hidden';
  sandbox.style.margin = '0';
  sandbox.style.padding = '0';
  sandbox.style.backgroundColor = '#ffffff';
  sandbox.style.pointerEvents = 'none';

  // 3. Clone the resume element so it is free from ancestor transforms or scroll offsets
  const clone = element.cloneNode(true) as HTMLElement;
  clone.id = 'resume-export-clone';
  clone.style.transform = 'none';
  clone.style.transformOrigin = 'top left';
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.position = 'absolute';
  clone.style.top = '0';
  clone.style.left = '0';
  clone.style.width = '794px';
  clone.style.height = '1123px';
  clone.style.minHeight = '1123px';
  clone.style.maxHeight = '1123px';
  clone.style.boxSizing = 'border-box';
  clone.style.backgroundColor = '#ffffff';
  clone.style.color = '#000000';
  clone.classList.add('pdf-mode');

  sandbox.appendChild(clone);
  document.body.appendChild(sandbox);

  try {
    // Brief delay to allow DOM to layout the cloned node
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Render canvas with exact 1:1 coordinates
    const canvas = await html2canvas(clone, {
      scale: 2, // 2x gives 1588x2246 resolution: sharp text, fast generation
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0,
      width: 794,
      height: 1123,
      windowWidth: 794,
      windowHeight: 1123,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');

    // A4 dimensions in mm: 210 x 297
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    
    // Add clickable links
    const links = clone.querySelectorAll('a');
    const cloneRect = clone.getBoundingClientRect();
    const scaleX = 210 / cloneRect.width;
    const scaleY = 297 / cloneRect.height;

    links.forEach(link => {
      if (!link.href) return;
      const rect = link.getBoundingClientRect();
      const x = (rect.left - cloneRect.left) * scaleX;
      const y = (rect.top - cloneRect.top) * scaleY;
      const w = rect.width * scaleX;
      const h = rect.height * scaleY;
      
      pdf.link(x, y, w, h, { url: link.href });
    });

    const safeFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    pdf.save(safeFilename);
  } catch (err) {
    console.error('Failed to export PDF via html2canvas:', err);
    throw err;
  } finally {
    if (sandbox.parentNode) {
      sandbox.parentNode.removeChild(sandbox);
    }
  }
}

export function printResume(): void {
  window.print();
}
