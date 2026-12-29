import jsPDF from 'jspdf';
import { EducationItem, ResumeData } from '../../types/resume';

export interface FontBuffers {
  regular: string;
  bold: string;
  italic: string;
  bolditalic: string;
}

export interface ResumePdfOptions {
  isCompactMode?: boolean;
  /** Optional pre-loaded base64 TTF font data (useful for testing/SSR). */
  fontData?: FontBuffers;
}

type FontStyle = 'normal' | 'bold' | 'italic' | 'bolditalic';

interface TextRun {
  text: string;
  style: FontStyle;
  sizePt?: number;
  url?: string;
}

const FONT_FAMILY = 'CMUSerif';
const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;

// Matches ResumeDocument.tsx padding: '6mm 10mm 8mm 10mm'
const MARGIN_TOP_MM = 6;
const MARGIN_RIGHT_MM = 10;
const MARGIN_BOTTOM_MM = 8;
const MARGIN_LEFT_MM = 10;
const CONTENT_WIDTH_MM = PAGE_WIDTH_MM - MARGIN_LEFT_MM - MARGIN_RIGHT_MM; // 190mm
const PAGE_BOTTOM_MM = PAGE_HEIGHT_MM - MARGIN_BOTTOM_MM; // 289mm

const PT_TO_MM = 25.4 / 72; // 0.352777...
const PX_TO_MM = 25.4 / 96; // 0.264583...

const FONT_FILES: { key: keyof FontBuffers; file: string; style: FontStyle }[] = [
  { key: 'regular', file: 'cmunrm.ttf', style: 'normal' },
  { key: 'bold', file: 'cmunbx.ttf', style: 'bold' },
  { key: 'italic', file: 'cmunti.ttf', style: 'italic' },
  { key: 'bolditalic', file: 'cmunbi.ttf', style: 'bolditalic' },
];

let cachedFontsPromise: Promise<FontBuffers | null> | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function loadBrowserFonts(): Promise<FontBuffers | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return null;
  }

  if (!cachedFontsPromise) {
    cachedFontsPromise = (async () => {
      try {
        const metaEnv = (import.meta as { env?: { BASE_URL?: string } }).env;
        const baseUrl = (metaEnv?.BASE_URL || '/').replace(/\/$/, '');
        const loaded = await Promise.all(
          FONT_FILES.map(async ({ key, file }) => {
            const response = await fetch(`${baseUrl}/fonts/${file}`);
            if (!response.ok) {
              throw new Error(`Failed to fetch font ${file}: ${response.status}`);
            }
            const buffer = await response.arrayBuffer();
            return [key, arrayBufferToBase64(buffer)] as const;
          })
        );
        return Object.fromEntries(loaded) as unknown as FontBuffers;
      } catch (err) {
        console.warn('Could not load embedded CMU Serif fonts, falling back to Times:', err);
        return null;
      }
    })();
  }

  return cachedFontsPromise;
}

function registerFonts(pdf: jsPDF, fontData: FontBuffers | null): string {
  if (!fontData) {
    return 'times';
  }

  for (const { key, file, style } of FONT_FILES) {
    const base64 = fontData[key];
    if (!base64) continue;
    pdf.addFileToVFS(file, base64);
    pdf.addFont(file, FONT_FAMILY, style);
  }
  return FONT_FAMILY;
}

function normalizeUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function formatDates(start: string, end: string, current: boolean): string {
  if (!start) return current ? 'Present' : end;
  if (current) return `${start} – Present`;
  if (!end) return start;

  const startMatch = start.match(/\b(19|20)\d{2}\b/);
  const endMatch = end.match(/\b(19|20)\d{2}\b/);

  if (startMatch && endMatch && startMatch[0] === endMatch[0]) {
    const year = startMatch[0];
    const cleanStart = start.replace(year, '').trim().replace(/,$/, '').trim();
    if (cleanStart) {
      return `${cleanStart} – ${end}`;
    }
  }
  return `${start} – ${end}`;
}

function cleanBulletText(raw: string): string {
  return raw.replace(/^[•*\-\s]+/, '').trim();
}

