import React, { useEffect, useRef } from 'react';
import { ActiveView, AppFlowStage } from '../types/careeros';

/** Procedural 4K canvas background modes mapped to CareerSort screens and blocks. */
export type CosmicBackdropMode =
  | 'particles'
  | 'solar-system'
  | 'constellation'
  | 'orbital-paths'
  | 'neural-mesh'
  | 'warp-sparks'
  | 'meteor-shower'
  | 'aurora-nebula'
  | 'pulsar-waves'
  | 'black-hole';

/** User-selectable animation intensity for the cosmic backdrop. */
export type CosmicMotionLevel = 'full' | 'subtle' | 'off';

export const COSMIC_MOTION_STORAGE_KEY = 'careersort_motion_mode_v1';

export const MOTION_LEVEL_LABELS: Record<CosmicMotionLevel, string> = {
  full: 'Full',
  subtle: 'Subtle',
  off: 'Off',
};

/**
 * Safely checks whether the user's OS/browser prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Reads the persisted motion level or falls back to OS reduced-motion preference.
 */
export function getInitialMotionLevel(): CosmicMotionLevel {
  try {
    const saved = localStorage.getItem(COSMIC_MOTION_STORAGE_KEY);
    if (saved === 'full' || saved === 'subtle' || saved === 'off') {
      return saved;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return prefersReducedMotion() ? 'off' : 'full';
}

/**
 * Cycles through Full -> Subtle -> Off -> Full motion levels.
 */
export function getNextMotionLevel(current: CosmicMotionLevel): CosmicMotionLevel {
  if (current === 'full') return 'subtle';
  if (current === 'subtle') return 'off';
  return 'full';
}

/**
 * Maps CareerSort's active flow stage, modal state, and ecosystem block to its cosmic theme.
 */
export function resolveCosmicBackdropMode(
  flowStage: AppFlowStage,
  activeView: ActiveView,
  isProfileModalOpen = false,
): CosmicBackdropMode {
  if (flowStage === 'landing') {
    return 'particles';
  }
  if (flowStage === 'intake' || isProfileModalOpen) {
    return 'solar-system';
  }
  switch (activeView) {
    case 'clarity':
      return 'constellation';
    case 'roadmap':
      return 'orbital-paths';
    case 'studio':
      return 'neural-mesh';
    case 'showcase':
      return 'warp-sparks';
    case 'radar':
      return 'meteor-shower';
    case 'identity':
      return 'aurora-nebula';
    case 'jobs':
      return 'pulsar-waves';
    case 'agent':
      return 'black-hole';
    case 'dashboard':
    default:
      return 'particles';
  }
}

export interface CosmicBackdropProps {
  mode: CosmicBackdropMode;
  motionLevel?: CosmicMotionLevel;
  interactive?: boolean;
  theme?: 'dark' | 'light';
}

interface PointerState {
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  active: boolean;
}

interface ParticlePool {
  count: number;
  heroCount: number;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  size: Float32Array;
  phase: Float32Array;
  bucket: Uint8Array;
}

interface PlanetDef {
  orbitRatio: number;
  orbitColor: string;
  speed: number;
  angle: number;
  radius: number;
  color: string;
  highlight: string;
  glow: string;
  hasRings?: boolean;
  moon?: {
    distance: number;
    speed: number;
    angle: number;
    radius: number;
  };
}

interface ConstellationNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  hue: 'cyan' | 'indigo' | 'ice' | 'violet';
}

interface NeuralNode {
  bx: number;
  by: number;
  x: number;
  y: number;
  r: number;
  phase: number;
  pulseBoost: number;
}

interface NeuralSignal {
  edgeIdx: number;
  progress: number;
  speed: number;
  reverse: boolean;
  hue: 'cyan' | 'emerald' | 'sky';
}

interface WarpStar {
  x: number;
  y: number;
  z: number;
  pz: number;
  spark: boolean;
  hue: 'cyan' | 'amber' | 'magenta' | 'ice';
}

interface MeteorItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  delay: number;
  width: number;
  hue: 'cyan' | 'violet' | 'emerald' | 'gold';
}

interface PulsarRing {
  progress: number;
  speed: number;
  hue: 'cyan' | 'blue' | 'violet';
}

interface PingBlip {
  angle: number;
  distRatio: number;
  size: number;
  hue: 'cyan' | 'blue' | 'emerald';
}

interface AccretionParticle {
  radiusRatio: number;
  angle: number;
  speed: number;
  size: number;
  alpha: number;
  hue: 'amber' | 'gold' | 'cyan' | 'violet';
}

interface StaticStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  hue: 'ice' | 'cyan' | 'violet' | 'gold';
}

interface SceneData {
  stars: StaticStar[];
  particles?: ParticlePool;
  planets?: PlanetDef[];
  constellationNodes?: ConstellationNode[];
  neuralNodes?: NeuralNode[];
  neuralEdges?: Array<[number, number]>;
  neuralSignals?: NeuralSignal[];
  warpStars?: WarpStar[];
  meteors?: MeteorItem[];
  pulsarRings?: PulsarRing[];
  pingBlips?: PingBlip[];
  accretion?: AccretionParticle[];
}

function createStaticStars(count: number, width: number, height: number): StaticStar[] {
  const hues: StaticStar['hue'][] = ['ice', 'cyan', 'violet', 'gold'];
  return Array.from({ length: count }, (_, idx) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.8 + Math.random() * 1.8,
    alpha: 0.32 + Math.random() * 0.62,
    phase: Math.random() * Math.PI * 2,
    hue: hues[idx % hues.length],
  }));
}

