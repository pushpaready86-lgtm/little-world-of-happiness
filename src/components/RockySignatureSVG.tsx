import { useEffect, useState } from 'react';

interface RockySignatureSVGProps {
  reducedMotion?: boolean;
}

/**
 * Live animated pen-handwriting closing signature at the bottom of the 2027 finale.
 */
export function RockySignatureSVG({ reducedMotion = false }: RockySignatureSVGProps) {
  const [line1Chars, setLine1Chars] = useState(0);
  const [line2Chars, setLine2Chars] = useState(0);

  const line1 = 'This is made by Rocky';
  const line2 = 'Also, a very Happy New Year from the Rocky side.';

  useEffect(() => {
    if (reducedMotion) {
      setLine1Chars(line1.length);
      setLine2Chars(line2.length);
      return;
    }

    setLine1Chars(0);
    setLine2Chars(0);

    let i = 0;
    let j = 0;
    let timer2: number | undefined;

    const timer1 = window.setInterval(() => {
      i += 1;
      setLine1Chars(i);
      if (i >= line1.length) {
        window.clearInterval(timer1);
        timer2 = window.setInterval(() => {
          j += 1;
          setLine2Chars(j);
          if (j >= line2.length && timer2 !== undefined) {
            window.clearInterval(timer2);
          }
        }, 42);
      }
    }, 55);

    return () => {
      window.clearInterval(timer1);
      if (timer2 !== undefined) window.clearInterval(timer2);
    };
  }, [reducedMotion]);

  const writingLine1 = line1Chars < line1.length;
  const writingLine2 = !writingLine1 && line2Chars < line2.length;

  return (
    <div className="rocky-signature-wrap" aria-label={`${line1}. ${line2}`}>
      <svg
        className="rocky-ink-flourish"
        viewBox="0 0 260 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 8 C56 2, 118 13, 176 6 C208 2, 234 9, 254 5"
          stroke="rgba(255, 226, 154, 0.72)"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="flourish-path"
        />
      </svg>

      <p className="rocky-sig-line1">
        {line1.slice(0, line1Chars)}
        {writingLine1 && (
          <span className="pen-nib" aria-hidden="true">
            ✒
          </span>
        )}
      </p>

      <p className="rocky-sig-line2">
        {line2.slice(0, line2Chars)}
        {writingLine2 && (
          <span className="pen-nib" aria-hidden="true">
            ✒
          </span>
        )}
      </p>
    </div>
  );
}
