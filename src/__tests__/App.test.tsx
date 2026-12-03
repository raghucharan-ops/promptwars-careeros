import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import * as paperRoadmapPdfModule from '../engine/paperRoadmapPdf';

function clickDashboardModule(title: string) {
  const heading = screen.getByRole('heading', { name: title });
  const card = heading.closest('article');
  expect(card).not.toBeNull();
  fireEvent.click(within(card!).getByRole('button', { name: /^Open$/i }));
}

describe('CareerSort App integration smoke tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the clean zero-progress dashboard on first load', () => {
    render(<App />);

    expect(screen.getByText('CareerSort')).toBeInTheDocument();
    expect(screen.getAllByText('AI Career Sorting & Proof-of-Work System').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('0% Ready')).toBeInTheDocument();
    expect(screen.getByText('Choose Your Career Direction')).toBeInTheDocument();
    expect(screen.getByText('Try Instant Demo Profile')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Try 1st-Year CSE Demo Student/i })).toBeInTheDocument();
  });

  it('switches across all 3 1-click instant demo presets with live matches and readiness', () => {
    render(<App />);

    // 1. Class 10 Student preset
    fireEvent.click(screen.getByRole('button', { name: /Class 10 Student \(Exploring Streams\)/i }));
    expect(screen.getByText(/Rohan Verma/i)).toBeInTheDocument();
    expect(screen.queryByText('0% Ready')).not.toBeInTheDocument();

    // 2. Inter MPC preset
    fireEvent.click(screen.getByRole('button', { name: /Inter MPC \(Engineering & Tech\)/i }));
    expect(screen.getByText(/Ananya Reddy/i)).toBeInTheDocument();

    // 3. B.Tech 1st Year AI & Software Sprint preset
    fireEvent.click(screen.getByRole('button', { name: /B\.Tech 1st Year \(AI & Software Sprint\)/i }));
    expect(screen.getByText(/Aarav Sharma/i)).toBeInTheDocument();
  });

  it('renders Side-by-Side Compare 2 Paths matrix and triggers Save Action Plan PDF print', async () => {
    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', {
      value: printSpy,
      writable: true,
    });

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Inter MPC \(Engineering & Tech\)/i }));
    clickDashboardModule('Clarity & Roadmap');

    expect(await screen.findByText(/Compare 2 Paths Side-by-Side/i)).toBeInTheDocument();
    expect(screen.getByText('Entrance Exams')).toBeInTheDocument();
    expect(screen.getByText('Effort / Difficulty')).toBeInTheDocument();
    expect(screen.getByText('Core Skills Needed')).toBeInTheDocument();
    expect(screen.getByText('Career Outcomes')).toBeInTheDocument();
    expect(screen.getByText('First-Step Actions')).toBeInTheDocument();

    // Switch Path B comparison dropdown and verify header updates cleanly
    const pathBSelect = screen.getByLabelText('Compare Path B') as HTMLSelectElement;
    const options = Array.from(pathBSelect.options);
    expect(options.length).toBeGreaterThanOrEqual(2);
    const thirdOption = options[2] ?? options[1];
    fireEvent.change(pathBSelect, { target: { value: thirdOption.value } });
    expect(pathBSelect.value).toBe(thirdOption.value);

    // Click Save Action Plan (PDF)
    fireEvent.click(screen.getByRole('button', { name: /Save Action Plan \(PDF\)/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // Click Download Paper Roadmap (PDF) backed by jsPDF
    const downloadSpy = vi
      .spyOn(paperRoadmapPdfModule, 'downloadPaperRoadmapPdf')
      .mockResolvedValue('CareerSort-Paper-Roadmap-ananya-reddy.pdf');
    fireEvent.click(screen.getByRole('button', { name: /Download Paper Roadmap \(PDF\)/i }));
    expect(await screen.findByText(/Downloaded offline paper roadmap:/i)).toBeInTheDocument();
    expect(downloadSpy).toHaveBeenCalledTimes(1);
    downloadSpy.mockRestore();
  });

  it('navigates across Clarity & Roadmap, Sprint & Proof Studio, Opportunity Radar, and AI Career Agent without runtime errors', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Try 1st-Year CSE Demo Student/i }));

    // Open Clarity & Roadmap
    clickDashboardModule('Clarity & Roadmap');
    expect(await screen.findByText(/Step 1 • About You/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Take Interest Quiz \(7 Qs\)/i })).toBeInTheDocument();

    // Navigate back to Dashboard
    fireEvent.click(screen.getByRole('button', { name: /Back to Dashboard/i }));
    expect(
      await screen.findByRole('heading', { name: 'Full-Stack Product Engineer' }),
    ).toBeInTheDocument();

    // Open Sprint & Proof Studio
    clickDashboardModule('Sprint & Proof Studio');
    expect(await screen.findByText(/Skills to Learn Next/i)).toBeInTheDocument();

    // Return to Dashboard then open Opportunity Radar
    fireEvent.click(screen.getByRole('button', { name: /Back to Dashboard/i }));
    await screen.findByRole('heading', { name: 'Opportunity Radar' });
    clickDashboardModule('Opportunity Radar');
    const prepButtons = await screen.findAllByRole('button', {
      name: /Prep Application Strategy with AI Agent/i,
    });
    expect(prepButtons.length).toBeGreaterThan(0);

    // Return to Dashboard then open AI Career Agent
    fireEvent.click(screen.getByRole('button', { name: /Back to Dashboard/i }));
    await screen.findByRole('heading', { name: 'AI Career Agent' });
    clickDashboardModule('AI Career Agent');
    expect(await screen.findByText('CareerSort AI Career Agent')).toBeInTheDocument();

    // Trigger Weekly Action Plan quick action inside AI Career Agent
    fireEvent.click(screen.getByRole('button', { name: /Weekly Action Plan/i }));
    expect(await screen.findByText(/12-Hour Weekly Action Plan|10-Hour Weekly Action Plan/i)).toBeInTheDocument();
  });
});