function createSceneData(
  mode: CosmicBackdropMode,
  width: number,
  height: number,
  isSubtle: boolean,
): SceneData {
  const densityScale = isSubtle ? 0.6 : 1;
  const starCount = Math.round(180 * densityScale);
  const stars = createStaticStars(starCount, width, height);

  if (mode === 'particles') {
    const count = isSubtle ? 900 : 1850;
    const heroCount = isSubtle ? 85 : 170;
    const x = new Float32Array(count);
    const y = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const bucket = new Uint8Array(count);

    for (let i = 0; i < count; i++) {
      x[i] = Math.random() * width;
      y[i] = Math.random() * height;
      vx[i] = (Math.random() - 0.5) * 0.42;
      vy[i] = (Math.random() - 0.5) * 0.42;
      size[i] = i < heroCount ? 2.2 + Math.random() * 2.1 : 1.15 + Math.random() * 1.65;
      phase[i] = Math.random() * Math.PI * 2;
      bucket[i] = i % 4;
    }

    return {
      stars: [],
      particles: { count, heroCount, x, y, vx, vy, size, phase, bucket },
    };
  }

  if (mode === 'solar-system') {
    const planets: PlanetDef[] = [
      {
        orbitRatio: 0.14,
        orbitColor: 'rgba(251, 191, 36, 0.28)',
        speed: 0.0115,
        angle: 0.5,
        radius: 6.5,
        color: '#fbbf24',
        highlight: '#fef08a',
        glow: 'rgba(251, 191, 36, 0.52)',
      },
      {
        orbitRatio: 0.22,
        orbitColor: 'rgba(34, 211, 238, 0.30)',
        speed: 0.0082,
        angle: 2.3,
        radius: 9.5,
        color: '#22d3ee',
        highlight: '#bae6fd',
        glow: 'rgba(34, 211, 238, 0.55)',
        moon: { distance: 18, speed: 0.032, angle: 0.8, radius: 2.6 },
      },
      {
        orbitRatio: 0.31,
        orbitColor: 'rgba(52, 211, 153, 0.28)',
        speed: 0.0058,
        angle: 4.2,
        radius: 11,
        color: '#34d399',
        highlight: '#a7f3d0',
        glow: 'rgba(52, 211, 153, 0.50)',
        moon: { distance: 21, speed: 0.025, angle: 2.4, radius: 3 },
      },
      {
        orbitRatio: 0.41,
        orbitColor: 'rgba(167, 139, 250, 0.30)',
        speed: 0.004,
        angle: 1.1,
        radius: 15.5,
        color: '#a78bfa',
        highlight: '#e9d5ff',
        glow: 'rgba(167, 139, 250, 0.48)',
        hasRings: true,
      },
      {
        orbitRatio: 0.51,
        orbitColor: 'rgba(59, 130, 246, 0.28)',
        speed: 0.0027,
        angle: 3.7,
        radius: 12,
        color: '#60a5fa',
        highlight: '#dbeafe',
        glow: 'rgba(59, 130, 246, 0.48)',
        moon: { distance: 23, speed: 0.022, angle: 1.4, radius: 2.8 },
      },
      {
        orbitRatio: 0.61,
        orbitColor: 'rgba(232, 121, 249, 0.25)',
        speed: 0.0019,
        angle: 5.4,
        radius: 9,
        color: '#e879f9',
        highlight: '#fae8ff',
        glow: 'rgba(232, 121, 249, 0.45)',
      },
    ];
    return { stars, planets };
  }

  if (mode === 'constellation') {
    const count = isSubtle ? 48 : 88;
    const hues: ConstellationNode['hue'][] = ['cyan', 'indigo', 'ice', 'violet'];
    const constellationNodes: ConstellationNode[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      r: 2.3 + Math.random() * 2.8,
      phase: Math.random() * Math.PI * 2,
      hue: hues[i % hues.length],
    }));
    return { stars: createStaticStars(120, width, height), constellationNodes };
  }

  if (mode === 'neural-mesh') {
    const cols = isSubtle ? 7 : 9;
    const rows = isSubtle ? 5 : 6;
    const neuralNodes: NeuralNode[] = [];
    const cellW = width / Math.max(1, cols - 1);
    const cellH = height / Math.max(1, rows - 1);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = c * cellW + (Math.random() - 0.5) * cellW * 0.46;
        const by = r * cellH + (Math.random() - 0.5) * cellH * 0.46;
        neuralNodes.push({
          bx,
          by,
          x: bx,
          y: by,
          r: 3.4 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
          pulseBoost: 0,
        });
      }
    }

    const maxEdgeDistSq = Math.pow(Math.max(cellW, cellH) * 1.4, 2);
    const neuralEdges: Array<[number, number]> = [];
    for (let i = 0; i < neuralNodes.length; i++) {
      let degree = 0;
      for (let j = i + 1; j < neuralNodes.length && degree < 4; j++) {
        const dx = neuralNodes[i].bx - neuralNodes[j].bx;
        const dy = neuralNodes[i].by - neuralNodes[j].by;
        if (dx * dx + dy * dy <= maxEdgeDistSq) {
          neuralEdges.push([i, j]);
          degree++;
        }
      }
    }

    const sigCount = Math.min(neuralEdges.length, isSubtle ? 18 : 34);
    const sigHues: NeuralSignal['hue'][] = ['cyan', 'emerald', 'sky'];
    const neuralSignals: NeuralSignal[] = Array.from({ length: sigCount }, (_, i) => ({
      edgeIdx: neuralEdges.length > 0 ? Math.floor(Math.random() * neuralEdges.length) : 0,
      progress: Math.random(),
      speed: 0.011 + Math.random() * 0.014,
      reverse: i % 2 === 1,
      hue: sigHues[i % sigHues.length],
    }));

    return {
      stars: createStaticStars(95, width, height),
      neuralNodes,
      neuralEdges,
      neuralSignals,
    };
  }

  if (mode === 'warp-sparks') {
    const count = isSubtle ? 190 : 380;
    const hues: WarpStar['hue'][] = ['cyan', 'amber', 'magenta', 'ice'];
    const warpStars: WarpStar[] = Array.from({ length: count }, (_, i) => {
      const z = 70 + Math.random() * 900;
      return {
        x: (Math.random() - 0.5) * width * 1.65,
        y: (Math.random() - 0.5) * height * 1.65,
        z,
        pz: z,
        spark: i % 5 === 0,
        hue: hues[i % hues.length],
      };
    });
    return { stars: [], warpStars };
  }

  if (mode === 'meteor-shower') {
    const count = isSubtle ? 9 : 18;
    const hues: MeteorItem['hue'][] = ['cyan', 'violet', 'emerald', 'gold'];
    const meteors: MeteorItem[] = Array.from({ length: count }, (_, i) => {
      const speed = 8.2 + Math.random() * 6.5;
      const angle = (140 + (Math.random() - 0.5) * 14) * (Math.PI / 180);
      return {
        x: width * (0.15 + Math.random() * 1.05),
        y: -40 + Math.random() * height * 0.52,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 135 + Math.random() * 135,
        life: 0,
        maxLife: 58 + Math.random() * 44,
        delay: i * 11 + Math.random() * 22,
        width: 2.0 + Math.random() * 1.6,
        hue: hues[i % hues.length],
      };
    });
    return { stars: createStaticStars(isSubtle ? 150 : 270, width, height), meteors };
  }

  if (mode === 'pulsar-waves') {
    const pulsarRings: PulsarRing[] = [
      { progress: 0.0, speed: 0.0042, hue: 'cyan' },
      { progress: 0.2, speed: 0.0042, hue: 'blue' },
      { progress: 0.4, speed: 0.0042, hue: 'cyan' },
      { progress: 0.6, speed: 0.0042, hue: 'violet' },
      { progress: 0.8, speed: 0.0042, hue: 'blue' },
    ];
    const pingBlips: PingBlip[] = Array.from({ length: isSubtle ? 20 : 36 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      distRatio: 0.16 + Math.random() * 0.76,
      size: 2.4 + Math.random() * 2.2,
      hue: i % 3 === 0 ? 'emerald' : i % 2 === 0 ? 'cyan' : 'blue',
    }));
    return { stars: createStaticStars(110, width, height), pulsarRings, pingBlips };
  }

  if (mode === 'black-hole') {
    const count = isSubtle ? 220 : 420;
    const hues: AccretionParticle['hue'][] = ['amber', 'gold', 'cyan', 'violet'];
    const accretion: AccretionParticle[] = Array.from({ length: count }, (_, i) => ({
      radiusRatio: 0.1 + Math.pow(Math.random(), 0.75) * 0.86,
      angle: Math.random() * Math.PI * 2,
      speed: 0.005 + Math.random() * 0.013,
      size: 1.4 + Math.random() * 2.2,
      alpha: 0.45 + Math.random() * 0.55,
      hue: hues[i % hues.length],
    }));
    return { stars: createStaticStars(150, width, height), accretion };
  }

  // orbital-paths or aurora-nebula
  return { stars };
}

