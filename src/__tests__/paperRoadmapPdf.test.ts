import { jsPDF } from 'jspdf';
import { describe, expect, it, vi } from 'vitest';
import { FIRST_YEAR_CSE_PRESET } from '../data/careerCatalog';
import { generateLocalCareerPaths } from '../engine/localReasoning';
import {
  buildPaperRoadmapPdf,
  downloadPaperRoadmapPdf,
  PaperPdfWriter,
  sanitizePdfText,
} from '../engine/paperRoadmapPdf';

describe('paperRoadmapPdf offline sheet generator', () => {
  it('sanitizes Unicode punctuation cleanly for standard PDF fonts', () => {
    expect(sanitizePdfText('Phase 1 → Phase 2 • 6–8 weeks — “Ready” ✓')).toBe(
      'Phase 1 -> Phase 2 - 6-8 weeks - "Ready" [x]',
    );
  });

  it('draws header, date blanks, roadmap milestones, hand-tickable rect checkboxes, and reflection lines', () => {
    const textCalls: string[] = [];
    const checkboxRectCalls: Array<[number, number, number, number, string | undefined]> = [];
    const lineCalls: Array<[number, number, number, number]> = [];

    const mockWriter: PaperPdfWriter = {
      setFont: vi.fn(),
      setFontSize: vi.fn(),
      setTextColor: vi.fn(),
      setDrawColor: vi.fn(),
      setFillColor: vi.fn(),
      setLineWidth: vi.fn(),
      text: vi.fn((content: string | string[]) => {
        if (Array.isArray(content)) {
          textCalls.push(...content);
        } else {
          textCalls.push(content);
        }
      }),
      rect: vi.fn((x: number, y: number, w: number, h: number, style?: string) => {
        if (Math.abs(w - 3.6) < 0.01 && Math.abs(h - 3.6) < 0.01) {
          checkboxRectCalls.push([x, y, w, h, style]);
        }
      }),
      line: vi.fn((x1: number, y1: number, x2: number, y2: number) => {
        lineCalls.push([x1, y1, x2, y2]);
      }),
      addPage: vi.fn(),
      splitTextToSize: vi.fn((text: string) => [text]),
      getNumberOfPages: vi.fn(() => 2),
      setPage: vi.fn(),
      save: vi.fn(),
    };

    const paths = generateLocalCareerPaths(FIRST_YEAR_CSE_PRESET);
    const activePath = paths[0];
    const filename = buildPaperRoadmapPdf(mockWriter, {
      profile: FIRST_YEAR_CSE_PRESET,
      activePath,
      candidatePaths: paths,
      readinessTotal: 42,
      completedChecklistIds: [activePath.checklist[0].id],
      completedDeliverableKeys: [`${activePath.id}::1::0`],
      shippedProjectIds: [],
    });

    const expectedCheckboxes =
      activePath.roadmapPhases.reduce((sum, p) => sum + p.deliverables.length, 0) +
      activePath.checklist.length +
      activePath.miniProjects.reduce((sum, p) => sum + p.buildSteps.length, 0);

    expect(filename).toMatch(/^CareerSort-Paper-Roadmap-.*\.pdf$/);
    expect(checkboxRectCalls).toHaveLength(expectedCheckboxes);
    expect(lineCalls).toHaveLength(6); // 6 ruled writing lines inside reflection box

    const fullText = textCalls.join('\n');
    expect(fullText).toContain('CareerSort - Offline Paper Roadmap & Checklist');
    expect(fullText).toContain('Date Printed: ____/____/2026');
    expect(fullText).toContain('Target Completion Date: ____/____/2026');
    expect(fullText).toContain('Current Readiness Score: 42%');
    expect(fullText).toContain('Roadmap Stages & Milestones');
    expect(fullText).toContain('Weekly Skill Tasks & Action Checklist');
    expect(fullText).toContain('Proof-of-Work Mini-Projects & Build Steps');
    expect(fullText).toContain('Offline Notes, Blockers & Weekly Check-In Reflection');
  });

  it('generates a real PDF buffer and invokes jsPDF cleanly in jsdom without throwing', async () => {
    const paths = generateLocalCareerPaths(FIRST_YEAR_CSE_PRESET);
    const realDoc = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
    });

    const filename = buildPaperRoadmapPdf(realDoc, {
      profile: FIRST_YEAR_CSE_PRESET,
      activePath: paths[0],
      candidatePaths: paths,
      readinessTotal: 55,
      completedChecklistIds: [],
      completedDeliverableKeys: [],
      shippedProjectIds: [],
    });

    expect(filename).toMatch(/^CareerSort-Paper-Roadmap-.*\.pdf$/);
    expect(realDoc.getNumberOfPages()).toBeGreaterThanOrEqual(1);

    const pdfString = realDoc.output();
    expect(pdfString.startsWith('%PDF-')).toBe(true);
    expect(pdfString.length).toBeGreaterThan(1000);

    // Verify downloadPaperRoadmapPdf executes cleanly with URL/anchor stubbed in jsdom
    const originalCreateObjectUrl = URL.createObjectURL;
    const originalRevokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-pdf');
    URL.revokeObjectURL = vi.fn();

    try {
      const downloadedName = await downloadPaperRoadmapPdf({
        profile: FIRST_YEAR_CSE_PRESET,
        activePath: paths[0],
        candidatePaths: paths,
        readinessTotal: 55,
        completedChecklistIds: [],
        completedDeliverableKeys: [],
        shippedProjectIds: [],
      });
      expect(downloadedName).toBe(filename);
    } finally {
      URL.createObjectURL = originalCreateObjectUrl;
      URL.revokeObjectURL = originalRevokeObjectUrl;
    }
  });
});
