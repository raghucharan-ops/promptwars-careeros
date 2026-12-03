import React, { useEffect, useRef } from 'react';

interface OrbitalParticle {
  radius: number;
  angle: number;
  yOffset: number;
  speed: number;
  tilt: number;
  size: number;
  hue: 'cyan' | 'blue' | 'sky';
  alpha: number;
}

interface LiveParticleWallpaperProps {
  interactive?: boolean;
}

export const LiveParticleWallpaper: React.FC<LiveParticleWallpaperProps> = ({
  interactive = false,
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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: width * 0.5, y: height * 0.5, active: false };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);
    }

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // 180 luminous 3D orbital star/data nodes
    const count = 180;
    const particles: OrbitalParticle[] = Array.from({ length: count }, (_, idx) => {
      const band = idx % 3;
      const maxSpread = Math.max(width, height) * 0.65;
      const radius =
        band === 0
          ? 120 + Math.random() * (maxSpread * 0.45)
          : 180 + Math.random() * maxSpread;
      const hues: OrbitalParticle['hue'][] = ['sky', 'cyan', 'blue'];
      return {
        radius,
        angle: Math.random() * Math.PI * 2,
        yOffset: (Math.random() - 0.5) * height * 0.9,
        speed: 0.00055 + Math.random() * 0.0011,
        tilt: (Math.random() - 0.5) * 0.42,
        size: 0.9 + Math.random() * 1.9,
        hue: hues[idx % hues.length],
        alpha: 0.35 + Math.random() * 0.55,
      };
    });

    const projected: Array<{ x: number; y: number; depth: number; p: OrbitalParticle }> =
      new Array(count);

    let tick = 0;

    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Deep midnight obsidian base (#040714)
      ctx.fillStyle = '#040714';
      ctx.fillRect(0, 0, width, height);

      // Subtle animated nebula glow
      const glow1 = ctx.createRadialGradient(
        width * (0.24 + Math.sin(tick * 0.4) * 0.03),
        height * 0.22,
        10,
        width * 0.24,
        height * 0.22,
        Math.max(width, height) * 0.52,
      );
      glow1.addColorStop(0, 'rgba(37, 99, 235, 0.20)');
      glow1.addColorStop(0.5, 'rgba(56, 189, 248, 0.07)');
      glow1.addColorStop(1, 'rgba(4, 7, 20, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, width, height);

      const glow2 = ctx.createRadialGradient(
        width * (0.78 + Math.cos(tick * 0.35) * 0.03),
        height * 0.72,
        10,
        width * 0.78,
        height * 0.72,
        Math.max(width, height) * 0.48,
      );
      glow2.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      glow2.addColorStop(0.55, 'rgba(37, 99, 235, 0.05)');
      glow2.addColorStop(1, 'rgba(4, 7, 20, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = Math.max(width, height) * 0.85;

      // Project 3D orbital constellation
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.angle += p.speed;

        const x3d = Math.cos(p.angle) * p.radius;
        const z3d = Math.sin(p.angle) * p.radius;
        const y3d = p.yOffset + Math.sin(p.angle * 2 + tick) * 28 + x3d * p.tilt;

        const zPerspective = focal / Math.max(120, focal + z3d + 220);
        let sx = cx + x3d * zPerspective;
        let sy = cy + y3d * zPerspective;

        if (interactive && pointer.active) {
          const dx = pointer.x - sx;
          const dy = pointer.y - sy;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 240) {
            const pull = ((240 - dist) / 240) * 14 * zPerspective;
            sx += (dx / dist) * pull;
            sy += (dy / dist) * pull;
          }
        }

        projected[i] = { x: sx, y: sy, depth: zPerspective, p };
      }

      // Faint electric-blue connecting filaments between nearby front-ish constellation nodes
      const maxLinkDistSq = 128 * 128;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < count; i++) {
        const a = projected[i];
        if (a.x < -80 || a.x > width + 80 || a.y < -80 || a.y > height + 80) continue;

        let linksForNode = 0;
        for (let j = i + 1; j < count && linksForNode < 3; j++) {
          const b = projected[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxLinkDistSq) {
            const strength = (1 - distSq / maxLinkDistSq) * 0.22 * Math.min(a.depth, b.depth);
            ctx.strokeStyle =
              j % 2 === 0
                ? `rgba(56, 189, 248, ${strength.toFixed(3)})`
                : `rgba(37, 99, 235, ${strength.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            linksForNode++;
          }
        }
      }

      // Draw luminous particles
      for (let i = 0; i < count; i++) {
        const { x, y, depth, p } = projected[i];
        if (x < -20 || x > width + 20 || y < -20 || y > height + 20) continue;

        const r = Math.max(0.7, p.size * depth * 1.15);
        const a = Math.min(0.95, p.alpha * depth * 1.15);

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        if (p.hue === 'cyan') {
          ctx.fillStyle = `rgba(56, 189, 248, ${a.toFixed(3)})`;
        } else if (p.hue === 'blue') {
          ctx.fillStyle = `rgba(96, 165, 250, ${a.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(224, 242, 254, ${(a * 0.9).toFixed(3)})`;
        }
        ctx.fill();

        if (r > 1.75) {
          ctx.beginPath();
          ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(56, 189, 248, ${(a * 0.16).toFixed(3)})`;
          ctx.fill();
        }
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      if (interactive) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
};