function drawStaticStars(
  ctx: CanvasRenderingContext2D,
  stars: StaticStar[],
  t: number,
  twinkleBoost = 1,
) {
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const a = Math.min(0.95, s.alpha * (0.68 + 0.32 * Math.sin(t * 1.5 + s.phase)) * twinkleBoost);
    if (s.hue === 'cyan') {
      ctx.fillStyle = `rgba(34, 211, 238, ${a.toFixed(3)})`;
    } else if (s.hue === 'violet') {
      ctx.fillStyle = `rgba(196, 181, 253, ${a.toFixed(3)})`;
    } else if (s.hue === 'gold') {
      ctx.fillStyle = `rgba(253, 224, 71, ${(a * 0.85).toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(224, 242, 254, ${a.toFixed(3)})`;
    }
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
}

function drawParticlesMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  const pool = scene.particles;
  if (!pool) return;

  // Vivid multi-toned cosmic nebula wash behind particles
  const g1 = ctx.createRadialGradient(
    width * (0.24 + Math.sin(t * 0.28) * 0.04),
    height * 0.22,
    12,
    width * 0.24,
    height * 0.22,
    Math.max(width, height) * 0.58,
  );
  g1.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
  g1.addColorStop(0.45, 'rgba(37, 99, 235, 0.15)');
  g1.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(
    width * (0.76 + Math.cos(t * 0.24) * 0.04),
    height * 0.74,
    12,
    width * 0.76,
    height * 0.74,
    Math.max(width, height) * 0.54,
  );
  g2.addColorStop(0, 'rgba(139, 92, 246, 0.22)');
  g2.addColorStop(0.5, 'rgba(56, 189, 248, 0.11)');
  g2.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  const attractRadius = isSubtle ? 170 : 260;
  const attractRadiusSq = attractRadius * attractRadius;
  const palette = isSubtle
    ? [
        'rgba(34, 211, 238, 0.55)',
        'rgba(186, 230, 253, 0.52)',
        'rgba(96, 165, 250, 0.48)',
        'rgba(167, 139, 250, 0.45)',
      ]
    : [
        'rgba(34, 211, 238, 0.88)',
        'rgba(224, 242, 254, 0.86)',
        'rgba(96, 165, 250, 0.80)',
        'rgba(167, 139, 250, 0.78)',
      ];

  for (let i = 0; i < pool.count; i++) {
    const flowX = Math.sin(pool.y[i] * 0.003 + t * 0.45 + pool.phase[i]) * 0.28;
    const flowY = Math.cos(pool.x[i] * 0.003 - t * 0.38 + pool.phase[i]) * 0.28;
    let nx = pool.x[i] + (pool.vx[i] + flowX) * step;
    let ny = pool.y[i] + (pool.vy[i] + flowY) * step;

    if (interactive && pointer.active && step > 0) {
      const dx = pointer.x - nx;
      const dy = pointer.y - ny;
      const dSq = dx * dx + dy * dy;
      if (dSq > 16 && dSq < attractRadiusSq) {
        const dist = Math.sqrt(dSq);
        const pull = (1 - dist / attractRadius) * 1.15 * step;
        nx += (dx / dist) * pull;
        ny += (dy / dist) * pull;
      }
    }

    if (nx < -8) nx = width + 8;
    else if (nx > width + 8) nx = -8;
    if (ny < -8) ny = height + 8;
    else if (ny > height + 8) ny = -8;

    pool.x[i] = nx;
    pool.y[i] = ny;
  }

  for (let b = 0; b < 4; b++) {
    ctx.fillStyle = palette[b];
    for (let i = pool.heroCount; i < pool.count; i++) {
      if (pool.bucket[i] === b) {
        const s = pool.size[i];
        ctx.fillRect(pool.x[i], pool.y[i], s, s);
      }
    }
  }

  // Luminous hero stars with soft cyan/violet halos
  for (let i = 0; i < pool.heroCount; i++) {
    const px = pool.x[i];
    const py = pool.y[i];
    const r = pool.size[i];
    ctx.beginPath();
    ctx.arc(px, py, r * 3.2, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(167, 139, 250, 0.20)'
        : i % 2 === 0
          ? 'rgba(34, 211, 238, 0.24)'
          : 'rgba(96, 165, 250, 0.20)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = palette[pool.bucket[i]];
    ctx.fill();
  }
}

function drawSolarSystemMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, isSubtle ? 0.75 : 1.05);

  const parallaxX =
    interactive && pointer.active ? ((pointer.x - width * 0.5) / Math.max(1, width)) * 56 : 0;
  const parallaxY =
    interactive && pointer.active ? ((pointer.y - height * 0.5) / Math.max(1, height)) * 38 : 0;

  const cx = width * 0.5 + parallaxX;
  const cy = height * 0.5 + parallaxY;
  const maxOrbit = Math.max(width, height) * 0.56;
  const tiltY = 0.5;
  const tiltAngle = -0.15;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltAngle);

  // Distinct multi-colored orbital rings
  const planets = scene.planets ?? [];
  ctx.lineWidth = 1.4;
  for (let i = 0; i < planets.length; i++) {
    const p = planets[i];
    const rx = maxOrbit * p.orbitRatio;
    const ry = rx * tiltY;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = p.orbitColor;
    ctx.stroke();
  }

  // Large glowing solar corona & sun core
  const coronaRadius = Math.max(115, maxOrbit * 0.34);
  const pulse = 1 + Math.sin(t * 1.4) * 0.04;
  const sunGlow = ctx.createRadialGradient(0, 0, 6, 0, 0, coronaRadius * pulse);
  sunGlow.addColorStop(0, isSubtle ? 'rgba(254, 240, 138, 0.78)' : 'rgba(254, 249, 195, 0.96)');
  sunGlow.addColorStop(0.18, 'rgba(251, 191, 36, 0.66)');
  sunGlow.addColorStop(0.42, 'rgba(249, 115, 22, 0.30)');
  sunGlow.addColorStop(0.72, 'rgba(139, 92, 246, 0.14)');
  sunGlow.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(0, 0, coronaRadius * pulse, 0, Math.PI * 2);
  ctx.fill();

  const sunCoreR = Math.max(26, Math.min(width, height) * 0.042);
  ctx.beginPath();
  ctx.arc(0, 0, sunCoreR, 0, Math.PI * 2);
  ctx.fillStyle = isSubtle ? '#fde047' : '#fef08a';
  ctx.fill();

  // Larger colorful planets, glowing rings, and moons
  for (let i = 0; i < planets.length; i++) {
    const p = planets[i];
    p.angle += p.speed * step;
    const rx = maxOrbit * p.orbitRatio;
    const ry = rx * tiltY;
    const px = Math.cos(p.angle) * rx;
    const py = Math.sin(p.angle) * ry;

    if (p.hasRings) {
      ctx.beginPath();
      ctx.ellipse(px, py, p.radius * 2.35, p.radius * 0.8, 0.32, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(px, py, p.radius * 1.9, p.radius * 0.62, 0.32, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.lineWidth = 1.4;
    }

    const halo = ctx.createRadialGradient(px, py, 2, px, py, p.radius * 3.2);
    halo.addColorStop(0, p.glow);
    halo.addColorStop(1, 'rgba(4, 7, 20, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, p.radius * 3.2, 0, Math.PI * 2);
    ctx.fill();

    const pGrad = ctx.createRadialGradient(
      px - p.radius * 0.3,
      py - p.radius * 0.3,
      1,
      px,
      py,
      p.radius,
    );
    pGrad.addColorStop(0, p.highlight);
    pGrad.addColorStop(1, p.color);
    ctx.beginPath();
    ctx.arc(px, py, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = pGrad;
    ctx.fill();

    if (p.moon) {
      p.moon.angle += p.moon.speed * step;
      const mx = px + Math.cos(p.moon.angle) * p.moon.distance;
      const my = py + Math.sin(p.moon.angle) * p.moon.distance * 0.72;
      ctx.beginPath();
      ctx.arc(mx, my, p.moon.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawConstellationMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 0.9);
  const nodes = scene.constellationNodes ?? [];
  const maxDist = isSubtle ? 155 : 190;
  const maxDistSq = maxDist * maxDist;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    n.x += n.vx * step;
    n.y += n.vy * step;
    if (n.x < -20) n.x = width + 20;
    else if (n.x > width + 20) n.x = -20;
    if (n.y < -20) n.y = height + 20;
    else if (n.y > height + 20) n.y = -20;
  }

  ctx.lineWidth = 1.25;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    let links = 0;
    for (let j = i + 1; j < nodes.length && links < 5; j++) {
      const b = nodes[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < maxDistSq) {
        const alpha = (1 - Math.sqrt(dSq) / maxDist) * (isSubtle ? 0.34 : 0.56);
        ctx.strokeStyle =
          j % 3 === 0
            ? `rgba(129, 140, 248, ${alpha.toFixed(3)})`
            : j % 2 === 0
              ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
              : `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        links++;
      }
    }

    if (interactive && pointer.active) {
      const dx = pointer.x - a.x;
      const dy = pointer.y - a.y;
      const dSq = dx * dx + dy * dy;
      const cursorRange = 250;
      if (dSq < cursorRange * cursorRange) {
        const alpha = (1 - Math.sqrt(dSq) / cursorRange) * (isSubtle ? 0.42 : 0.72);
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
        ctx.lineWidth = 1.25;
      }
    }
  }

  if (interactive && pointer.active) {
    const cursorGlow = ctx.createRadialGradient(
      pointer.x,
      pointer.y,
      2,
      pointer.x,
      pointer.y,
      28,
    );
    cursorGlow.addColorStop(0, 'rgba(34, 211, 238, 0.42)');
    cursorGlow.addColorStop(1, 'rgba(4, 7, 20, 0)');
    ctx.fillStyle = cursorGlow;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const pulse = 0.76 + 0.24 * Math.sin(t * 2 + n.phase);
    const haloColor =
      n.hue === 'violet'
        ? `rgba(167, 139, 250, ${(0.28 * pulse).toFixed(3)})`
        : n.hue === 'indigo'
          ? `rgba(129, 140, 248, ${(0.28 * pulse).toFixed(3)})`
          : `rgba(34, 211, 238, ${(0.32 * pulse).toFixed(3)})`;

    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r * 3.1, 0, Math.PI * 2);
    ctx.fillStyle = haloColor;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle =
      n.hue === 'violet'
        ? '#ddd6fe'
        : n.hue === 'indigo'
          ? '#a5b4fc'
          : n.hue === 'cyan'
            ? '#67e8f9'
            : '#f0f9ff';
    ctx.fill();
  }
}

function drawOrbitalPathsMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 0.85);
  const pxShift = interactive && pointer.active ? ((pointer.x - width * 0.5) / width) * 38 : 0;
  const pyShift = interactive && pointer.active ? ((pointer.y - height * 0.5) / height) * 28 : 0;

  const cx = width * 0.64 + pxShift;
  const cy = height * 0.55 + pyShift;
  const baseRadius = Math.max(width, height) * 0.16;
  const ringStep = Math.max(width, height) * 0.125;

  const palette = [
    { track: 'rgba(34, 211, 238, 0.22)', glow: 'rgba(34, 211, 238, 0.22)', solid: '#22d3ee' },
    { track: 'rgba(167, 139, 250, 0.22)', glow: 'rgba(167, 139, 250, 0.22)', solid: '#a78bfa' },
    { track: 'rgba(251, 191, 36, 0.20)', glow: 'rgba(251, 191, 36, 0.20)', solid: '#fbbf24' },
  ];

  // Luminous trajectory anchor hub
  const anchorGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseRadius * 0.85);
  anchorGlow.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
  anchorGlow.addColorStop(0.5, 'rgba(139, 92, 246, 0.14)');
  anchorGlow.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = anchorGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius * 0.85, 0, Math.PI * 2);
  ctx.fill();

  for (let ring = 0; ring < 6; ring++) {
    const color = palette[ring % palette.length];
    const radius = baseRadius + ring * ringStep;
    const speed = (0.11 - ring * 0.012) * (isSubtle ? 0.45 : 1);
    const offsetAngle = t * speed + ring * 0.65;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.setLineDash([8, 12]);
    ctx.strokeStyle = color.track;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Outer wide glow sweep
    ctx.beginPath();
    ctx.arc(cx, cy, radius, offsetAngle, offsetAngle + 1.85);
    ctx.strokeStyle = color.glow;
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Crisp bright core trajectory arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius, offsetAngle, offsetAngle + 1.85);
    ctx.strokeStyle = color.solid;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Bright orbiting milestone nodes
    const milestones = 4;
    for (let m = 0; m < milestones; m++) {
      const mAngle = offsetAngle + (m * Math.PI * 2) / milestones;
      const mx = cx + Math.cos(mAngle) * radius;
      const my = cy + Math.sin(mAngle) * radius;

      ctx.beginPath();
      ctx.arc(mx, my, 11, 0, Math.PI * 2);
      ctx.fillStyle = color.glow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(mx, my, 8, 0, Math.PI * 2);
      ctx.strokeStyle = color.solid;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mx, my, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = m === 0 ? '#fef08a' : color.solid;
      ctx.fill();
    }
  }
}

function drawNeuralMeshMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 0.72);
  const nodes = scene.neuralNodes ?? [];
  const edges = scene.neuralEdges ?? [];
  const signals = scene.neuralSignals ?? [];

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    n.x = n.bx + Math.sin(t * 0.75 + n.phase) * 9;
    n.y = n.by + Math.cos(t * 0.7 + n.phase) * 9;
    if (interactive && pointer.active) {
      const dx = pointer.x - n.x;
      const dy = pointer.y - n.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 210 && dist > 1) {
        n.x -= (dx / dist) * ((210 - dist) / 210) * 11;
        n.y -= (dy / dist) * ((210 - dist) / 210) * 11;
      }
    }
    n.pulseBoost = Math.max(0, n.pulseBoost - 0.02 * Math.max(0.2, step));
  }

  // Vivid mesh connections
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = isSubtle ? 'rgba(16, 185, 129, 0.22)' : 'rgba(34, 211, 238, 0.30)';
  ctx.beginPath();
  for (let i = 0; i < edges.length; i++) {
    const [aIdx, bIdx] = edges[i];
    const a = nodes[aIdx];
    const b = nodes[bIdx];
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.stroke();

  // Bright cyan-to-emerald signal pulses with trailing comet glow
  if (edges.length > 0) {
    for (let i = 0; i < signals.length; i++) {
      const sig = signals[i];
      sig.progress += sig.speed * step;
      if (sig.progress >= 1) {
        const [, endIdx] = edges[sig.edgeIdx];
        const targetIdx = sig.reverse ? edges[sig.edgeIdx][0] : endIdx;
        if (nodes[targetIdx]) {
          nodes[targetIdx].pulseBoost = 1;
        }
        sig.edgeIdx = Math.floor(Math.random() * edges.length);
        sig.progress = 0;
        sig.reverse = Math.random() > 0.5;
      }

      const [aIdx, bIdx] = edges[sig.edgeIdx];
      const start = sig.reverse ? nodes[bIdx] : nodes[aIdx];
      const end = sig.reverse ? nodes[aIdx] : nodes[bIdx];
      if (!start || !end) continue;

      const sx = start.x + (end.x - start.x) * sig.progress;
      const sy = start.y + (end.y - start.y) * sig.progress;
      const tailProgress = Math.max(0, sig.progress - 0.22);
      const tx = start.x + (end.x - start.x) * tailProgress;
      const ty = start.y + (end.y - start.y) * tailProgress;

      const pulseGrad = ctx.createLinearGradient(tx, ty, sx, sy);
      pulseGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      pulseGrad.addColorStop(1, '#34d399');
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = pulseGrad;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sx, sy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle =
        sig.hue === 'emerald' ? 'rgba(52, 211, 153, 0.34)' : 'rgba(34, 211, 238, 0.36)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = sig.hue === 'emerald' ? '#a7f3d0' : '#bae6fd';
      ctx.fill();
    }
  }

  // Larger glowing skill nodes
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const boost = n.pulseBoost;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r * 2.7 + boost * 6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(16, 185, 129, ${(0.18 + boost * 0.38).toFixed(3)})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r + boost * 1.6, 0, Math.PI * 2);
    ctx.fillStyle = boost > 0.25 ? '#6ee7b7' : '#22d3ee';
    ctx.fill();
  }

  void width;
  void height;
}

function drawWarpSparksMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  const stars = scene.warpStars ?? [];
  const focal = Math.max(width, height) * 0.64;
  const cx =
    width * 0.5 + (interactive && pointer.active ? ((pointer.x - width * 0.5) / width) * 75 : 0);
  const cy =
    height * 0.5 + (interactive && pointer.active ? ((pointer.y - height * 0.5) / height) * 55 : 0);
  const warpSpeed = (isSubtle ? 2.8 : 6.2) * step;

  // Soft central warp core bloom
  const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(width, height) * 0.38);
  core.addColorStop(0, 'rgba(34, 211, 238, 0.18)');
  core.addColorStop(0.5, 'rgba(168, 85, 247, 0.12)');
  core.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    s.pz = s.z;
    s.z -= warpSpeed;

    if (s.z <= 12) {
      s.x = (Math.random() - 0.5) * width * 1.65;
      s.y = (Math.random() - 0.5) * height * 1.65;
      s.z = 920;
      s.pz = 920;
    }

    const sx = cx + (s.x / s.z) * focal;
    const sy = cy + (s.y / s.z) * focal;
    const px = cx + (s.x / s.pz) * focal;
    const py = cy + (s.y / s.pz) * focal;

    if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

    const depthAlpha = Math.min(0.95, (1 - s.z / 960) * 1.08);
    const stroke =
      s.hue === 'amber'
        ? `rgba(251, 191, 36, ${depthAlpha.toFixed(3)})`
        : s.hue === 'magenta'
          ? `rgba(232, 121, 249, ${depthAlpha.toFixed(3)})`
          : s.hue === 'cyan'
            ? `rgba(34, 211, 238, ${depthAlpha.toFixed(3)})`
            : `rgba(224, 242, 254, ${depthAlpha.toFixed(3)})`;

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(sx, sy);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = s.spark ? 2.8 : 1.5;
    ctx.stroke();

    if (s.spark) {
      ctx.beginPath();
      ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
      ctx.fillStyle =
        s.hue === 'amber'
          ? `rgba(251, 191, 36, ${(depthAlpha * 0.35).toFixed(3)})`
          : s.hue === 'magenta'
            ? `rgba(232, 121, 249, ${(depthAlpha * 0.35).toFixed(3)})`
            : `rgba(34, 211, 238, ${(depthAlpha * 0.35).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = stroke;
      ctx.fill();
    }
  }
}

function drawMeteorShowerMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 1.15);
  const meteors = scene.meteors ?? [];

  for (let i = 0; i < meteors.length; i++) {
    const m = meteors[i];
    if (m.delay > 0) {
      m.delay -= step;
      continue;
    }

    m.x += m.vx * step;
    m.y += m.vy * step;
    m.life += step;

    if (m.life >= m.maxLife || m.x < -220 || m.y > height + 220) {
      const speed = (isSubtle ? 5.8 : 9.0) + Math.random() * 5.8;
      const angle = (140 + (Math.random() - 0.5) * 14) * (Math.PI / 180);
      m.x = width * (0.2 + Math.random() * 1.0);
      m.y = -35 + Math.random() * height * 0.45;
      m.vx = Math.cos(angle) * speed;
      m.vy = Math.sin(angle) * speed;
      m.life = 0;
      m.maxLife = 58 + Math.random() * 44;
      m.delay = 8 + Math.random() * 34;
      continue;
    }

    const fadeIn = Math.min(1, m.life / 10);
    const fadeOut = Math.max(0, 1 - m.life / m.maxLife);
    const alpha = fadeIn * fadeOut * (isSubtle ? 0.68 : 0.96);

    const speedMag = Math.hypot(m.vx, m.vy) || 1;
    const tx = m.x - (m.vx / speedMag) * m.length;
    const ty = m.y - (m.vy / speedMag) * m.length;

    const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
    if (m.hue === 'violet') {
      grad.addColorStop(0, `rgba(243, 232, 255, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.28, `rgba(192, 132, 252, ${(alpha * 0.85).toFixed(3)})`);
      grad.addColorStop(0.68, `rgba(129, 140, 248, ${(alpha * 0.4).toFixed(3)})`);
    } else if (m.hue === 'emerald') {
      grad.addColorStop(0, `rgba(236, 253, 245, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.3, `rgba(52, 211, 153, ${(alpha * 0.85).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(34, 211, 238, ${(alpha * 0.4).toFixed(3)})`);
    } else if (m.hue === 'gold') {
      grad.addColorStop(0, `rgba(254, 249, 195, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.3, `rgba(251, 191, 36, ${(alpha * 0.85).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(249, 115, 22, ${(alpha * 0.4).toFixed(3)})`);
    } else {
      grad.addColorStop(0, `rgba(224, 242, 254, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.3, `rgba(34, 211, 238, ${(alpha * 0.88).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(59, 130, 246, ${(alpha * 0.42).toFixed(3)})`);
    }
    grad.addColorStop(1, 'rgba(4, 7, 20, 0)');

    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = grad;
    ctx.lineWidth = m.width;
    ctx.stroke();

    // Glowing meteor head flare
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.width * 2.8, 0, Math.PI * 2);
    ctx.fillStyle =
      m.hue === 'violet'
        ? `rgba(192, 132, 252, ${(alpha * 0.35).toFixed(3)})`
        : m.hue === 'gold'
          ? `rgba(251, 191, 36, ${(alpha * 0.35).toFixed(3)})`
          : `rgba(34, 211, 238, ${(alpha * 0.38).toFixed(3)})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(m.x, m.y, m.width * 1.25, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.fill();
  }
}

function drawAuroraNebulaMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 1);
  const pointerWave =
    interactive && pointer.active ? ((pointer.y - height * 0.5) / height) * 54 : 0;

  // Deep swirling radial nebula clouds
  const neb1 = ctx.createRadialGradient(
    width * (0.25 + Math.sin(t * 0.25) * 0.05),
    height * 0.3,
    15,
    width * 0.25,
    height * 0.3,
    Math.max(width, height) * 0.55,
  );
  neb1.addColorStop(0, isSubtle ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.26)');
  neb1.addColorStop(0.5, 'rgba(34, 211, 238, 0.10)');
  neb1.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, width, height);

  const neb2 = ctx.createRadialGradient(
    width * (0.76 + Math.cos(t * 0.22) * 0.05),
    height * 0.65,
    15,
    width * 0.76,
    height * 0.65,
    Math.max(width, height) * 0.55,
  );
  neb2.addColorStop(0, isSubtle ? 'rgba(168, 85, 247, 0.18)' : 'rgba(168, 85, 247, 0.28)');
  neb2.addColorStop(0.5, 'rgba(59, 130, 246, 0.12)');
  neb2.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, width, height);

  const ribbons = [
    {
      baseY: height * 0.28,
      amp: 64,
      freq: 0.0034,
      speed: 0.5,
      colorTop: 'rgba(16, 185, 129, 0)',
      colorMid: isSubtle ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.28)',
      colorRim: isSubtle ? 'rgba(52, 211, 153, 0.22)' : 'rgba(52, 211, 153, 0.36)',
      colorBot: 'rgba(34, 211, 238, 0)',
      bandH: height * 0.44,
    },
    {
      baseY: height * 0.46,
      amp: 78,
      freq: 0.0027,
      speed: -0.42,
      colorTop: 'rgba(34, 211, 238, 0)',
      colorMid: isSubtle ? 'rgba(34, 211, 238, 0.17)' : 'rgba(34, 211, 238, 0.30)',
      colorRim: isSubtle ? 'rgba(103, 232, 249, 0.24)' : 'rgba(103, 232, 249, 0.38)',
      colorBot: 'rgba(139, 92, 246, 0)',
      bandH: height * 0.48,
    },
    {
      baseY: height * 0.63,
      amp: 60,
      freq: 0.0039,
      speed: 0.36,
      colorTop: 'rgba(168, 85, 247, 0)',
      colorMid: isSubtle ? 'rgba(168, 85, 247, 0.15)' : 'rgba(168, 85, 247, 0.26)',
      colorRim: isSubtle ? 'rgba(192, 132, 252, 0.22)' : 'rgba(192, 132, 252, 0.34)',
      colorBot: 'rgba(4, 7, 20, 0)',
      bandH: height * 0.42,
    },
  ];

  const stepX = 30;
  for (let r = 0; r < ribbons.length; r++) {
    const rb = ribbons[r];
    const grad = ctx.createLinearGradient(
      0,
      rb.baseY - rb.bandH * 0.55,
      0,
      rb.baseY + rb.bandH * 0.65,
    );
    grad.addColorStop(0, rb.colorTop);
    grad.addColorStop(0.32, rb.colorRim);
    grad.addColorStop(0.55, rb.colorMid);
    grad.addColorStop(1, rb.colorBot);

    ctx.beginPath();
    for (let x = 0; x <= width + stepX; x += stepX) {
      const wave =
        Math.sin(x * rb.freq + t * rb.speed + r * 1.1) * rb.amp +
        Math.cos(x * rb.freq * 0.55 - t * rb.speed * 0.85) * (rb.amp * 0.5);
      const y = rb.baseY + wave + pointerWave * (r === 1 ? 1 : 0.6);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(width + stepX, rb.baseY + rb.bandH);
    ctx.lineTo(0, rb.baseY + rb.bandH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

function drawPulsarWavesMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 0.88);

  const cx =
    width * 0.5 + (interactive && pointer.active ? ((pointer.x - width * 0.5) / width) * 44 : 0);
  const cy =
    height * 0.5 + (interactive && pointer.active ? ((pointer.y - height * 0.5) / height) * 32 : 0);
  const maxRadius = Math.hypot(width, height) * 0.62;

  // Vivid expanding radar/pulsar wave rings
  const rings = scene.pulsarRings ?? [];
  for (let i = 0; i < rings.length; i++) {
    const ring = rings[i];
    ring.progress = (ring.progress + ring.speed * step) % 1;
    const radius = 18 + ring.progress * maxRadius;
    const alpha = Math.pow(1 - ring.progress, 1.15) * (isSubtle ? 0.34 : 0.62);

    // Soft outer halo stroke
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle =
      ring.hue === 'violet'
        ? `rgba(139, 92, 246, ${(alpha * 0.35).toFixed(3)})`
        : ring.hue === 'blue'
          ? `rgba(59, 130, 246, ${(alpha * 0.4).toFixed(3)})`
          : `rgba(34, 211, 238, ${(alpha * 0.42).toFixed(3)})`;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Crisp bright inner wave ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle =
      ring.hue === 'violet'
        ? `rgba(167, 139, 250, ${alpha.toFixed(3)})`
        : ring.hue === 'blue'
          ? `rgba(96, 165, 250, ${alpha.toFixed(3)})`
          : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Rotating radar sweep cone
  const sweepAngle = t * (isSubtle ? 0.28 : 0.56);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, maxRadius * 0.8, sweepAngle, sweepAngle + 0.52);
  ctx.closePath();
  ctx.fillStyle = isSubtle ? 'rgba(34, 211, 238, 0.06)' : 'rgba(34, 211, 238, 0.11)';
  ctx.fill();

  // Opportunity ping blips
  const blips = scene.pingBlips ?? [];
  for (let i = 0; i < blips.length; i++) {
    const b = blips[i];
    const br = b.distRatio * maxRadius * 0.84;
    let ringHighlight = 0;
    for (let j = 0; j < rings.length; j++) {
      const rr = 18 + rings[j].progress * maxRadius;
      const delta = Math.abs(rr - br);
      if (delta < 48) {
        ringHighlight = Math.max(ringHighlight, 1 - delta / 48);
      }
    }
    const bx = cx + Math.cos(b.angle) * br;
    const by = cy + Math.sin(b.angle) * br;
    const a = 0.26 + ringHighlight * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, b.size * 2.4 + ringHighlight * 4, 0, Math.PI * 2);
    ctx.fillStyle =
      b.hue === 'emerald'
        ? `rgba(52, 211, 153, ${(a * 0.28).toFixed(3)})`
        : `rgba(34, 211, 238, ${(a * 0.30).toFixed(3)})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bx, by, b.size + ringHighlight * 2, 0, Math.PI * 2);
    ctx.fillStyle =
      b.hue === 'emerald'
        ? `rgba(110, 231, 183, ${a.toFixed(3)})`
        : b.hue === 'blue'
          ? `rgba(147, 197, 253, ${a.toFixed(3)})`
          : `rgba(103, 232, 249, ${a.toFixed(3)})`;
    ctx.fill();
  }

  // Luminous central pulsar beacon
  const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 74);
  coreGlow.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
  coreGlow.addColorStop(0.28, 'rgba(34, 211, 238, 0.65)');
  coreGlow.addColorStop(0.65, 'rgba(59, 130, 246, 0.28)');
  coreGlow.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();
}

function drawBlackHoleMode(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  width: number,
  height: number,
  t: number,
  step: number,
  pointer: PointerState,
  interactive: boolean,
  isSubtle: boolean,
) {
  drawStaticStars(ctx, scene.stars, t, 0.95);

  const cx =
    width * 0.5 + (interactive && pointer.active ? ((pointer.x - width * 0.5) / width) * 52 : 0);
  const cy =
    height * 0.5 + (interactive && pointer.active ? ((pointer.y - height * 0.5) / height) * 38 : 0);
  const maxR = Math.min(width, height) * 0.58;
  const horizonR = Math.max(58, Math.min(width, height) * 0.135);
  const tiltAngle = -0.18;
  const diskTiltY = 0.34;

  // Large relativistic gravitational halo
  const outerGlow = ctx.createRadialGradient(cx, cy, horizonR * 0.9, cx, cy, maxR);
  outerGlow.addColorStop(0, isSubtle ? 'rgba(251, 191, 36, 0.30)' : 'rgba(251, 191, 36, 0.48)');
  outerGlow.addColorStop(0.26, 'rgba(249, 115, 22, 0.26)');
  outerGlow.addColorStop(0.52, 'rgba(34, 211, 238, 0.18)');
  outerGlow.addColorStop(0.76, 'rgba(168, 85, 247, 0.12)');
  outerGlow.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  const accretion = scene.accretion ?? [];

  // Advance swirling orbital light particles with cursor gravity
  for (let i = 0; i < accretion.length; i++) {
    const p = accretion[i];
    const keplerBoost = 1 / Math.max(0.24, p.radiusRatio);
    p.angle = (p.angle + p.speed * keplerBoost * 0.36 * step) % (Math.PI * 2);
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltAngle);

  // Back half of glowing accretion rings & particles (occluded by event horizon)
  ctx.beginPath();
  ctx.ellipse(0, 0, horizonR * 1.95, horizonR * 1.95 * diskTiltY, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = isSubtle ? 'rgba(168, 85, 247, 0.38)' : 'rgba(168, 85, 247, 0.62)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 0, horizonR * 1.56, horizonR * 1.56 * diskTiltY, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = isSubtle ? 'rgba(251, 191, 36, 0.45)' : 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 5;
  ctx.stroke();

  const drawAccretionParticle = (p: AccretionParticle) => {
    const r = horizonR * 1.12 + p.radiusRatio * (maxR - horizonR);
    let px = Math.cos(p.angle) * r;
    let py = Math.sin(p.angle) * r * diskTiltY;

    if (interactive && pointer.active) {
      const localPx = pointer.x - cx;
      const localPy = pointer.y - cy;
      const dx = localPx - px;
      const dy = localPy - py;
      const dSq = dx * dx + dy * dy;
      if (dSq > 36 && dSq < 44000) {
        const dist = Math.sqrt(dSq);
        const pull = (1 - dist / 210) * 16;
        px += (dx / dist) * pull;
        py += (dy / dist) * pull;
      }
    }

    const alpha = p.alpha * (isSubtle ? 0.68 : 1);
    const fill =
      p.hue === 'amber'
        ? `rgba(251, 191, 36, ${alpha.toFixed(3)})`
        : p.hue === 'gold'
          ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
          : p.hue === 'violet'
            ? `rgba(192, 132, 252, ${alpha.toFixed(3)})`
            : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;

    if (p.size > 2.3) {
      ctx.beginPath();
      ctx.arc(px, py, p.size * 2.4, 0, Math.PI * 2);
      ctx.fillStyle =
        p.hue === 'cyan'
          ? `rgba(34, 211, 238, ${(alpha * 0.25).toFixed(3)})`
          : `rgba(251, 191, 36, ${(alpha * 0.25).toFixed(3)})`;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(px, py, p.size, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  };

  // Back disk particles
  for (let i = 0; i < accretion.length; i++) {
    if (Math.sin(accretion[i].angle) < 0) {
      drawAccretionParticle(accretion[i]);
    }
  }

  // Gravitational lensing photon halo over/under event horizon
  ctx.beginPath();
  ctx.arc(0, 0, horizonR * 1.15, 0, Math.PI * 2);
  ctx.strokeStyle = isSubtle ? 'rgba(251, 191, 36, 0.42)' : 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, horizonR * 1.07, 0, Math.PI * 2);
  ctx.strokeStyle = isSubtle ? 'rgba(34, 211, 238, 0.45)' : 'rgba(103, 232, 249, 0.80)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Pitch-black Event Horizon Core
  ctx.beginPath();
  ctx.arc(0, 0, horizonR, 0, Math.PI * 2);
  ctx.fillStyle = '#010208';
  ctx.fill();

  // Front half of glowing accretion rings & particles (sweeping in front of the black hole)
  ctx.beginPath();
  ctx.ellipse(0, 0, horizonR * 1.95, horizonR * 1.95 * diskTiltY, 0, 0, Math.PI);
  ctx.strokeStyle = isSubtle ? 'rgba(34, 211, 238, 0.48)' : 'rgba(34, 211, 238, 0.76)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 0, horizonR * 1.56, horizonR * 1.56 * diskTiltY, 0, 0, Math.PI);
  ctx.strokeStyle = isSubtle ? 'rgba(251, 191, 36, 0.55)' : 'rgba(254, 240, 138, 0.88)';
  ctx.lineWidth = 5.5;
  ctx.stroke();

  for (let i = 0; i < accretion.length; i++) {
    if (Math.sin(accretion[i].angle) >= 0) {
      drawAccretionParticle(accretion[i]);
    }
  }

  ctx.restore();
}

function drawReadabilityVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mode: CosmicBackdropMode,
) {
  // Ultra-light vignette so cosmic scale & vibrant colors stay clearly visible
  const centerScrim = mode === 'aurora-nebula' || mode === 'warp-sparks' ? 0.06 : 0.03;
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.3,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.82,
  );
  vignette.addColorStop(0, `rgba(4, 7, 20, ${centerScrim})`);
  vignette.addColorStop(1, 'rgba(2, 6, 23, 0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

/**
 * High-FPS, devicePixelRatio-scaled 4K procedural HTML5 canvas engine
 * supporting 10 CareerSort-mapped modes, motion levels, and reduced-motion accessibility.
 */
export const CosmicBackdrop: React.FC<CosmicBackdropProps> = ({
  mode,
  motionLevel = 'full',
  interactive = true,
  theme = 'dark',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);

    const isSubtle = motionLevel === 'subtle';
    const isOff = motionLevel === 'off';
    const motionScale = isOff ? 0 : isSubtle ? 0.38 : 1;

    const pointer: PointerState = {
      targetX: width * 0.5,
      targetY: height * 0.5,
      x: width * 0.5,
      y: height * 0.5,
      active: false,
    };

    let scene = createSceneData(mode, width, height, isSubtle || isOff);
    let elapsed = 1.4;
    let lastTime = performance.now();

    const drawFrame = (step: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#040714';
      ctx.fillRect(0, 0, width, height);

      switch (mode) {
        case 'particles':
          drawParticlesMode(ctx, scene, width, height, elapsed, step, pointer, interactive, isSubtle);
          break;
        case 'solar-system':
          drawSolarSystemMode(ctx, scene, width, height, elapsed, step, pointer, interactive, isSubtle);
          break;
        case 'constellation':
          drawConstellationMode(ctx, scene, width, height, elapsed, step, pointer, interactive, isSubtle);
          break;
        case 'orbital-paths':
          drawOrbitalPathsMode(ctx, scene, width, height, elapsed, pointer, interactive, isSubtle);
          break;
        case 'neural-mesh':
          drawNeuralMeshMode(ctx, scene, width, height, elapsed, step, pointer, interactive, isSubtle);
          break;
        case 'warp-sparks':
          drawWarpSparksMode(ctx, scene, width, height, step, pointer, interactive, isSubtle);
          break;
        case 'meteor-shower':
          drawMeteorShowerMode(ctx, scene, width, height, elapsed, step, isSubtle);
          break;
        case 'aurora-nebula':
          drawAuroraNebulaMode(ctx, scene, width, height, elapsed, pointer, interactive, isSubtle);
          break;
        case 'pulsar-waves':
          drawPulsarWavesMode(ctx, scene, width, height, elapsed, step, pointer, interactive, isSubtle);
          break;
        case 'black-hole':
          drawBlackHoleMode(ctx, scene, width, height, elapsed, step, pointer, interactive, isSubtle);
          break;
      }

      drawReadabilityVignette(ctx, width, height, mode);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = createSceneData(mode, width, height, isSubtle || isOff);
      if (isOff) {
        drawFrame(0);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (interactive && !isOff) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);
    }

    if (isOff) {
      drawFrame(0);
    } else {
      document.addEventListener('visibilitychange', onVisibilityChange);
      const loop = (now: number) => {
        if (!document.hidden) {
          const dt = Math.min((now - lastTime) / 16.667, 2.5);
          lastTime = now;
          const step = dt * motionScale;
          elapsed += step * 0.016;

          pointer.x += (pointer.targetX - pointer.x) * 0.12;
          pointer.y += (pointer.targetY - pointer.y) * 0.12;

          drawFrame(step);
        }
        animationId = window.requestAnimationFrame(loop);
      };
      animationId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (animationId) {
        window.cancelAnimationFrame(animationId);
      }
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (interactive && !isOff) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [mode, motionLevel, interactive]);

  return (
    <canvas
      ref={canvasRef}
      data-cosmic-mode={mode}
      data-motion-level={motionLevel}
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 ${
        theme === 'light' ? 'opacity-45 invert hue-rotate-180' : ''
      }`}
      aria-hidden="true"
    />
  );
};
