import type { RevealMechanic } from '../types';

interface StationRevealFXProps {
  mechanic?: RevealMechanic;
  reducedMotion?: boolean;
}

/**
 * Distinct, unmistakable full-screen animated visual reveal for each of the 6 Special Stations.
 */
export function StationRevealFX({
  mechanic,
  reducedMotion = false,
}: StationRevealFXProps) {
  if (!mechanic || reducedMotion) return null;

  switch (mechanic) {
    case 'book':
      return (
        <div className="reveal-fx-layer" aria-hidden="true">
          <div className="fx-floating-book">
            <svg viewBox="0 0 180 120" className="fx-book-svg" fill="none">
              <defs>
                <linearGradient id="bookGlow" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff8e3" />
                  <stop offset="100%" stopColor="#f3cf85" />
                </linearGradient>
              </defs>
              {/* Aura */}
              <ellipse cx="90" cy="68" rx="74" ry="34" fill="rgba(255,226,154,0.28)" />
              {/* Left & right open pages */}
              <path
                d="M90 88 C62 76, 36 80, 18 86 L24 38 C44 30, 68 32, 90 48 Z"
                fill="url(#bookGlow)"
                stroke="#c9954c"
                strokeWidth="2"
              />
              <path
                d="M90 88 C118 76, 144 80, 162 86 L156 38 C136 30, 112 32, 90 48 Z"
                fill="url(#bookGlow)"
                stroke="#c9954c"
                strokeWidth="2"
              />
              {/* Animated turning page */}
              <path
                className="fx-turning-page"
                d="M90 86 C106 72, 128 70, 142 74 L138 34 C122 28, 102 32, 90 48 Z"
                fill="rgba(255, 250, 236, 0.92)"
                stroke="#d6a866"
                strokeWidth="1.4"
              />
              {/* Rising golden sparkles */}
              <circle className="fx-sparkle s1" cx="64" cy="24" r="3" fill="#ffe8a3" />
              <circle className="fx-sparkle s2" cx="92" cy="14" r="4" fill="#fff6d6" />
              <circle className="fx-sparkle s3" cx="122" cy="22" r="2.8" fill="#ffd894" />
            </svg>
          </div>
        </div>
      );

    case 'orbs':
      return (
        <div className="reveal-fx-layer" aria-hidden="true">
          {[
            { left: '12%', top: '26%', size: 46, delay: '0s', dur: '7s' },
            { left: '28%', top: '62%', size: 28, delay: '1.1s', dur: '6.2s' },
            { left: '48%', top: '18%', size: 38, delay: '0.5s', dur: '8s' },
            { left: '72%', top: '24%', size: 54, delay: '1.8s', dur: '7.4s' },
            { left: '84%', top: '58%', size: 34, delay: '0.9s', dur: '6.8s' },
            { left: '62%', top: '72%', size: 24, delay: '2.4s', dur: '5.8s' },
          ].map((orb, i) => (
            <span
              key={i}
              className="fx-light-orb"
              style={{
                left: orb.left,
                top: orb.top,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                animationDelay: orb.delay,
                animationDuration: orb.dur,
              }}
            />
          ))}
        </div>
      );

    case 'lanterns':
      return (
        <div className="reveal-fx-layer" aria-hidden="true">
          {[
            { left: '10%', size: 34, dur: '14s', delay: '0s' },
            { left: '24%', size: 24, dur: '18s', delay: '2s' },
            { left: '42%', size: 40, dur: '15s', delay: '4s' },
            { left: '60%', size: 28, dur: '17s', delay: '1s' },
            { left: '76%', size: 44, dur: '13.5s', delay: '3s' },
            { left: '88%', size: 26, dur: '16.5s', delay: '5s' },
          ].map((l, i) => (
            <div
              key={i}
              className="fx-sky-lantern"
              style={{
                left: l.left,
                width: `${l.size}px`,
                height: `${l.size * 1.28}px`,
                animationDuration: l.dur,
                animationDelay: l.delay,
              }}
            />
          ))}
        </div>
      );

    case 'ribbon':
      return (
        <div className="reveal-fx-layer" aria-hidden="true">
          <svg
            className="fx-water-ribbon"
            viewBox="0 0 1200 320"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="ribbonGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,224,148,0)" />
                <stop offset="30%" stopColor="rgba(255,224,148,0.65)" />
                <stop offset="65%" stopColor="rgba(255,246,204,0.9)" />
                <stop offset="100%" stopColor="rgba(255,224,148,0)" />
              </linearGradient>
            </defs>
            <path
              className="fx-ribbon-path"
              d="M-40 220 C180 120, 380 280, 620 180 C840 90, 1020 240, 1260 140"
              stroke="url(#ribbonGold)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              className="fx-ribbon-path slow"
              d="M-40 250 C200 180, 440 290, 700 200 C920 125, 1060 255, 1260 175"
              stroke="url(#ribbonGold)"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'planes':
      return (
        <div className="reveal-fx-layer" aria-hidden="true">
          {[
            { top: '18%', dur: '9.5s', delay: '0s', scale: 1 },
            { top: '34%', dur: '12s', delay: '2.8s', scale: 0.78 },
            { top: '62%', dur: '11s', delay: '1.2s', scale: 0.88 },
          ].map((p, i) => (
            <svg
              key={i}
              className="fx-paper-plane"
              style={{
                top: p.top,
                animationDuration: p.dur,
                animationDelay: p.delay,
                transform: `scale(${p.scale})`,
              }}
              viewBox="0 0 64 40"
              fill="none"
            >
              <path
                d="M2 20 L60 4 L40 36 L26 24 Z"
                fill="rgba(255, 248, 232, 0.92)"
                stroke="#e8c37a"
                strokeWidth="1.5"
              />
              <path d="M26 24 L60 4" stroke="#d9a659" strokeWidth="1.4" />
            </svg>
          ))}
        </div>
      );

    case 'constellations':
      return (
        <div className="reveal-fx-layer" aria-hidden="true">
          <svg className="fx-constellation-svg" viewBox="0 0 1000 500" fill="none">
            <path
              className="fx-constellation-line"
              d="M120 160 L230 110 L360 170 L490 95 L630 155 L760 88 L880 150"
              stroke="rgba(255, 236, 179, 0.65)"
              strokeWidth="1.8"
            />
            {[
              [120, 160],
              [230, 110],
              [360, 170],
              [490, 95],
              [630, 155],
              [760, 88],
              [880, 150],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="9" fill="rgba(255, 232, 166, 0.28)" />
                <circle
                  className="fx-star-twinkle"
                  style={{ animationDelay: `${idx * 0.35}s` }}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill="#fff9e2"
                />
              </g>
            ))}
          </svg>
        </div>
      );

    default:
      return null;
  }
}
