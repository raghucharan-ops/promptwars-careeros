/**
 * Client-side Offline Paper Roadmap & Checklist PDF generator powered by jsPDF.
 * Produces an A4 ready-to-print sheet with student summary, date blanks,
 * ordered roadmap milestones, drawn square checkboxes, and a lined reflection box.
 *
 * @module engine/paperRoadmapPdf
 */
import {
  CareerPathOption,
  StudentProfile,
} from '../types/careeros';

/** Minimal jsPDF-compatible interface used to render and save the paper roadmap PDF. */
export interface PaperPdfWriter {
  setFont(fontName: string, fontStyle?: string): unknown;
  setFontSize(size: number): unknown;
  setTextColor(r: number, g?: number, b?: number): unknown;
  setDrawColor(r: number, g?: number, b?: number): unknown;
  setFillColor(r: number, g?: number, b?: number): unknown;
  setLineWidth(width: number): unknown;
  text(text: string | string[], x: number, y: number, options?: Record<string, unknown>): unknown;
  rect(x: number, y: number, w: number, h: number, style?: string): unknown;
  line(x1: number, y1: number, x2: number, y2: number): unknown;
  addPage(): unknown;
  splitTextToSize(text: string, maxWidth: number): unknown;
  getNumberOfPages(): number;
  setPage(pageNumber: number): unknown;
  save(filename: string): unknown;
}

/** Input payload describing the student's active roadmap and progress for PDF export. */
export interface PaperRoadmapPdfInput {
  profile: StudentProfile;
  activePath: CareerPathOption;
  candidatePaths?: CareerPathOption[];
  readinessTotal: number;
  completedChecklistIds: string[];
  completedDeliverableKeys: string[];
  shippedProjectIds: string[];
}

const PAGE_WIDTH = 210;
const MARGIN_X = 14;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 182mm
const TOP_START_Y = 16;
const MAX_CONTENT_Y = 274;

