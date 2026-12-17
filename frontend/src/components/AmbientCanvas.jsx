'use client';

import { useEffect, useRef } from 'react';

/**
 * Lightweight 60fps 3D rotating particle sphere and drifting stardust
 * rendered softly behind white backgrounds across the site.
 */
export default function AmbientCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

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

    // Fibonacci lattice points on unit sphere for even 3D dot distribution
    const SPHERE_COUNT = 640;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spherePoints = Array.from({ length: SPHERE_COUNT }, (_, i) => {
      const y = 1 - (i / (SPHERE_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        phase: (i * 0.37) % (Math.PI * 2),
        tone: i % 3,
      };
    });

    // Ambient floating dust particles drifting across the canvas
    const DUST_COUNT = 85;
    const dustPoints = Array.from({ length: DUST_COUNT }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.35) * 0.00018,
      vy: -(0.00008 + Math.random() * 0.00018),
      size: 1.0 + Math.random() * 1.5,
      alpha: 0.24 + Math.random() * 0.36,
      phase: i * 0.7,
    }));

    const palette = [
      [30, 58, 138],   // Deep navy blue
      [29, 78, 216],   // Royal blue
      [3, 105, 161],   // Deep sky blue
    ];

    let animId = 0;
    let time = 0;

    const renderFrame = (advance) => {
      if (advance) {
        time += 0.0055;
      }

      ctx.clearRect(0, 0, width, height);

      // Anchor 3D sphere arc softly on the lower-left (matching editorial horizon framing)
      const isCompact = width < 768;
      const cx = isCompact ? width * 0.18 : width * 0.14;
      const cy = isCompact ? height * 0.78 : height * 0.74;
      const radius = isCompact
        ? Math.min(width, height) * 0.56
        : Math.min(width, height) * 0.58;

      const rotY = time * 0.75;
      const rotX = 0.32 + Math.sin(time * 0.35) * 0.08;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Draw drifting ambient stardust across the full white canvas
      for (let i = 0; i < dustPoints.length; i++) {
        const d = dustPoints[i];
        if (advance) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.y < -0.05) d.y = 1.05;
          if (d.x > 1.05) d.x = -0.05;
          if (d.x < -0.05) d.x = 1.05;
        }
        const twinkle = 0.75 + 0.25 * Math.sin(time * 2.2 + d.phase);
        const px = d.x * width;
        const py = d.y * height;
        ctx.fillStyle = `rgba(29, 78, 216, ${(d.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project and draw 3D rotating sphere dots
      const perspective = radius * 2.6;
      for (let i = 0; i < spherePoints.length; i++) {
        const p = spherePoints[i];
        // Subtle organic surface wave
        const ripple = 1 + Math.sin(time * 1.8 + p.phase) * 0.022;
        const px0 = p.x * ripple;
        const py0 = p.y * ripple;
        const pz0 = p.z * ripple;

        // Rotate around Y then X
        const x1 = px0 * cosY - pz0 * sinY;
        const z1 = px0 * sinY + pz0 * cosY;
        const y2 = py0 * cosX - z1 * sinX;
        const z2 = py0 * sinX + z1 * cosX;

        const worldX = x1 * radius;
        const worldY = y2 * radius;
        const worldZ = z2 * radius;

        const scale = perspective / (perspective - worldZ);
        const sx = cx + worldX * scale;
        const sy = cy + worldY * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) {
          continue;
        }

        // Depth factor: 0 (back) -> 1 (front edge)
        const depth = (z2 + 1) * 0.5;
        // Emphasize rim & front hemisphere like reference sphere
        const rimBoost = 1 - Math.abs(z2) * 0.3;
        const alpha = Math.min(0.82, (0.24 + depth * 0.62) * rimBoost);
        const dotSize = (1.05 + depth * 1.95) * scale;
        const [r, g, b] = palette[p.tone];

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (!document.hidden) {
        renderFrame(true);
      }
      animId = window.requestAnimationFrame(tick);
    };

    if (prefersReduced) {
      renderFrame(false);
    } else {
      animId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) {
        window.cancelAnimationFrame(animId);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-orb ambient-orb-3" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
