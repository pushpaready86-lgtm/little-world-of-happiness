interface AmbientLayerProps {
  showBranch?: boolean;
  nightMode?: boolean;
  reducedMotion?: boolean;
}

const PETALS = [
  { left: '6%', delay: '0s', duration: '11s', size: 10 },
  { left: '18%', delay: '2.4s', duration: '13s', size: 12 },
  { left: '33%', delay: '5.1s', duration: '10.5s', size: 9 },
  { left: '54%', delay: '1.2s', duration: '12.5s', size: 11 },
  { left: '72%', delay: '3.8s', duration: '11.8s', size: 10 },
  { left: '88%', delay: '6.2s', duration: '14s', size: 12 },
];

const FIREFLIES = [
  { left: '12%', top: '34%', delay: '0s', duration: '5.2s' },
  { left: '26%', top: '72%', delay: '1.6s', duration: '6.1s' },
  { left: '46%', top: '20%', delay: '0.8s', duration: '4.8s' },
  { left: '69%', top: '64%', delay: '2.2s', duration: '5.8s' },
  { left: '84%', top: '28%', delay: '1.1s', duration: '6.4s' },
  { left: '91%', top: '76%', delay: '3.0s', duration: '5.4s' },
];

export function AmbientLayer({
  showBranch = true,
  nightMode = false,
  reducedMotion = false,
}: AmbientLayerProps) {
  return (
    <div className="ambient-layer" aria-hidden="true">
      {showBranch && (
        <svg
          className="swaying-branch"
          viewBox="0 0 320 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M-8 18 C48 26, 98 48, 152 62 C196 74, 240 68, 286 52"
            stroke="#5a3b47"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M84 42 C112 72, 134 94, 168 112"
            stroke="#6a4552"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M174 66 C198 46, 218 32, 244 26"
            stroke="#6a4552"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="72" cy="34" r="14" fill="#f9bfd9" opacity="0.92" />
          <circle cx="90" cy="24" r="11" fill="#fde0ed" opacity="0.92" />
          <circle cx="118" cy="52" r="15" fill="#f5b0d2" opacity="0.9" />
          <circle cx="146" cy="72" r="13" fill="#fde4f0" opacity="0.92" />
          <circle cx="168" cy="112" r="14" fill="#f8bcd8" opacity="0.88" />
          <circle cx="192" cy="58" r="12" fill="#e8c8f7" opacity="0.86" />
          <circle cx="222" cy="40" r="13" fill="#fcd6e8" opacity="0.9" />
          <circle cx="246" cy="28" r="11" fill="#fff0f6" opacity="0.94" />
          <circle cx="282" cy="52" r="12" fill="#f7bdd8" opacity="0.9" />
          <circle cx="118" cy="52" r="4" fill="#f5cf7b" />
          <circle cx="222" cy="40" r="3.5" fill="#f5cf7b" />
          <circle cx="168" cy="112" r="3.5" fill="#f5cf7b" />
        </svg>
      )}

      {!reducedMotion &&
        !nightMode &&
        PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="petal"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size}px`,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
            }}
          />
        ))}

      {FIREFLIES.map((fly, idx) => (
        <span
          key={idx}
          className="firefly"
          style={{
            left: fly.left,
            top: fly.top,
            animationDelay: fly.delay,
            animationDuration: fly.duration,
          }}
        />
      ))}

      {!reducedMotion && !nightMode && (
        <>
          <span
            className="butterfly"
            style={{ left: '14%', top: '24%', animationDuration: '9s' }}
          >
            🦋
          </span>
          <span
            className="butterfly"
            style={{
              right: '12%',
              top: '30%',
              animationDelay: '2s',
              animationDuration: '10.5s',
            }}
          >
            ✨
          </span>
        </>
      )}
    </div>
  );
}
