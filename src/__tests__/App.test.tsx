import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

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
    expect(screen.getByRole('button', { name: /Try 1st-Year CSE Demo Student/i })).toBeInTheDocument();
  });

  it('switches to the 1st-Year CSE demo student preset cleanly', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Try 1st-Year CSE Demo Student/i }));

    expect(screen.getByRole('heading', { name: 'Full-Stack Product Engineer' })).toBeInTheDocument();
    expect(screen.getByText(/Loaded 1st-Year CSE Demo Student/i)).toBeInTheDocument();
    expect(screen.queryByText('0% Ready')).not.toBeInTheDocument();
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
    expect(await screen.findByText(/10-Hour Weekly Action Plan/i)).toBeInTheDocument();
  });
});
