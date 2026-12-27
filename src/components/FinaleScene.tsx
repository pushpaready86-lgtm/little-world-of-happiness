import { useEffect, useRef, useState } from 'react';
import { Compass, RotateCcw, Sparkles } from 'lucide-react';
import type { Branch, GeneralThemePalette } from '../types';
import { RockySignatureSVG } from './RockySignatureSVG';

interface FinaleSceneProps {
  recipientName: string;
  branch: Branch;
  generalTheme?: GeneralThemePalette;
  reducedMotion: boolean;
  onWatchAgain: () => void;
  onExploreWorld: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
  spark?: boolean;
}

const FIREWORK_COLORS = [
  '#ffe29a',
  '#ffb7d5',
  '#c8b6ff',
  '#9ce5ff',
  '#fff6dc',
  '#99f2e6',
];

export function FinaleScene({
  recipientName,
  branch,
  generalTheme,
  reducedMotion,
  onWatchAgain,
  onExploreWorld,
}: FinaleSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [replaySeed, setReplaySeed] = useState(0);
  const isSpecial = branch === 'special';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = [];
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const colors = generalTheme
      ? [generalTheme.secondaryHex, generalTheme.particleHex, '#ffe29a', '#fff6dc']
      : FIREWORK_COLORS;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (cx: number, cy: number, count: number) => {
      const mainColor = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 1.6 + Math.random() * 4.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          alpha: 1,
          color: i % 5 === 0 ? '#ffffff' : mainColor,
          size: 1.6 + Math.random() * 2.5,
          decay: 0.0085 + Math.random() * 0.007,
        });
      }
    };

    spawnBurst(width * 0.22, height * 0.22, reducedMotion ? 18 : 48);
    spawnBurst(width * 0.78, height * 0.2, reducedMotion ? 18 : 48);

    const wave2 = window.setTimeout(() => {
      spawnBurst(width * 0.5, height * 0.14, reducedMotion ? 18 : 56);
    }, 480);

    const intervalId = reducedMotion
      ? undefined
      : window.setInterval(() => {
          if (document.hidden) return;
          spawnBurst(
            width * (0.12 + Math.random() * 0.76),
            height * (0.08 + Math.random() * 0.34),
            42
          );
        }, 1450);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.032;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(wave2);
      if (intervalId !== undefined) window.clearInterval(intervalId);
      window.removeEventListener('resize', resize);
    };
  }, [replaySeed, reducedMotion, generalTheme]);

  return (
    <main className="cinema-screen">
      <div
        className="cinema-bg"
        style={{ backgroundImage: 'url(/assets/backgrounds/garden-night.jpg)' }}
        aria-hidden="true"
      />
      <div className="cinema-vignette night" aria-hidden="true" />
      <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />

      {/* Frameless open-sky 2027 celebration — ZERO dark popup box! */}
      <section
        key={replaySeed}
        className="frameless-finale-content finale-pop"
        aria-labelledby="finale-heading"
      >
        <div className="finale-year" aria-label="2027">
          2027
        </div>
        <h1 id="finale-heading" className="finale-heading">
          HAPPY NEW YEAR 2027!
        </h1>

        {isSpecial ? (
          <>
            <p className="finale-to">To My Best Friend, {recipientName}</p>
            <p className="finale-forever">Forever My Best Friend.</p>
            <p className="finale-wish">
              May your life always be filled with happiness, beautiful dreams and endless smiles.
            </p>
          </>
        ) : (
          <>
            <p className="finale-to">Warmest New Year Wishes, {recipientName}!</p>
            <p className="finale-wish">
              May 2027 fill your life with happiness, beautiful dreams, peace, and endless smiles.
            </p>
            {generalTheme && (
              <p className="finale-thanks">{generalTheme.wishAccent}</p>
            )}
          </>
        )}

        <div className="finale-controls">
          <button
            id="watch-again-btn"
            type="button"
            className="btn-gold-glass"
            onClick={onWatchAgain}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Watch Again
          </button>

          <button
            id="explore-world-btn"
            type="button"
            className="btn-glass-subtle"
            onClick={onExploreWorld}
          >
            <Compass size={16} aria-hidden="true" />
            Explore My Little World
          </button>

          <button
            id="replay-fireworks-btn"
            type="button"
            className="btn-glass-subtle"
            onClick={() => setReplaySeed((s) => s + 1)}
          >
            <Sparkles size={16} aria-hidden="true" />
            Replay Fireworks
          </button>
        </div>

        <RockySignatureSVG reducedMotion={reducedMotion} />
      </section>
    </main>
  );
}