/** Normalizes Unicode symbols so standard PDF Helvetica renders cleanly across all viewers. */
export function sanitizePdfText(raw: string): string {
  return raw
    .replace(/[•·]/g, '-')
    .replace(/[—–]/g, '-')
    .replace(/→/g, '->')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/✓/g, '[x]')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSafeFilename(profile: StudentProfile, pathTitle: string): string {
  const slug = `${profile.name}-${pathTitle}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return `CareerSort-Paper-Roadmap-${slug || 'student'}.pdf`;
}

/**
 * Draws the structured Offline Paper Roadmap & Checklist into a `PaperPdfWriter` instance.
 * Exported separately so unit tests can inspect exact checkboxes, sections, and layout calls.
 */
export function buildPaperRoadmapPdf(
  doc: PaperPdfWriter,
  input: PaperRoadmapPdfInput,
): string {
  const {
    profile,
    activePath,
    candidatePaths = [],
    readinessTotal,
    completedChecklistIds,
    completedDeliverableKeys,
    shippedProjectIds,
  } = input;

  let y = TOP_START_Y;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > MAX_CONTENT_Y) {
      doc.addPage();
      y = TOP_START_Y;
    }
  };

  const drawWrappedLines = (
    text: string,
    x: number,
    maxWidth: number,
    lineHeightMm = 4.6,
  ) => {
    const lines = doc.splitTextToSize(sanitizePdfText(text), maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeightMm + 1);
      doc.text(line, x, y);
      y += lineHeightMm;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(12);
    y += 2;
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.setLineWidth(0.3);
    doc.rect(MARGIN_X, y, CONTENT_WIDTH, 7.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(title), MARGIN_X + 3, y + 5.2);
    y += 11;
  };

  const drawCheckboxRow = (label: string, checkedOnline = false) => {
    const textMaxWidth = CONTENT_WIDTH - 8;
    const textLines = doc.splitTextToSize(
      sanitizePdfText(checkedOnline ? `${label} (Done online)` : label),
      textMaxWidth,
    ) as string[];
    const rowHeight = Math.max(5.5, textLines.length * 4.4 + 1.8);
    ensureSpace(rowHeight + 1);

    // Crisp hand-tickable square checkbox on the left
    doc.setDrawColor(51, 65, 85);
    doc.setLineWidth(0.35);
    doc.rect(MARGIN_X + 0.5, y - 3.2, 3.6, 3.6, 'S');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    for (const line of textLines) {
      doc.text(line, MARGIN_X + 7, y);
      y += 4.4;
    }
    y += 1.4;
  };

  // ================= 1. HEADER & PROFILE SUMMARY =================
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.rect(MARGIN_X, y, CONTENT_WIDTH, 34, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('CareerSort - Offline Paper Roadmap & Checklist', MARGIN_X + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    sanitizePdfText(
      `Student: ${profile.name} | Stage: ${profile.stage} | Branch: ${profile.branch}`,
    ),
    MARGIN_X + 4,
    y + 13.5,
  );
  doc.text(
    sanitizePdfText(
      `Target Path: ${activePath.title} (${activePath.fitScore}% Fit) | Weekly Budget: ${profile.weeklyHours} hrs/wk (${profile.riskPreference})`,
    ),
    MARGIN_X + 4,
    y + 19,
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 118, 110);
  doc.text(`Current Readiness Score: ${readinessTotal}%`, MARGIN_X + 4, y + 24.5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(
    'Date Printed: ____/____/2026      Target Completion Date: ____/____/2026',
    MARGIN_X + 4,
    y + 30.2,
  );

  y += 39;

  if (candidatePaths.length > 1) {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('Matched Path Options:', MARGIN_X, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const summaryLine = candidatePaths
      .map((p, idx) => `#${idx + 1} ${p.title} (${p.fitScore}%)`)
      .join('   |   ');
    drawWrappedLines(summaryLine, MARGIN_X, CONTENT_WIDTH, 4.2);
    y += 1.5;
  }

  // ================= 2. ROADMAP STAGES & MILESTONES =================
  drawSectionHeading(`Roadmap Stages & Milestones - ${activePath.title}`);

  for (const phase of activePath.roadmapPhases) {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(
      sanitizePdfText(`Phase ${phase.phaseNumber}: ${phase.title} (${phase.durationLabel})`),
      MARGIN_X,
      y,
    );
    y += 4.6;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    drawWrappedLines(`Goal: ${phase.focus}`, MARGIN_X, CONTENT_WIDTH, 4.2);
    y += 1;

    phase.deliverables.forEach((deliv, dIdx) => {
      const key = `${activePath.id}::${phase.phaseNumber}::${dIdx}`;
      drawCheckboxRow(deliv, completedDeliverableKeys.includes(key));
    });
    y += 1.5;
  }

  // ================= 3. HAND-TICKABLE WEEKLY ACTION CHECKLIST =================
  drawSectionHeading('Weekly Skill Tasks & Action Checklist (Tick By Hand)');

  for (const item of activePath.checklist) {
    const done = completedChecklistIds.includes(item.id);
    drawCheckboxRow(
      `[${item.weekLabel} | ${item.estimatedHours}h | ${item.skillTag}] ${item.title}`,
      done,
    );
  }

  // ================= 4. PROOF-OF-WORK MINI-PROJECTS =================
  drawSectionHeading('Proof-of-Work Mini-Projects & Build Steps');

  for (const proj of activePath.miniProjects) {
    ensureSpace(16);
    const shipped = shippedProjectIds.includes(proj.id);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42);
    doc.text(
      sanitizePdfText(
        `${proj.title} (${proj.difficulty}, ~${proj.estimatedHours}h)${shipped ? ' [Shipped Online]' : ''}`,
      ),
      MARGIN_X,
      y,
    );
    y += 4.4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    drawWrappedLines(`Stack: ${proj.techStack.join(', ')}`, MARGIN_X, CONTENT_WIDTH, 4.2);
    y += 0.8;

    for (const step of proj.buildSteps) {
      drawCheckboxRow(step);
    }
    y += 1.5;
  }

  // ================= 5. OFFLINE NOTES & REFLECTION BOX =================
  const reflectionHeight = 62;
  ensureSpace(reflectionHeight + 4);
  y += 2;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.4);
  doc.rect(MARGIN_X, y, CONTENT_WIDTH, reflectionHeight, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Offline Notes, Blockers & Weekly Check-In Reflection', MARGIN_X + 4, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Weekly Check-In Confidence:  W1: ___/10   W2: ___/10   W3: ___/10   W4: ___/10',
    MARGIN_X + 4,
    y + 12,
  );

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  for (let lineIdx = 0; lineIdx < 6; lineIdx++) {
    const lineY = y + 20 + lineIdx * 7;
    doc.line(MARGIN_X + 4, lineY, MARGIN_X + CONTENT_WIDTH - 4, lineY);
  }

  // Stamp subtle footer on every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      sanitizePdfText(
        `CareerSort Offline Paper Roadmap - ${activePath.title} - Page ${p} of ${totalPages}`,
      ),
      MARGIN_X,
      289,
    );
  }

  return buildSafeFilename(profile, activePath.title);
}

/**
 * Generates and downloads an offline printable A4 PDF containing the student's
 * active career roadmap, hand-tickable checklist boxes, and reflection sheet.
 */
export async function downloadPaperRoadmapPdf(
  input: PaperRoadmapPdfInput,
): Promise<string> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });
  const filename = buildPaperRoadmapPdf(doc, input);
  doc.save(filename);
  return filename;
}