function groupEducation(education: EducationItem[]): {
  institution: string;
  location: string;
  items: EducationItem[];
}[] {
  const grouped: { institution: string; location: string; items: EducationItem[] }[] = [];
  education.forEach((item) => {
    const lastGroup = grouped[grouped.length - 1];
    if (
      lastGroup &&
      lastGroup.institution.trim().toLowerCase() === item.institution.trim().toLowerCase() &&
      lastGroup.location.trim().toLowerCase() === item.location.trim().toLowerCase()
    ) {
      lastGroup.items.push(item);
    } else {
      grouped.push({
        institution: item.institution,
        location: item.location,
        items: [item],
      });
    }
  });
  return grouped;
}

interface WrappedSegment {
  text: string;
  style: FontStyle;
  sizePt: number;
  url?: string;
  width: number;
}

type WrappedLine = WrappedSegment[];

/**
 * Wraps mixed-style inline runs into lines fitting within maxWidth (mm).
 * Preserves spaces between runs and handles very long unbroken tokens.
 */
function wrapRichRuns(
  pdf: jsPDF,
  fontName: string,
  runs: TextRun[],
  defaultSizePt: number,
  maxWidth: number
): WrappedLine[] {
  const lines: WrappedLine[] = [];
  let currentLine: WrappedLine = [];
  let currentWidth = 0;

  const pushNewLine = () => {
    // Trim trailing whitespace from last segment on line
    while (currentLine.length > 0) {
      const last = currentLine[currentLine.length - 1];
      if (!last.text.trim()) {
        currentLine.pop();
      } else {
        const trimmed = last.text.replace(/\s+$/, '');
        if (trimmed !== last.text) {
          pdf.setFont(fontName, last.style);
          pdf.setFontSize(last.sizePt);
          last.text = trimmed;
          last.width = pdf.getTextWidth(trimmed);
        }
        break;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }
    currentLine = [];
    currentWidth = 0;
  };

  for (const run of runs) {
    if (!run.text) continue;
    const sizePt = run.sizePt ?? defaultSizePt;
    pdf.setFont(fontName, run.style);
    pdf.setFontSize(sizePt);

    // Split into alternating whitespace / non-whitespace tokens
    const tokens = run.text.split(/(\s+)/);
    for (const token of tokens) {
      if (!token) continue;
      const isSpace = /^\s+$/.test(token);

      // Skip leading whitespace at the start of a wrapped line
      if (isSpace && currentLine.length === 0) {
        continue;
      }

      const tokenWidth = pdf.getTextWidth(token);

      if (!isSpace && currentWidth + tokenWidth > maxWidth + 0.01) {
        if (currentLine.length > 0) {
          pushNewLine();
        }
        // If a single token is wider than maxWidth, break it across lines
        if (tokenWidth > maxWidth) {
          let chunk = '';
          let chunkWidth = 0;
          for (const ch of token) {
            const cw = pdf.getTextWidth(ch);
            if (chunk && chunkWidth + cw > maxWidth) {
              currentLine.push({
                text: chunk,
                style: run.style,
                sizePt,
                url: run.url,
                width: chunkWidth,
              });
              pushNewLine();
              chunk = ch;
              chunkWidth = cw;
            } else {
              chunk += ch;
              chunkWidth += cw;
            }
          }
          if (chunk) {
            currentLine.push({
              text: chunk,
              style: run.style,
              sizePt,
              url: run.url,
              width: chunkWidth,
            });
            currentWidth = chunkWidth;
          }
          continue;
        }
      }

      currentLine.push({
        text: token,
        style: run.style,
        sizePt,
        url: run.url,
        width: tokenWidth,
      });
      currentWidth += tokenWidth;
    }
  }

  if (currentLine.length > 0) {
    pushNewLine();
  }

  return lines;
}

function measureLineWidth(line: WrappedLine): number {
  return line.reduce((sum, seg) => sum + seg.width, 0);
}

/**
 * Draws a wrapped line starting at (x, yTop) where yTop is the top of the line box.
 * Also adds clickable PDF link annotations for segments that carry a `url`.
 */
function drawRichLine(
  pdf: jsPDF,
  fontName: string,
  line: WrappedLine,
  x: number,
  yTop: number,
  defaultSizePt: number,
  lineHeightMm: number
): void {
  const maxSizePt = line.reduce((m, s) => Math.max(m, s.sizePt), defaultSizePt);
  const fontHeightMm = maxSizePt * PT_TO_MM;
  // Vertically center glyphs inside line box; baseline sits ~0.78em below glyph top
  const baselineY = yTop + (lineHeightMm - fontHeightMm) / 2 + fontHeightMm * 0.78;

  // Coalesce adjacent segments with identical style, font size, and URL
  // so text streams and PDF link annotations remain clean and contiguous.
  const merged: WrappedSegment[] = [];
  for (const seg of line) {
    if (!seg.text) continue;
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.style === seg.style &&
      prev.sizePt === seg.sizePt &&
      prev.url === seg.url
    ) {
      prev.text += seg.text;
      prev.width += seg.width;
    } else {
      merged.push({ ...seg });
    }
  }

  let cursorX = x;
  let activeLink: { url: string; startX: number; endX: number; maxSizePt: number } | null = null;

  const flushLink = () => {
    if (!activeLink) return;
    const linkHeight = activeLink.maxSizePt * PT_TO_MM + 0.35;
    const linkTop = yTop + Math.max(0, (lineHeightMm - activeLink.maxSizePt * PT_TO_MM) / 2) - 0.15;
    pdf.link(
      activeLink.startX,
      linkTop,
      activeLink.endX - activeLink.startX,
      linkHeight,
      { url: activeLink.url }
    );
    activeLink = null;
  };

  for (const seg of merged) {
    pdf.setFont(fontName, seg.style);
    pdf.setFontSize(seg.sizePt);
    pdf.setTextColor(0, 0, 0);
    pdf.text(seg.text, cursorX, baselineY, { baseline: 'alphabetic' });

    if (seg.url) {
      if (activeLink && activeLink.url === seg.url) {
        activeLink.endX = cursorX + seg.width;
        activeLink.maxSizePt = Math.max(activeLink.maxSizePt, seg.sizePt);
      } else {
        flushLink();
        activeLink = {
          url: seg.url,
          startX: cursorX,
          endX: cursorX + seg.width,
          maxSizePt: seg.sizePt,
        };
      }
    } else {
      flushLink();
    }

    cursorX += seg.width;
  }

  flushLink();
}

