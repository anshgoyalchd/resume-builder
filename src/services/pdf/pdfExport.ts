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
  /** Base body font size in pt (default: 9.5, or 9.0 when isCompactMode is true). */
  fontSizePt?: number;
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

interface FontDefinition {
  key: keyof FontBuffers;
  file: string;
  style: FontStyle;
  postScriptName: string;
  /** PDF FontDescriptor /Flags bitfield (ISO 32000-1 Table 123). */
  flags: number;
  italicAngle: number;
}

const FONT_DEFS: FontDefinition[] = [
  {
    key: 'regular',
    file: 'cmunrm.ttf',
    style: 'normal',
    postScriptName: 'CMUSerif-Roman',
    flags: 34, // Serif (2) | Nonsymbolic (32)
    italicAngle: 0,
  },
  {
    key: 'bold',
    file: 'cmunbx.ttf',
    style: 'bold',
    postScriptName: 'CMUSerif-Bold',
    flags: 262178, // Serif (2) | Nonsymbolic (32) | ForceBold (262144)
    italicAngle: 0,
  },
  {
    key: 'italic',
    file: 'cmunti.ttf',
    style: 'italic',
    postScriptName: 'CMUSerif-Italic',
    flags: 98, // Serif (2) | Nonsymbolic (32) | Italic (64)
    italicAngle: -14,
  },
  {
    key: 'bolditalic',
    file: 'cmunbi.ttf',
    style: 'bolditalic',
    postScriptName: 'CMUSerif-BoldItalic',
    flags: 262242, // Serif (2) | Nonsymbolic (32) | Italic (64) | ForceBold (262144)
    italicAngle: -14,
  },
];

