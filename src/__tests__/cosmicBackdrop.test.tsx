import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import {
  COSMIC_MOTION_STORAGE_KEY,
  CosmicBackdrop,
  CosmicBackdropMode,
  getInitialMotionLevel,
  getNextMotionLevel,
  resolveCosmicBackdropMode,
} from '../components/CosmicBackdrop';

function createMockCanvasContext() {
  const gradientStub = { addColorStop: vi.fn() };
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    setLineDash: vi.fn(),
    createRadialGradient: vi.fn(() => gradientStub),
    createLinearGradient: vi.fn(() => gradientStub),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  };
}

function clickHubBlock(title: string) {
  const heading = screen.getByRole('heading', { name: title });
  const card = heading.closest('article');
  expect(card).not.toBeNull();
  fireEvent.click(within(card!).getByRole('button', { name: /^Open$/i }));
}

describe('CosmicBackdrop 10-mode 4K engine & screen mapping', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalMatchMedia = window.matchMedia;
  const originalDpr = window.devicePixelRatio;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    Object.defineProperty(window, 'matchMedia', {
      value: originalMatchMedia,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(window, 'devicePixelRatio', {
      value: originalDpr,
      writable: true,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('maps every screen, edit profile modal, and all 8 CareerSort blocks to the exact required cosmic mode', () => {
    expect(resolveCosmicBackdropMode('landing', 'dashboard', false)).toBe('particles');
    expect(resolveCosmicBackdropMode('intake', 'dashboard', false)).toBe('solar-system');
    expect(resolveCosmicBackdropMode('hub', 'dashboard', true)).toBe('solar-system');
    expect(resolveCosmicBackdropMode('hub', 'clarity', true)).toBe('solar-system');

    expect(resolveCosmicBackdropMode('hub', 'dashboard', false)).toBe('particles');
    expect(resolveCosmicBackdropMode('hub', 'clarity', false)).toBe('constellation');
    expect(resolveCosmicBackdropMode('hub', 'roadmap', false)).toBe('orbital-paths');
    expect(resolveCosmicBackdropMode('hub', 'studio', false)).toBe('neural-mesh');
    expect(resolveCosmicBackdropMode('hub', 'showcase', false)).toBe('warp-sparks');
    expect(resolveCosmicBackdropMode('hub', 'radar', false)).toBe('meteor-shower');
    expect(resolveCosmicBackdropMode('hub', 'identity', false)).toBe('aurora-nebula');
    expect(resolveCosmicBackdropMode('hub', 'jobs', false)).toBe('pulsar-waves');
    expect(resolveCosmicBackdropMode('hub', 'agent', false)).toBe('black-hole');
  });

  it('scales canvas backing store by devicePixelRatio (up to 4K clarity) and cleans up RAF and listeners on unmount', () => {
    const mockCtx = createMockCanvasContext();
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    Object.defineProperty(window, 'devicePixelRatio', {
      value: 2,
      writable: true,
      configurable: true,
    });

    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const removeWinSpy = vi.spyOn(window, 'removeEventListener');
    const removeDocSpy = vi.spyOn(document, 'removeEventListener');

    const modes: CosmicBackdropMode[] = [
      'particles',
      'solar-system',
      'constellation',
      'orbital-paths',
      'neural-mesh',
      'warp-sparks',
      'meteor-shower',
      'aurora-nebula',
      'pulsar-waves',
      'black-hole',
    ];

    const { container, rerender, unmount } = render(
      <CosmicBackdrop mode="particles" motionLevel="full" interactive />,
    );
    const canvas = container.querySelector('canvas')!;
    expect(canvas.width).toBe(Math.floor(window.innerWidth * 2));
    expect(canvas.height).toBe(Math.floor(window.innerHeight * 2));
    expect(mockCtx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);

    for (const mode of modes) {
      rerender(<CosmicBackdrop mode={mode} motionLevel="full" interactive />);
      expect(container.querySelector('canvas')).toHaveAttribute('data-cosmic-mode', mode);
    }

    // Motion 'off' draws static calibrated frame without scheduling RAF loop
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    rafSpy.mockClear();
    rerender(<CosmicBackdrop mode="black-hole" motionLevel="off" interactive />);
    expect(rafSpy).not.toHaveBeenCalled();

    unmount();
    expect(cancelSpy).toHaveBeenCalled();
    expect(removeWinSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(removeDocSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
  });

  it('honors prefers-reduced-motion when no explicit override is saved and cycles Full -> Subtle -> Off', () => {
    Object.defineProperty(window, 'matchMedia', {
      value: vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
      writable: true,
      configurable: true,
    });

    expect(getInitialMotionLevel()).toBe('off');

    localStorage.setItem(COSMIC_MOTION_STORAGE_KEY, 'subtle');
    expect(getInitialMotionLevel()).toBe('subtle');

    expect(getNextMotionLevel('full')).toBe('subtle');
    expect(getNextMotionLevel('subtle')).toBe('off');
    expect(getNextMotionLevel('off')).toBe('full');
  });

  it('automatically updates CosmicBackdrop mode across Landing, Intake, Edit Modal, all 8 Hub blocks, and Motion header toggle', async () => {
    const { container } = render(<App />);

    const getCanvas = () => container.querySelector('canvas')!;
    expect(getCanvas()).toHaveAttribute('data-cosmic-mode', 'particles');

    // Step into Student Profile Setup -> solar-system
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(getCanvas()).toHaveAttribute('data-cosmic-mode', 'solar-system');

    // Save into 8-Block Hub -> particles
    fireEvent.click(screen.getByRole('button', { name: /Save & Enter CareerSort Hub/i }));
    expect(getCanvas()).toHaveAttribute('data-cosmic-mode', 'particles');

    // Header Motion: Full -> Subtle -> Off -> Full
    fireEvent.click(screen.getByRole('button', { name: /Motion: Full/i }));
    expect(getCanvas()).toHaveAttribute('data-motion-level', 'subtle');
    fireEvent.click(screen.getByRole('button', { name: /Motion: Subtle/i }));
    expect(getCanvas()).toHaveAttribute('data-motion-level', 'off');
    fireEvent.click(screen.getByRole('button', { name: /Motion: Off/i }));
    expect(getCanvas()).toHaveAttribute('data-motion-level', 'full');

    // Open Edit Profile Modal -> solar-system, then close
    fireEvent.click(screen.getByRole('button', { name: /Edit Profile/i }));
    expect(getCanvas()).toHaveAttribute('data-cosmic-mode', 'solar-system');
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(getCanvas()).toHaveAttribute('data-cosmic-mode', 'particles');

    // Walk all 8 blocks and verify their exact mapped backdrop mode
    const blockExpectations: Array<[string, CosmicBackdropMode]> = [
      ['Discover your career', 'constellation'],
      ['Build your career roadmap', 'orbital-paths'],
      ['Learn and upskill', 'neural-mesh'],
      ['Build and showcase', 'warp-sparks'],
      ['Discover opportunities', 'meteor-shower'],
      ['Build your professional identity', 'aurora-nebula'],
      ['Get internships and jobs', 'pulsar-waves'],
      ['Your personal AI career agent', 'black-hole'],
    ];

    for (const [blockTitle, expectedMode] of blockExpectations) {
      clickHubBlock(blockTitle);
      expect(getCanvas()).toHaveAttribute('data-cosmic-mode', expectedMode);
      const backBtn = await screen.findByRole('button', { name: /Back to 8 Blocks/i });
      fireEvent.click(backBtn);
      expect(getCanvas()).toHaveAttribute('data-cosmic-mode', 'particles');
    }
  });
});
