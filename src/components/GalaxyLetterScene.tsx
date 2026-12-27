import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, FastForward, MailOpen, Sparkles } from 'lucide-react';
import { getPrivateLetterContent, ROCKY_WATERMARK } from '../data/specialChapters';

interface GalaxyLetterSceneProps {
  recipientName: string;
  reducedMotion: boolean;
  onBack: () => void;
  onEnter2027: () => void;
}

export function GalaxyLetterScene({
  recipientName,
  reducedMotion,
  onBack,
  onEnter2027,
}: GalaxyLetterSceneProps) {
  const letter = useMemo(
    () => getPrivateLetterContent(recipientName),
    [recipientName]
  );

  const fullBody = useMemo(
    () => letter.bodyParagraphs.join('\n\n'),
    [letter.bodyParagraphs]
  );

  const [opened, setOpened] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const isComplete = visibleCount >= fullBody.length;

  useEffect(() => {
    if (!opened) return;
    if (reducedMotion) {
      setVisibleCount(fullBody.length);
      return;
    }
    if (visibleCount >= fullBody.length) return;

    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 3, fullBody.length));
    }, 22);
    return () => window.clearTimeout(timer);
  }, [opened, reducedMotion, visibleCount, fullBody.length]);

  const handleOpen = () => {
    setOpened(true);
    if (reducedMotion) setVisibleCount(fullBody.length);
  };

  const handleSkip = () => {
    setVisibleCount(fullBody.length);
  };

  return (
    <main className="screen-stage galaxy-letter-stage">
      <section className="letter-shell" aria-labelledby="galaxy-letter-heading">
        <div className="progress-badge galaxy-badge">
          <MailOpen size={15} aria-hidden="true" />
          <span>Galaxy Heartfelt Letter</span>
        </div>

        {!opened ? (
          <>
            <h1 id="galaxy-letter-heading" className="galaxy-prompt-title">
              A Stardust Letter for You
            </h1>
            <button
              id="open-envelope-btn"
              type="button"
              className="envelope-btn galaxy-envelope"
              onClick={handleOpen}
              aria-label="Tap to open the stardust envelope"
            >
              <div className="envelope-body">
                <div className="envelope-flap" />
                <div className="wax-seal" aria-hidden="true">
                  ✦
                </div>
                <span className="envelope-prompt pulse-text">Tap to Open</span>
              </div>
            </button>

            <button
              id="letter-back-btn"
              type="button"
              className="btn-finale-ghost"
              onClick={onBack}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back
            </button>
          </>
        ) : (
          <>
            <article
              className="letter-paper calligraphic-letter"
              onClick={isComplete ? undefined : handleSkip}
              title={isComplete ? undefined : 'Tap to reveal full letter'}
            >
              <h1
                id="galaxy-letter-heading"
                style={{
                  position: 'absolute',
                  width: 1,
                  height: 1,
                  overflow: 'hidden',
                  clip: 'rect(0,0,0,0)',
                }}
              >
                Heartfelt Letter
              </h1>

              <p className="calligraphic-salutation">{letter.salutation}</p>

              <p className="calligraphic-body">
                {fullBody.slice(0, visibleCount)}
                {!isComplete && (
                  <span aria-hidden="true" className="ink-cursor">
                    |
                  </span>
                )}
              </p>

              {isComplete && (
                <div className="calligraphic-signoff-wrap">
                  <p className="calligraphic-signoff">{letter.signOff}</p>
                  <p className="calligraphic-sender">{letter.senderName}</p>
                </div>
              )}
            </article>

            <div className="letter-actions">
              <button
                id="letter-back-btn"
                type="button"
                className="btn-finale-ghost"
                onClick={onBack}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Back
              </button>

              {!isComplete && (
                <button
                  id="skip-letter-btn"
                  type="button"
                  className="btn-finale-ghost"
                  onClick={handleSkip}
                >
                  <FastForward size={16} aria-hidden="true" />
                  Skip Animation
                </button>
              )}

              <button
                id="letter-next-btn"
                type="button"
                className="btn-primary"
                onClick={onEnter2027}
              >
                <Sparkles size={17} aria-hidden="true" />
                Enter to 2027
              </button>
            </div>
          </>
        )}

        <p className="rocky-watermark">{ROCKY_WATERMARK}</p>
      </section>
    </main>
  );
}