type FontRegistry = Record<FontStyle, { family: string; style: FontStyle }>;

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
          FONT_DEFS.map(async ({ key, file }) => {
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

/**
 * Registers each CMU Serif face under its distinct PostScript name and enforces
 * accurate PDF FontDescriptor flags and italicAngle.
 */
function registerFonts(pdf: jsPDF, fontData: FontBuffers | null): FontRegistry {
  if (!fontData) {
    return {
      normal: { family: 'times', style: 'normal' },
      bold: { family: 'times', style: 'bold' },
      italic: { family: 'times', style: 'italic' },
      bolditalic: { family: 'times', style: 'bolditalic' },
    };
  }

  const registry = {} as FontRegistry;
  const internalAny = pdf.internal as unknown as {
    getFont?: (family?: string, style?: string) => {
      metadata?: { flags?: number; italicAngle?: number };
    };
  };

  for (const def of FONT_DEFS) {
    const base64 = fontData[def.key];
    if (!base64) {
      registry[def.style] = { family: 'times', style: def.style };
      continue;
    }

    pdf.addFileToVFS(def.file, base64);
    pdf.addFont(def.file, def.postScriptName, 'normal');

    // Enforce accurate FontDescriptor flags & italic angle for interoperability
    const fontObj = internalAny.getFont?.(def.postScriptName, 'normal');
    if (fontObj && fontObj.metadata) {
      fontObj.metadata.flags = def.flags;
      if (def.italicAngle !== 0 && !fontObj.metadata.italicAngle) {
        fontObj.metadata.italicAngle = def.italicAngle;
      }
    }

    registry[def.style] = { family: def.postScriptName, style: 'normal' };
  }

  return registry;
}

function setStyledFont(pdf: jsPDF, registry: FontRegistry, style: FontStyle): void {
  const entry = registry[style];
  pdf.setFont(entry.family, entry.style);
}

/**
 * Minimal PDF/UA-style structure tree builder wired into jsPDF internal events.
 * Emits /MarkInfo, /Lang, /ViewerPreferences, /StructTreeRoot, /ParentTree,
 * /StructParents, /Tabs /S, and flat leaf marked-content sequences (BDC/EMC).
 */
interface StructNode {
  role: string;
  parent: StructNode | null;
  children: StructNode[];
  pageNumber?: number;
  mcid?: number;
  altText?: string;
  objId?: number;
}

/**
 * Clean tagged PDF helper using jsPDF's deferred object allocation so every
 * indirect object body (`n 0 obj ... endobj`) is valid ISO 32000-1 PDF syntax.
 */
class TaggedPdfWriter {
  private readonly pdf: jsPDF;
  private readonly root: StructNode;
  private readonly allNodes: StructNode[] = [];
  private readonly mcidsByPage = new Map<number, StructNode[]>();
  private readonly pageObjIds = new Map<number, number>();
  private structTreeRootObjId = 0;
  private readonly language: string;

  constructor(pdf: jsPDF, language: string = 'en') {
    this.pdf = pdf;
    this.language = language;
    this.root = { role: 'Document', parent: null, children: [] };
    this.allNodes.push(this.root);
    this.installHooks();
  }

  get documentNode(): StructNode {
    return this.root;
  }

  createContainer(role: string, parent: StructNode = this.root): StructNode {
    const node: StructNode = { role, parent, children: [] };
    parent.children.push(node);
    this.allNodes.push(node);
    return node;
  }

  withMarkedContent(
    role: string,
    parent: StructNode,
    drawFn: () => void,
    altText?: string
  ): StructNode {
    const internalAny = this.pdf.internal as unknown as {
      getCurrentPageInfo: () => { pageNumber: number };
      out: (line: string) => void;
    };
    const pageNumber = internalAny.getCurrentPageInfo().pageNumber;
    const pageList = this.mcidsByPage.get(pageNumber) ?? [];
    const mcid = pageList.length;

    const node: StructNode = {
      role,
      parent,
      children: [],
      pageNumber,
      mcid,
      altText,
    };
    parent.children.push(node);
    this.allNodes.push(node);
    pageList.push(node);
    this.mcidsByPage.set(pageNumber, pageList);

    internalAny.out(`/${role} <</MCID ${mcid}>> BDC`);
    try {
      drawFn();
    } finally {
      internalAny.out('EMC');
    }

    return node;
  }

  private escapePdfString(value: string): string {
    return value
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/\r?\n/g, ' ');
  }

  private installHooks(): void {
    const internalAny = this.pdf.internal as unknown as {
      events: {
        subscribe: (event: string, cb: (arg?: unknown) => void) => void;
      };
      newObjectDeferred: () => number;
      newObjectDeferredBegin: (oid: number, doOutput?: boolean) => void;
      out: (line: string) => void;
    };

    internalAny.events.subscribe('putPage', (payload?: unknown) => {
      const info = payload as { objId?: number; pageNumber?: number } | undefined;
      if (!info?.objId || !info?.pageNumber) return;
      this.pageObjIds.set(info.pageNumber, info.objId);
      internalAny.out(`/StructParents ${info.pageNumber - 1}`);
      internalAny.out('/Tabs /S');
    });

    internalAny.events.subscribe('putAdditionalObjects', () => {
      // 1. Reserve deferred object IDs so forward/parent references are exact
      for (const node of this.allNodes) {
        node.objId = internalAny.newObjectDeferred();
      }
      const parentTreeObjId = internalAny.newObjectDeferred();
      this.structTreeRootObjId = internalAny.newObjectDeferred();

      // 2. Write every StructElem object (including root /Document)
      for (const node of this.allNodes) {
        if (!node.objId) continue;
        internalAny.newObjectDeferredBegin(node.objId, true);
        internalAny.out('<<');
        internalAny.out('/Type /StructElem');
        internalAny.out(`/S /${node.role}`);
        const parentObjId = node.parent?.objId ?? this.structTreeRootObjId;
        internalAny.out(`/P ${parentObjId} 0 R`);

        if (typeof node.pageNumber === 'number') {
          const pgObjId = this.pageObjIds.get(node.pageNumber);
          if (pgObjId) {
            internalAny.out(`/Pg ${pgObjId} 0 R`);
          }
        }

        if (node.altText) {
          internalAny.out(`/Alt (${this.escapePdfString(node.altText)})`);
        }

        if (node.children.length > 0) {
          const kidRefs = node.children
            .filter((c) => c.objId)
            .map((c) => `${c.objId} 0 R`)
            .join(' ');
          internalAny.out(`/K [${kidRefs}]`);
        } else if (typeof node.mcid === 'number') {
          internalAny.out(`/K ${node.mcid}`);
        }

        internalAny.out('>>');
        internalAny.out('endobj');
      }

      // 3. Write /ParentTree mapping each page's StructParents index -> MCID struct elems
      const sortedPages = Array.from(this.mcidsByPage.keys()).sort((a, b) => a - b);
      internalAny.newObjectDeferredBegin(parentTreeObjId, true);
      internalAny.out('<<');
      internalAny.out('/Nums [');
      for (const pageNum of sortedPages) {
        const list = this.mcidsByPage.get(pageNum) ?? [];
        const refs = list
          .filter((n) => n.objId)
          .map((n) => `${n.objId} 0 R`)
          .join(' ');
        internalAny.out(`${pageNum - 1} [${refs}]`);
      }
      internalAny.out(']');
      internalAny.out('>>');
      internalAny.out('endobj');

      // 4. Write /StructTreeRoot
      internalAny.newObjectDeferredBegin(this.structTreeRootObjId, true);
      internalAny.out('<<');
      internalAny.out('/Type /StructTreeRoot');
      if (this.root.objId) {
        internalAny.out(`/K [${this.root.objId} 0 R]`);
      }
      internalAny.out(`/ParentTree ${parentTreeObjId} 0 R`);
      internalAny.out(`/ParentTreeNextKey ${sortedPages.length}`);
      internalAny.out('>>');
      internalAny.out('endobj');
    });

    internalAny.events.subscribe('putCatalog', () => {
      internalAny.out(`/Lang (${this.escapePdfString(this.language)})`);
      internalAny.out('/MarkInfo <</Marked true>>');
      internalAny.out('/ViewerPreferences <</DisplayDocTitle true>>');
      if (this.structTreeRootObjId) {
        internalAny.out(`/StructTreeRoot ${this.structTreeRootObjId} 0 R`);
      }
    });
  }
}

function normalizeUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function formatDisplayUrl(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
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
  registry: FontRegistry,
  runs: TextRun[],
  defaultSizePt: number,
  maxWidth: number
): WrappedLine[] {
  const lines: WrappedLine[] = [];
  let currentLine: WrappedLine = [];
  let currentWidth = 0;

  const pushNewLine = () => {
    while (currentLine.length > 0) {
      const last = currentLine[currentLine.length - 1];
      if (!last.text.trim()) {
        currentLine.pop();
      } else {
        const trimmed = last.text.replace(/\s+$/, '');
        if (trimmed !== last.text) {
          setStyledFont(pdf, registry, last.style);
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
    const normalizedText = run.text.replace(/\t+/g, ' ').replace(/ {2,}/g, ' ');
    const sizePt = run.sizePt ?? defaultSizePt;
    setStyledFont(pdf, registry, run.style);
    pdf.setFontSize(sizePt);

    const tokens = normalizedText.split(/(\s+)/);
    for (const token of tokens) {
      if (!token) continue;
      const isSpace = /^\s+$/.test(token);

      if (isSpace && currentLine.length === 0) {
        continue;
      }

      const tokenWidth = pdf.getTextWidth(token);

      if (!isSpace && currentWidth + tokenWidth > maxWidth + 0.01) {
        if (currentLine.length > 0) {
          pushNewLine();
        }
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
 * Coalesces adjacent matching segments, emits tagged marked content (`role` / `Link`),
 * and adds contiguous clickable PDF link annotations.
 */
function drawRichLine(
  pdf: jsPDF,
  registry: FontRegistry,
  tagger: TaggedPdfWriter,
  parentNode: StructNode,
  role: string,
  line: WrappedLine,
  x: number,
  yTop: number,
  defaultSizePt: number,
  lineHeightMm: number
): void {
  const maxSizePt = line.reduce((m, s) => Math.max(m, s.sizePt), defaultSizePt);
  const fontHeightMm = maxSizePt * PT_TO_MM;
  const baselineY = yTop + (lineHeightMm - fontHeightMm) / 2 + fontHeightMm * 0.78;

  // Coalesce adjacent segments with identical style, font size, and URL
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

  // Group contiguous segments that share the same link URL so each link has one tag + annotation
  const groups: { url?: string; segments: WrappedSegment[]; startX: number; totalWidth: number; maxSizePt: number }[] = [];
  let cursorX = x;
  for (const seg of merged) {
    const prevGroup = groups[groups.length - 1];
    if (prevGroup && seg.url && prevGroup.url === seg.url) {
      prevGroup.segments.push(seg);
      prevGroup.totalWidth += seg.width;
      prevGroup.maxSizePt = Math.max(prevGroup.maxSizePt, seg.sizePt);
    } else if (prevGroup && !seg.url && !prevGroup.url) {
      prevGroup.segments.push(seg);
      prevGroup.totalWidth += seg.width;
      prevGroup.maxSizePt = Math.max(prevGroup.maxSizePt, seg.sizePt);
    } else {
      groups.push({
        url: seg.url,
        segments: [seg],
        startX: cursorX,
        totalWidth: seg.width,
        maxSizePt: seg.sizePt,
      });
    }
    cursorX += seg.width;
  }

  for (const group of groups) {
    const drawGroup = () => {
      let gx = group.startX;
      for (const seg of group.segments) {
        setStyledFont(pdf, registry, seg.style);
        pdf.setFontSize(seg.sizePt);
        pdf.setTextColor(0, 0, 0);
        pdf.text(seg.text, gx, baselineY, { baseline: 'alphabetic' });
        gx += seg.width;
      }
    };

    if (group.url) {
      const linkText = group.segments.map((s) => s.text).join('');
      tagger.withMarkedContent('Link', parentNode, drawGroup, linkText);
      // Tight hitbox strictly around the actual glyph cap-height to descender
      const linkFontMm = group.maxSizePt * PT_TO_MM;
      const linkTop = baselineY - linkFontMm * 0.72;
      const linkHeight = linkFontMm * 0.92;
      pdf.link(group.startX, linkTop, group.totalWidth, linkHeight, { url: group.url });
    } else {
      tagger.withMarkedContent(role, parentNode, drawGroup);
    }
  }
}

/**
 * Generates a genuine, native text-based, tagged A4 PDF with embedded Computer Modern Serif
 * fonts (distinct PostScript names and descriptor flags), document metadata & language,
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

  const { personalInfo, skills } = data;
  const hiddenSections = data.hiddenSections ?? [];
  const showSection = (key: string) => !hiddenSections.includes(key as never);

  const education = showSection('education') ? data.education.filter((i) => !i.hidden) : [];
  const experience = showSection('experience') ? data.experience.filter((i) => !i.hidden) : [];
  const projects = showSection('projects') ? data.projects.filter((i) => !i.hidden) : [];
  const hackathons = showSection('hackathons') ? data.hackathons.filter((i) => !i.hidden) : [];
  const certifications = showSection('certifications') ? data.certifications.filter((i) => !i.hidden) : [];
  const showSkills = showSection('skills');

  const fullName = (personalInfo.fullName || 'Resume').trim();

  // Set standard PDF Document Information metadata
  pdf.setProperties({
    title: `${fullName} - Resume`,
    subject: 'Resume / Curriculum Vitae',
    author: fullName,
    keywords: 'resume, cv, ats',
    creator: 'Resume Builder',
  });

  // Register distinct PostScript font names & accurate FontDescriptor flags
  const fontRegistry = registerFonts(pdf, fontData);
  const tagger = new TaggedPdfWriter(pdf, 'en');

  pdf.setTextColor(0, 0, 0);
  pdf.setDrawColor(0, 0, 0);

  // Typography metrics matching ResumeDocument.tsx
  const bodySizePt = options.fontSizePt ?? (isCompactMode ? 9.0 : 9.5);
  const lineHeightFactor = bodySizePt <= 9 ? 1.22 : 1.28;
  const bodyLineMm = bodySizePt * PT_TO_MM * lineHeightFactor;

  const secondarySizePt = Math.max(7.5, bodySizePt - 0.5);
  const sectionSizePt = bodySizePt + 1.5;
  const nameSizePt = Math.max(18, Math.min(26, 22 + (bodySizePt - 9.5) * 1.2));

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
    const headingBlockMm = headingTextMm + 0.55 + 0.2 + 1.1;
    ensureSpace(headingBlockMm + minFollowingMm);

    const upper = title.toUpperCase();
    tagger.withMarkedContent('H2', tagger.documentNode, () => {
      setStyledFont(pdf, fontRegistry, 'bold');
      pdf.setFontSize(sectionSizePt);
      pdf.setTextColor(0, 0, 0);
      pdf.text(upper, MARGIN_LEFT_MM, y + headingTextMm * 0.78, {
        baseline: 'alphabetic',
        charSpace: 0.12,
      });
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

    const listNode = tagger.createContainer('L', tagger.documentNode);

    const bulletChar = '•';
    const bulletSizePt = bodySizePt * 0.78;
    setStyledFont(pdf, fontRegistry, 'normal');
    pdf.setFontSize(bulletSizePt);
    const bulletWidth = pdf.getTextWidth(bulletChar);
    const textX = MARGIN_LEFT_MM + bulletWidth + bulletTextGapMm;
    const textMaxWidth = CONTENT_WIDTH_MM - (bulletWidth + bulletTextGapMm);

    y += bulletTopGapMm;

    cleaned.forEach((text, idx) => {
      const wrapped = wrapRichRuns(
        pdf,
        fontRegistry,
        [{ text, style: 'normal', sizePt: bodySizePt }],
        bodySizePt,
        textMaxWidth
      );
      if (wrapped.length === 0) return;

      ensureSpace(bodyLineMm * Math.min(2, wrapped.length));
      const liNode = tagger.createContainer('LI', listNode);

      wrapped.forEach((line, lineIdx) => {
        if (lineIdx > 0) {
          ensureSpace(bodyLineMm);
        }
        if (lineIdx === 0) {
          const fontHeightMm = bodySizePt * PT_TO_MM;
          const baselineY = y + (bodyLineMm - fontHeightMm) / 2 + fontHeightMm * 0.74;
          tagger.withMarkedContent('Lbl', liNode, () => {
            setStyledFont(pdf, fontRegistry, 'normal');
            pdf.setFontSize(bulletSizePt);
            pdf.setTextColor(0, 0, 0);
            pdf.text(bulletChar, MARGIN_LEFT_MM, baselineY, { baseline: 'alphabetic' });
          });
        }
        drawRichLine(pdf, fontRegistry, tagger, liNode, 'LBody', line, textX, y, bodySizePt, bodyLineMm);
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

    const rightSegs: WrappedSegment[] = rightRuns
      .filter((r) => Boolean(r.text))
      .map((r) => {
        const s = r.sizePt ?? rightSizePt;
        setStyledFont(pdf, fontRegistry, r.style);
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

    const minGapMm = rightWidth > 0 ? 2.5 : 0;
    const leftMaxWidth = Math.max(30, CONTENT_WIDTH_MM - rightWidth - minGapMm);
    const leftLines = wrapRichRuns(pdf, fontRegistry, leftRuns, rowSizePt, leftMaxWidth);

    const totalLines = Math.max(1, leftLines.length);
    ensureSpace(totalLines * rowLineMm);

    const rowNode = tagger.createContainer('P', tagger.documentNode);

    leftLines.forEach((line, idx) => {
      drawRichLine(pdf, fontRegistry, tagger, rowNode, 'Span', line, MARGIN_LEFT_MM, y, rowSizePt, rowLineMm);
      if (idx === 0 && rightSegs.length > 0) {
        const rightX = MARGIN_LEFT_MM + CONTENT_WIDTH_MM - rightWidth;
        drawRichLine(pdf, fontRegistry, tagger, rowNode, 'Span', rightSegs, rightX, y, rightSizePt, rowLineMm);
      }
      y += rowLineMm;
    });

    if (leftLines.length === 0 && rightSegs.length > 0) {
      const rightX = MARGIN_LEFT_MM + CONTENT_WIDTH_MM - rightWidth;
      drawRichLine(pdf, fontRegistry, tagger, rowNode, 'Span', rightSegs, rightX, y, rightSizePt, rowLineMm);
      y += rowLineMm;
    }
  };

  // ==================== 1. HEADER (NAME + CONTACT INFO) ====================
  const nameText = (personalInfo.fullName || 'YOUR NAME').toUpperCase();
  const nameHeightMm = nameSizePt * PT_TO_MM;
  tagger.withMarkedContent('H1', tagger.documentNode, () => {
    setStyledFont(pdf, fontRegistry, 'bold');
    pdf.setFontSize(nameSizePt);
    pdf.text(nameText, PAGE_WIDTH_MM / 2, y + nameHeightMm * 0.78, {
      align: 'center',
      baseline: 'alphabetic',
    });
  });
  y += nameHeightMm * 0.92 + 2.2;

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
      text: formatDisplayUrl(personalInfo.linkedin),
      url: normalizeUrl(personalInfo.linkedin),
    });
  }
  if (personalInfo.github) {
    contactItems.push({
      text: formatDisplayUrl(personalInfo.github),
      url: normalizeUrl(personalInfo.github),
    });
  }
  if (personalInfo.portfolio) {
    contactItems.push({
      text: formatDisplayUrl(personalInfo.portfolio),
      url: normalizeUrl(personalInfo.portfolio),
    });
  }

  if (contactItems.length > 0) {
    const contactSizePt = bodySizePt;
    const contactLineMm = contactSizePt * PT_TO_MM * 1.25;
    const sepText = ' | ';

    setStyledFont(pdf, fontRegistry, 'normal');
    pdf.setFontSize(contactSizePt);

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

    const contactNode = tagger.createContainer('P', tagger.documentNode);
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
      drawRichLine(pdf, fontRegistry, tagger, contactNode, 'Span', segs, startX, y, contactSizePt, contactLineMm);
      y += contactLineMm;
    }
  }

  y += 2.2;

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

  if (showSkills && skillEntries.length > 0) {
    drawSectionHeading('Technical Skills', bodyLineMm);

    for (let i = 0; i < skillEntries.length; i += 2) {
      const leftItem = skillEntries[i];
      const rightItem = skillEntries[i + 1];

      const leftLines = wrapRichRuns(
        pdf,
        fontRegistry,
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
            fontRegistry,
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

      const leftNode = tagger.createContainer('P', tagger.documentNode);
      leftLines.forEach((line, lIdx) => {
        drawRichLine(pdf, fontRegistry, tagger, leftNode, 'Span', line, MARGIN_LEFT_MM, y + lIdx * bodyLineMm, bodySizePt, bodyLineMm);
      });

      if (rightLines.length > 0) {
        const rightNode = tagger.createContainer('P', tagger.documentNode);
        const rightColX = MARGIN_LEFT_MM + skillsColWidthMm + skillsColGapMm;
        rightLines.forEach((line, lIdx) => {
          drawRichLine(pdf, fontRegistry, tagger, rightNode, 'Span', line, rightColX, y + lIdx * bodyLineMm, bodySizePt, bodyLineMm);
        });
      }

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