/**
 * Generates a genuine, native text-based A4 PDF with embedded Computer Modern Serif fonts,
 * selectable/searchable text in ATS reading order, and clickable hyperlinks.
 */
export async function buildResumePdf(
  data: ResumeData,
  options: ResumePdfOptions = {}
): Promise<jsPDF> {
  const isCompactMode = Boolean(options.isCompactMode);
  const fontData = options.fontData ?? (await loadBrowserFonts());

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
    putOnlyUsedFonts: true,
  });

  const fontName = registerFonts(pdf, fontData);
  pdf.setTextColor(0, 0, 0);
  pdf.setDrawColor(0, 0, 0);

  // Typography metrics matching ResumeDocument.tsx
  const bodySizePt = isCompactMode ? 9.0 : 9.5;
  const lineHeightFactor = isCompactMode ? 1.22 : 1.28;
  const bodyLineMm = bodySizePt * PT_TO_MM * lineHeightFactor;

  const secondarySizePt = 9.0;
  const sectionSizePt = 11.0;
  const nameSizePt = 22.0;

  // Spacing tokens converted from Tailwind/px values in ResumeDocument.tsx
  const sectionGapMm = 5 * PX_TO_MM; // mb-[5px]
  const entryGapMm = 3.5 * PX_TO_MM; // space-y-[3.5px]
  const eduGroupGapMm = 4 * PX_TO_MM; // space-y-[4px]
  const bulletGapMm = 1.5 * PX_TO_MM; // space-y-[1.5px]
  const bulletTopGapMm = 2 * PX_TO_MM; // mt-[2px]
  const bulletTextGapMm = 1.5 * 4 * PX_TO_MM; // gap-1.5 (6px = 1.59mm)
  const skillsColGapMm = 6 * 4 * PX_TO_MM; // gap-x-6 (24px = 6.35mm)
  const skillsColWidthMm = (CONTENT_WIDTH_MM - skillsColGapMm) / 2;
  const skillsRowGapMm = 1.5 * PX_TO_MM; // gap-y-[1.5px]
  const certRowGapMm = 2 * PX_TO_MM; // space-y-[2px]

  let y = MARGIN_TOP_MM;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > PAGE_BOTTOM_MM && y > MARGIN_TOP_MM) {
      pdf.addPage('a4', 'portrait');
      y = MARGIN_TOP_MM;
    }
  };

  const drawSectionHeading = (title: string, minFollowingMm: number = bodyLineMm * 2) => {
    const headingTextMm = sectionSizePt * PT_TO_MM;
    const headingBlockMm = headingTextMm + 0.55 + 0.2 + 1.1; // text + pb + rule + mb
    ensureSpace(headingBlockMm + minFollowingMm);

    const upper = title.toUpperCase();
    pdf.setFont(fontName, 'bold');
    pdf.setFontSize(sectionSizePt);
    pdf.setTextColor(0, 0, 0);
    pdf.text(upper, MARGIN_LEFT_MM, y + headingTextMm * 0.78, {
      baseline: 'alphabetic',
      charSpace: 0.12,
    });

    const ruleY = y + headingTextMm * 0.78 + 1.15;
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.2); // ~0.75px crisp rule
    pdf.line(MARGIN_LEFT_MM, ruleY, MARGIN_LEFT_MM + CONTENT_WIDTH_MM, ruleY);

    y = ruleY + 1.05;
  };

  const drawBullets = (bullets: string[]) => {
    const cleaned = bullets.map(cleanBulletText).filter(Boolean);
    if (cleaned.length === 0) return;

    pdf.setFont(fontName, 'bold');
    pdf.setFontSize(bodySizePt);
    const bulletChar = '•';
    const bulletWidth = pdf.getTextWidth(bulletChar);
    const textX = MARGIN_LEFT_MM + bulletWidth + bulletTextGapMm;
    const textMaxWidth = CONTENT_WIDTH_MM - (bulletWidth + bulletTextGapMm);

    y += bulletTopGapMm;

    cleaned.forEach((text, idx) => {
      const wrapped = wrapRichRuns(
        pdf,
        fontName,
        [{ text, style: 'normal', sizePt: bodySizePt }],
        bodySizePt,
        textMaxWidth
      );
      if (wrapped.length === 0) return;

      // Prevent orphaned first line of a bullet when near bottom
      ensureSpace(bodyLineMm * Math.min(2, wrapped.length));

      wrapped.forEach((line, lineIdx) => {
        if (lineIdx > 0) {
          ensureSpace(bodyLineMm);
        }
        if (lineIdx === 0) {
          const fontHeightMm = bodySizePt * PT_TO_MM;
          const baselineY = y + (bodyLineMm - fontHeightMm) / 2 + fontHeightMm * 0.78;
          pdf.setFont(fontName, 'bold');
          pdf.setFontSize(bodySizePt);
          pdf.setTextColor(0, 0, 0);
          pdf.text(bulletChar, MARGIN_LEFT_MM, baselineY, { baseline: 'alphabetic' });
        }
        drawRichLine(pdf, fontName, line, textX, y, bodySizePt, bodyLineMm);
        y += bodyLineMm;
      });

      if (idx < cleaned.length - 1) {
        y += bulletGapMm;
      }
    });
  };

  const drawSplitRow = (
    leftRuns: TextRun[],
    rightRuns: TextRun[],
    rowSizePt: number = bodySizePt,
    rightSizePt: number = rowSizePt
  ) => {
    const rowLineMm = Math.max(rowSizePt, rightSizePt) * PT_TO_MM * lineHeightFactor;

    // Measure right side as a single non-wrapping block
    const rightSegs: WrappedSegment[] = rightRuns
      .filter((r) => Boolean(r.text))
      .map((r) => {
        const s = r.sizePt ?? rightSizePt;
        pdf.setFont(fontName, r.style);
        pdf.setFontSize(s);
        return {
          text: r.text,
          style: r.style,
          sizePt: s,
          url: r.url,
          width: pdf.getTextWidth(r.text),
        };
      });
    const rightWidth = measureLineWidth(rightSegs);

    const minGapMm = rightWidth > 0 ? 4.2 : 0;
    const leftMaxWidth = Math.max(30, CONTENT_WIDTH_MM - rightWidth - minGapMm);
    const leftLines = wrapRichRuns(pdf, fontName, leftRuns, rowSizePt, leftMaxWidth);

    const totalLines = Math.max(1, leftLines.length);
    ensureSpace(totalLines * rowLineMm);

    leftLines.forEach((line, idx) => {
      drawRichLine(pdf, fontName, line, MARGIN_LEFT_MM, y, rowSizePt, rowLineMm);
      if (idx === 0 && rightSegs.length > 0) {
        const rightX = MARGIN_LEFT_MM + CONTENT_WIDTH_MM - rightWidth;
        drawRichLine(pdf, fontName, rightSegs, rightX, y, rightSizePt, rowLineMm);
      }
      y += rowLineMm;
    });

    if (leftLines.length === 0 && rightSegs.length > 0) {
      const rightX = MARGIN_LEFT_MM + CONTENT_WIDTH_MM - rightWidth;
      drawRichLine(pdf, fontName, rightSegs, rightX, y, rightSizePt, rowLineMm);
      y += rowLineMm;
    }
  };

  const { personalInfo, education, skills, experience, projects, hackathons, certifications } = data;

  // ==================== 1. HEADER (NAME + CONTACT INFO) ====================
  const nameText = (personalInfo.fullName || 'YOUR NAME').toUpperCase();
  const nameHeightMm = nameSizePt * PT_TO_MM;
  pdf.setFont(fontName, 'bold');
  pdf.setFontSize(nameSizePt);
  pdf.text(nameText, PAGE_WIDTH_MM / 2, y + nameHeightMm * 0.78, {
    align: 'center',
    baseline: 'alphabetic',
  });
  y += nameHeightMm * 0.92 + 1.5;

  // Contact line items (matching ResumeDocument.tsx separator logic)
  const contactItems: { text: string; url?: string }[] = [];
  if (personalInfo.phone) {
    contactItems.push({
      text: personalInfo.phone,
      url: `tel:${personalInfo.phone.replace(/\s+/g, '')}`,
    });
  }
  if (personalInfo.email) {
    contactItems.push({
      text: personalInfo.email,
      url: `mailto:${personalInfo.email.trim()}`,
    });
  }
  if (personalInfo.linkedin) {
    contactItems.push({
      text: 'LinkedIn',
      url: normalizeUrl(personalInfo.linkedin),
    });
  }
  if (personalInfo.github) {
    contactItems.push({
      text: 'GitHub',
      url: normalizeUrl(personalInfo.github),
    });
  }
  if (personalInfo.portfolio) {
    contactItems.push({
      text: 'Portfolio',
      url: normalizeUrl(personalInfo.portfolio),
    });
  }

  if (contactItems.length > 0) {
    const contactSizePt = 9.5;
    const contactLineMm = contactSizePt * PT_TO_MM * 1.25;
    const sepText = '  |  ';

    pdf.setFont(fontName, 'normal');
    pdf.setFontSize(contactSizePt);

    // Build centered lines manually so every item stays intact with its hyperlink
    const contactLines: { text: string; url?: string; width: number }[][] = [[]];
    let currentLineW = 0;

    contactItems.forEach((item, idx) => {
      const itemW = pdf.getTextWidth(item.text);
      const sepW = idx > 0 ? pdf.getTextWidth(sepText) : 0;

      if (contactLines[contactLines.length - 1].length > 0 && currentLineW + sepW + itemW > CONTENT_WIDTH_MM) {
        contactLines.push([]);
        currentLineW = 0;
        contactLines[contactLines.length - 1].push({ ...item, width: itemW });
        currentLineW = itemW;
      } else {
        if (idx > 0 && contactLines[contactLines.length - 1].length > 0) {
          contactLines[contactLines.length - 1].push({ text: sepText, width: sepW });
          currentLineW += sepW;
        }
        contactLines[contactLines.length - 1].push({ ...item, width: itemW });
        currentLineW += itemW;
      }
    });

    for (const line of contactLines) {
      const lineW = line.reduce((s, item) => s + item.width, 0);
      const startX = (PAGE_WIDTH_MM - lineW) / 2;
      const segs: WrappedSegment[] = line.map((item) => ({
        text: item.text,
        style: 'normal',
        sizePt: contactSizePt,
        url: item.url,
        width: item.width,
      }));
      drawRichLine(pdf, fontName, segs, startX, y, contactSizePt, contactLineMm);
      y += contactLineMm;
    }
  }

  y += 2.2; // pb-1.5 + mb-2.5 visual spacing below header

  // ==================== 2. EDUCATION ====================
  if (education.length > 0) {
    drawSectionHeading('Education', bodyLineMm * 2);
    const grouped = groupEducation(education);

    grouped.forEach((group, gIdx) => {
      drawSplitRow(
        [{ text: group.institution, style: 'bold' }],
        group.location ? [{ text: group.location, style: 'normal' }] : []
      );
      group.items.forEach((item) => {
        const leftRuns: TextRun[] = [{ text: item.degree, style: 'normal' }];
        if (item.score) {
          leftRuns.push({ text: ` | ${item.score}`, style: 'normal' });
        }
        drawSplitRow(
          leftRuns,
          item.endDate ? [{ text: item.endDate, style: 'normal' }] : []
        );
      });
      if (gIdx < grouped.length - 1) {
        y += eduGroupGapMm;
      }
    });

    y += sectionGapMm;
  }

  // ==================== 3. TECHNICAL SKILLS ====================
  const skillEntries: { label: string; value: string }[] = [];
  if (skills.languages) skillEntries.push({ label: 'Languages:', value: skills.languages });
  if (skills.frontend) skillEntries.push({ label: 'Frontend:', value: skills.frontend });
  if (skills.backend) skillEntries.push({ label: 'Backend:', value: skills.backend });
  if (skills.databases) skillEntries.push({ label: 'Databases:', value: skills.databases });
  if (skills.tools) skillEntries.push({ label: 'Tools & Platforms:', value: skills.tools });
  if (skills.customCategories?.length) {
    skills.customCategories.forEach((cat) => {
      if (cat.label || cat.value) {
        skillEntries.push({ label: `${cat.label}:`, value: cat.value });
      }
    });
  }

  if (skillEntries.length > 0) {
    drawSectionHeading('Technical Skills', bodyLineMm);

    for (let i = 0; i < skillEntries.length; i += 2) {
      const leftItem = skillEntries[i];
      const rightItem = skillEntries[i + 1];

      const leftLines = wrapRichRuns(
        pdf,
        fontName,
        [
          { text: `${leftItem.label} `, style: 'bold' },
          { text: leftItem.value, style: 'normal' },
        ],
        bodySizePt,
        skillsColWidthMm
      );

      const rightLines = rightItem
        ? wrapRichRuns(
            pdf,
            fontName,
            [
              { text: `${rightItem.label} `, style: 'bold' },
              { text: rightItem.value, style: 'normal' },
            ],
            bodySizePt,
            skillsColWidthMm
          )
        : [];

      const rowLinesCount = Math.max(leftLines.length, rightLines.length, 1);
      const rowHeight = rowLinesCount * bodyLineMm;
      ensureSpace(rowHeight);

      // Draw left column cell
      leftLines.forEach((line, lIdx) => {
        drawRichLine(pdf, fontName, line, MARGIN_LEFT_MM, y + lIdx * bodyLineMm, bodySizePt, bodyLineMm);
      });

      // Draw right column cell
      const rightColX = MARGIN_LEFT_MM + skillsColWidthMm + skillsColGapMm;
      rightLines.forEach((line, lIdx) => {
        drawRichLine(pdf, fontName, line, rightColX, y + lIdx * bodyLineMm, bodySizePt, bodyLineMm);
      });

      y += rowHeight;
      if (i + 2 < skillEntries.length) {
        y += skillsRowGapMm;
      }
    }

    y += sectionGapMm;
  }

  // ==================== 4. EXPERIENCE ====================
  if (experience.length > 0) {
    drawSectionHeading('Experience', bodyLineMm * 2);

    experience.forEach((item, idx) => {
      const leftRuns: TextRun[] = [];
      if (item.role) leftRuns.push({ text: item.role, style: 'bold' });
      if (item.company) {
        if (item.role) leftRuns.push({ text: ' | ', style: 'normal' });
        leftRuns.push({ text: item.company, style: 'italic' });
      }

      const rightRuns: TextRun[] = [];
      const formattedDates = formatDates(item.startDate, item.endDate, Boolean(item.current));
      if (item.location) {
        rightRuns.push({ text: item.location, style: 'normal' });
        if (formattedDates) rightRuns.push({ text: ' | ', style: 'normal' });
      }
      if (formattedDates) {
        rightRuns.push({ text: formattedDates, style: 'normal' });
      }

      drawSplitRow(leftRuns, rightRuns);
      drawBullets(item.bullets);

      if (idx < experience.length - 1) {
        y += entryGapMm;
      }
    });

    y += sectionGapMm;
  }

  // ==================== 5. PROJECTS ====================
  if (projects.length > 0) {
    drawSectionHeading('Projects', bodyLineMm * 2);

    projects.forEach((item, idx) => {
      const liveHref = normalizeUrl(item.liveUrl);
      const githubHref = normalizeUrl(item.githubUrl);

      const leftRuns: TextRun[] = [];
      if (item.name) {
        leftRuns.push({
          text: item.name,
          style: 'bold',
        });
      }
      if (item.technologies) {
        leftRuns.push({ text: ' | ', style: 'normal', sizePt: secondarySizePt });
        leftRuns.push({ text: item.technologies, style: 'italic', sizePt: secondarySizePt });
      }

      const rightRuns: TextRun[] = [];
      if (liveHref) {
        rightRuns.push({
          text: 'Live Demo',
          style: 'normal',
          sizePt: secondarySizePt,
          url: liveHref,
        });
      }
      if (liveHref && githubHref) {
        rightRuns.push({ text: ' | ', style: 'normal', sizePt: secondarySizePt });
      }
      if (githubHref) {
        rightRuns.push({
          text: 'GitHub',
          style: 'normal',
          sizePt: secondarySizePt,
          url: githubHref,
        });
      }

      drawSplitRow(leftRuns, rightRuns, bodySizePt, secondarySizePt);
      drawBullets(item.bullets);

      if (idx < projects.length - 1) {
        y += entryGapMm;
      }
    });

    y += sectionGapMm;
  }

  // ==================== 6. HACKATHONS & COMPETITIONS ====================
  if (hackathons.length > 0) {
    drawSectionHeading('Hackathons & Competitions', bodyLineMm * 2);

    hackathons.forEach((item, idx) => {
      const leftRuns: TextRun[] = [];
      let titleText = item.name || '';
      if (
        item.organizer &&
        !titleText.toLowerCase().includes(item.organizer.toLowerCase())
      ) {
        titleText = titleText ? `${titleText} | ${item.organizer}` : item.organizer;
      }
      if (titleText) {
        leftRuns.push({ text: titleText, style: 'bold' });
      }
      if (item.role) {
        leftRuns.push({ text: ' | ', style: 'normal' });
        leftRuns.push({ text: item.role, style: 'italic' });
      }

      const rightRuns: TextRun[] = item.year ? [{ text: item.year, style: 'normal' }] : [];
      drawSplitRow(leftRuns, rightRuns);
      drawBullets(item.bullets);

      if (idx < hackathons.length - 1) {
        y += entryGapMm;
      }
    });

    y += sectionGapMm;
  }

  // ==================== 7. CERTIFICATIONS ====================
  if (certifications.length > 0) {
    drawSectionHeading('Certifications', bodyLineMm);

    certifications.forEach((item, idx) => {
      const certHref = normalizeUrl(item.url);
      const leftRuns: TextRun[] = [];
      if (item.name) {
        leftRuns.push({
          text: item.name,
          style: 'bold',
          url: certHref || undefined,
        });
      }
      if (item.issuer) {
        leftRuns.push({ text: ` – ${item.issuer}`, style: 'normal' });
      }

      const rightRuns: TextRun[] = item.year ? [{ text: item.year, style: 'normal' }] : [];
      drawSplitRow(leftRuns, rightRuns);

      if (idx < certifications.length - 1) {
        y += certRowGapMm;
      }
    });
  }

  return pdf;
}

export async function downloadResumePdf(
  data: ResumeData,
  filename: string = 'Resume.pdf',
  options: ResumePdfOptions = {}
): Promise<void> {
  const pdf = await buildResumePdf(data, options);
  const safeFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  pdf.save(safeFilename);
}

export function printResume(): void {
  window.print();
}
