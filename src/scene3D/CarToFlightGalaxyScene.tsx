import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface CarToFlightGalaxySceneProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export function CarToFlightGalaxyScene({
  reducedMotion,
  onComplete,
}: CarToFlightGalaxySceneProps) {
  const [status, setStatus] = useState('Accelerating along the skyway…');

  useEffect(() => {
    const t1 = window.setTimeout(() => setStatus('Wings unfolding • Rising above the clouds…'), 1200);
    const t2 = window.setTimeout(() => setStatus('Entering the Galaxy…'), 2600);
    const t3 = window.setTimeout(() => onComplete(), reducedMotion ? 800 : 4200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete, reducedMotion]);

  return (
    <main className="cinema-screen galaxy-canvas-bg">
      <div className="nebula-swirl" aria-hidden="true" />
      <div className="starfield-layer" aria-hidden="true" />

      <header className="cinema-top-header">
        <span className="cinema-eyebrow">Skyway → Galaxy</span>
        <h1 className="cinema-hero-title sm">Soaring Beyond the Stars</h1>
      </header>

      {/* Luminous vector flying craft with expanding golden aero-wings */}
      <div className="flying-craft-stage" aria-hidden="true">
        <svg viewBox="0 0 260 110" className="flying-craft-svg" fill="none">
          <defs>
            <linearGradient id="wingGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,226,154,0)" />
              <stop offset="50%" stopColor="#ffe8a8" />
              <stop offset="100%" stopColor="rgba(255,226,154,0)" />
            </linearGradient>
          </defs>
          <path className="craft-trail" d="M20 72 L110 72" stroke="url(#wingGlow)" strokeWidth="6" strokeLinecap="round" />
          <path
            className="craft-wing left"
            d="M128 62 L64 42 L106 66 Z"
            fill="rgba(255, 226, 154, 0.85)"
          />
          <path
            className="craft-wing right"
            d="M132 62 L196 42 L154 66 Z"
            fill="rgba(255, 226, 154, 0.85)"
          />
          <path
            d="M92 66 C112 52, 150 52, 174 66 C168 78, 98 78, 92 66 Z"
            fill="#8b56a8"
            stroke="#ffe29a"
            strokeWidth="2"
          />
          <ellipse cx="134" cy="58" rx="18" ry="8" fill="#c8e5fb" opacity="0.88" />
        </svg>
      </div>

      <div className="cinema-bottom-bar">
        <p className="cinema-caption-line">{status}</p>
        <button
          id="open-galaxy-letter-btn"
          type="button"
          className="btn-gold-glass"
          onClick={onComplete}
        >
          <Sparkles size={17} aria-hidden="true" />
          Open the Galaxy Letter
        </button>
      </div>
    </main>
  );
}
