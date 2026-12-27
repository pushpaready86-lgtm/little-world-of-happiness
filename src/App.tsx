import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  DoorOpen,
  FastForward,
  MailOpen,
  RotateCcw,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import type { Branch } from './types';
import { normalizeName, selectBranch, validateRecipientName } from './data/nameRules';
import {
  SPECIAL_CHAPTERS,
  ROCKY_WATERMARK,
  getPrivateLetterContent,
} from './data/specialChapters';
import { GENERAL_SCENES } from './data/generalScenes';
import { getGeneralThemeForName } from './data/generalThemes';
import { musicEngine } from './utils/musicEngine';
import { MusicControls } from './components/MusicControls';
import { RockySignatureSVG } from './components/RockySignatureSVG';
import { WorldCanvas3D } from './r3f/WorldCanvas3D';
import { DoorsCourtyard3D } from './r3f/DoorsCourtyard3D';
import { SpaceToStation3D } from './r3f/SpaceToStation3D';
import { TrackJourney3D } from './r3f/TrackJourney3D';
import { CarToFlightGalaxy3D } from './r3f/CarToFlightGalaxy3D';
import { GeneralWorld3D } from './r3f/GeneralWorld3D';
import { Finale3D } from './r3f/Finale3D';

type AppPhase =
  | 'doors'
  | 'name-entry'
  | 'space-station'
  | 'train-travel'
  | 'story'
  | 'car-flight'
  | 'letter'
  | 'finale';

export function App() {
  const [phase, setPhase] = useState<AppPhase>('doors');
  const [doorsOpening, setDoorsOpening] = useState(false);

  // Visitor name strictly in React memory (never persisted or sent anywhere)
  const [recipientName, setRecipientName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [branch, setBranch] = useState<Branch>('general');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);

  const [letterOpened, setLetterOpened] = useState(false);
  const [letterChars, setLetterChars] = useState(0);

  const [isMuted, setIsMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const generalTheme = useMemo(
    () =>
      branch === 'general'
        ? getGeneralThemeForName(recipientName || 'friend')
        : undefined,
    [branch, recipientName]
  );

  const letterData = useMemo(
    () => getPrivateLetterContent(recipientName || 'Friend'),
    [recipientName]
  );
  const fullLetterBody = useMemo(
    () => letterData.bodyParagraphs.join('\n\n'),
    [letterData.bodyParagraphs]
  );
  const isLetterComplete = letterChars >= fullLetterBody.length;

  const startLetterReveal = useCallback(() => {
    setLetterOpened(true);
    if (reducedMotion) {
      setLetterChars(fullLetterBody.length);
      return;
    }
    setLetterChars(0);
    let count = 0;
    const id = window.setInterval(() => {
      count += 4;
      if (count >= fullLetterBody.length) {
        setLetterChars(fullLetterBody.length);
        window.clearInterval(id);
      } else {
        setLetterChars(count);
      }
    }, 26);
  }, [fullLetterBody.length, reducedMotion]);

  const handleOpenDoors = () => {
    musicEngine.start();
    musicEngine.setMuted(isMuted);
    setDoorsOpening(true);
  };

  const handleDoorsOpened = useCallback(() => {
    setPhase('name-entry');
  }, []);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (!musicEngine.hasStarted() && !next) musicEngine.start();
    musicEngine.setMuted(next);
  };

  const handleSubmitName = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = validateRecipientName(nameInput);
    if (!res.valid) {
      setNameError(res.error);
      return;
    }
    const chosen = selectBranch(normalizeName(res.displayName));
    setNameError(null);
    setRecipientName(res.displayName);
    setBranch(chosen);
    setSceneIndex(0);
    setLetterOpened(false);
    setLetterChars(0);
    if (chosen === 'special') {
      setPhase('space-station');
    } else {
      setPhase('story');
    }
  };

  const handleWatchAgain = () => {
    setRecipientName('');
    setNameInput('');
    setNameError(null);
    setBranch('general');
    setSceneIndex(0);
    setDoorsOpening(false);
    setLetterOpened(false);
    setLetterChars(0);
    setPhase('doors');
  };

  const handleExploreWorld = () => {
    setSceneIndex(0);
    if (branch === 'special') {
      setPhase('train-travel');
    } else {
      setPhase('story');
    }
  };

  const activeSpecialStation = SPECIAL_CHAPTERS[sceneIndex];
  const activeGeneralScene = GENERAL_SCENES[sceneIndex];

  return (
    <div
      className={`relative min-h-dvh w-full overflow-x-hidden select-none text-amber-50 ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      {/* Unified Real-Time Three.js / React Three Fiber 3D World */}
      <WorldCanvas3D reducedMotion={reducedMotion}>
        {(phase === 'doors' || phase === 'name-entry') && (
          <DoorsCourtyard3D
            doorsOpening={doorsOpening}
            inNameEntry={phase === 'name-entry'}
            onDoorsOpened={handleDoorsOpened}
          />
        )}

        {phase === 'space-station' && branch === 'special' && (
          <SpaceToStation3D reducedMotion={reducedMotion} />
        )}

        {(phase === 'train-travel' || phase === 'story') &&
          branch === 'special' && (
            <TrackJourney3D
              station={activeSpecialStation}
              isTraveling={phase === 'train-travel'}
              reducedMotion={reducedMotion}
              onArrived={() => setPhase('story')}
            />
          )}

        {phase === 'story' && branch === 'general' && generalTheme && (
          <GeneralWorld3D
            pose={activeGeneralScene.pose}
            theme={generalTheme}
          />
        )}

        {(phase === 'car-flight' || phase === 'letter') &&
          branch === 'special' && (
            <CarToFlightGalaxy3D
              reducedMotion={reducedMotion}
              isLetterMode={phase === 'letter'}
              onComplete={() => setPhase('letter')}
            />
          )}

        {phase === 'finale' && (
          <Finale3D
            replaySeed={replaySeed}
            skyHex={
              generalTheme
                ? `#${generalTheme.skyTop.toString(16).padStart(6, '0')}`
                : '#09061d'
            }
            reducedMotion={reducedMotion}
          />
        )}
      </WorldCanvas3D>

      {/* Always-visible Mute/Unmute and Calm/Motion Controls */}
      <MusicControls
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
        darkSurface
      />

      {/* Frameless UI Overlay Layer floating cleanly above the 3D World */}
      <main className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-between px-4 pb-6 pt-16 sm:px-8">
        {/* PHASE 1: Closed 3D Doors */}
        {phase === 'doors' && (
          <>
            <header className="text-center">
              <span className="inline-block text-xs font-extrabold uppercase tracking-[0.22em] text-amber-200 drop-shadow">
                New Year 2027 • 3D Interactive Film
              </span>
              <h1
                className="mt-1 text-3xl font-bold text-amber-50 sm:text-5xl"
                style={{
                  fontFamily: 'var(--font-display)',
                  textShadow: '0 4px 24px rgba(0,0,0,0.75)',
                }}
              >
                A Little World of Happiness
              </h1>
            </header>

            <div className="flex flex-col items-center gap-3 text-center">
              <p className="max-w-md text-sm font-semibold text-purple-100 drop-shadow sm:text-base">
                Charan is waiting beyond the golden doors…
              </p>
              <button
                id="enter-world-btn"
                type="button"
                className="btn-gold-glass"
                onClick={handleOpenDoors}
                disabled={doorsOpening}
              >
                <DoorOpen size={18} aria-hidden="true" />
                {doorsOpening ? 'Opening the Doors…' : 'Open the Doors'}
              </button>
            </div>
          </>
        )}

        {/* PHASE 2: Floating Glassmorphic Name Entry inside Courtyard */}
        {phase === 'name-entry' && (
          <section className="my-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl border border-amber-200/40 bg-slate-950/45 p-6 text-center shadow-2xl backdrop-blur-md">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
              Please enter your name
            </span>
            <h1
              className="text-2xl font-bold text-white sm:text-3xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              What should I call you?
            </h1>

            <form
              onSubmit={handleSubmitName}
              className="mt-2 flex w-full flex-col gap-3"
              noValidate
            >
              <input
                id="visitor-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="Type your name…"
                autoFocus
                autoComplete="off"
                maxLength={60}
                className="open-air-input mx-auto w-full"
              />
              {nameError && (
                <p
                  id="name-error-msg"
                  role="alert"
                  className="text-sm font-bold text-rose-200"
                >
                  {nameError}
                </p>
              )}
              <button
                id="continue-name-btn"
                type="submit"
                className="btn-gold-glass mx-auto"
              >
                Continue
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>

            <p className="text-xs text-purple-100/80">
              Kept in memory only — never saved, tracked, or sent anywhere.
            </p>
          </section>
        )}

        {/* PHASE 3: Space Zoom to Magical 3D Railway Station */}
        {phase === 'space-station' && branch === 'special' && (
          <>
            <header className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
                Space → Station
              </span>
              <h1
                className="mt-1 text-2xl font-bold text-white sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Hey, {recipientName}!
              </h1>
            </header>

            <div className="flex flex-col items-center gap-3 text-center">
              <p className="max-w-md text-sm font-semibold text-purple-100 drop-shadow sm:text-base">
                The Starlight Express has arrived. Ready to board with Charan?
              </p>
              <button
                id="board-train-btn"
                type="button"
                className="btn-gold-glass"
                onClick={() => setPhase('train-travel')}
              >
                <TrainFront size={18} aria-hidden="true" />
                Board the Express
              </button>
            </div>
          </>
        )}

        {/* PHASE 4A: 3D Train Travelling Along One of 6 Unique Curved Tracks */}
        {phase === 'train-travel' && branch === 'special' && (
          <>
            <header className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
                Track {activeSpecialStation.numberLabel} of 06 •{' '}
                {activeSpecialStation.trackName}
              </span>
              <h1
                className="mt-1 text-2xl font-bold text-white sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {activeSpecialStation.title}
              </h1>
            </header>

            <div className="flex flex-col items-center gap-2">
              <p className="text-sm text-purple-100/90 drop-shadow">
                Riding the glowing 3D curved track…
              </p>
              <button
                id="arrive-station-btn"
                type="button"
                className="btn-glass-subtle"
                onClick={() => setPhase('story')}
              >
                Arrive Now
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {/* PHASE 4B: Special Station Reveal (6 chapters + watermark) */}
        {phase === 'story' && branch === 'special' && (
          <>
            <header className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
                Station {activeSpecialStation.numberLabel} of 06 •{' '}
                {activeSpecialStation.revealLabel}
              </span>
            </header>

            <section className="frameless-story-strip">
              <h1 className="story-strip-title">
                {activeSpecialStation.title}
              </h1>
              <p className="story-strip-body">
                {activeSpecialStation.getBody(recipientName)}
              </p>
              <div className="story-strip-nav">
                <button
                  id="scene-back-btn"
                  type="button"
                  className="btn-glass-subtle"
                  onClick={() => {
                    if (sceneIndex === 0) {
                      setPhase('space-station');
                    } else {
                      setSceneIndex((i) => i - 1);
                    }
                  }}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back
                </button>
                <button
                  id="scene-next-btn"
                  type="button"
                  className="btn-gold-glass"
                  onClick={() => {
                    if (sceneIndex < SPECIAL_CHAPTERS.length - 1) {
                      setSceneIndex((i) => i + 1);
                      setPhase('train-travel');
                    } else {
                      setPhase('car-flight');
                    }
                  }}
                >
                  {sceneIndex < SPECIAL_CHAPTERS.length - 1
                    ? 'Next Station'
                    : 'Board Skyway Car'}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
              <p className="rocky-watermark">{ROCKY_WATERMARK}</p>
            </section>
          </>
        )}

        {/* GENERAL BRANCH: Name-Seeded 3D Moments (Zero private content) */}
        {phase === 'story' && branch === 'general' && generalTheme && (
          <>
            <header className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
                Moment {activeGeneralScene.numberLabel} of 06 •{' '}
                {generalTheme.name}
              </span>
            </header>

            <section className="frameless-story-strip">
              <h1 className="story-strip-title">{activeGeneralScene.title}</h1>
              <p className="story-strip-body">
                {activeGeneralScene.getBody(recipientName)}
              </p>
              <div className="story-strip-nav">
                <button
                  id="scene-back-btn"
                  type="button"
                  className="btn-glass-subtle"
                  disabled={sceneIndex === 0}
                  onClick={() => setSceneIndex((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back
                </button>
                <button
                  id="scene-next-btn"
                  type="button"
                  className="btn-gold-glass"
                  onClick={() => {
                    if (sceneIndex < GENERAL_SCENES.length - 1) {
                      setSceneIndex((i) => i + 1);
                    } else {
                      setPhase('finale');
                    }
                  }}
                >
                  {sceneIndex < GENERAL_SCENES.length - 1
                    ? 'Next'
                    : 'Enter to 2027'}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </section>
          </>
        )}

        {/* PHASE 5: Car -> Flight into Rotating 3D Galaxy */}
        {phase === 'car-flight' && branch === 'special' && (
          <>
            <header className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
                Car → Flight → 3D Galaxy
              </span>
              <h1
                className="mt-1 text-2xl font-bold text-white sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Soaring Into the Galaxy
              </h1>
            </header>

            <button
              id="open-galaxy-letter-btn"
              type="button"
              className="btn-gold-glass"
              onClick={() => setPhase('letter')}
            >
              <Sparkles size={17} aria-hidden="true" />
              Skip to Stardust Envelope
            </button>
          </>
        )}

        {/* PHASE 6: Galaxy Heartfelt Letter (Calligraphic Fonts) */}
        {phase === 'letter' && branch === 'special' && (
          <section className="letter-shell my-auto">
            <div className="progress-badge galaxy-badge">
              <MailOpen size={15} aria-hidden="true" />
              <span>Galaxy Heartfelt Letter</span>
            </div>

            {!letterOpened ? (
              <>
                <h1 className="galaxy-prompt-title">
                  A Stardust Envelope for You
                </h1>
                <button
                  id="open-envelope-btn"
                  type="button"
                  className="envelope-btn galaxy-envelope"
                  onClick={startLetterReveal}
                >
                  <div className="envelope-body">
                    <div className="envelope-flap" />
                    <div className="wax-seal">✦</div>
                    <span className="envelope-prompt pulse-text">
                      Tap to Open
                    </span>
                  </div>
                </button>
              </>
            ) : (
              <>
                <article
                  className="letter-paper calligraphic-letter"
                  onClick={() =>
                    !isLetterComplete && setLetterChars(fullLetterBody.length)
                  }
                >
                  <p className="calligraphic-salutation">
                    {letterData.salutation}
                  </p>
                  <p className="calligraphic-body">
                    {fullLetterBody.slice(0, letterChars)}
                    {!isLetterComplete && (
                      <span className="ink-cursor">|</span>
                    )}
                  </p>
                  {isLetterComplete && (
                    <div className="calligraphic-signoff-wrap">
                      <p className="calligraphic-signoff">
                        {letterData.signOff}
                      </p>
                      <p className="calligraphic-sender">
                        {letterData.senderName}
                      </p>
                    </div>
                  )}
                </article>

                <div className="letter-actions">
                  {!isLetterComplete && (
                    <button
                      id="skip-letter-btn"
                      type="button"
                      className="btn-glass-subtle"
                      onClick={() => setLetterChars(fullLetterBody.length)}
                    >
                      <FastForward size={16} aria-hidden="true" />
                      Skip Animation
                    </button>
                  )}
                  <button
                    id="letter-next-btn"
                    type="button"
                    className="btn-gold-glass"
                    onClick={() => setPhase('finale')}
                  >
                    <Sparkles size={17} aria-hidden="true" />
                    Enter to 2027
                  </button>
                </div>
              </>
            )}

            <p className="rocky-watermark">{ROCKY_WATERMARK}</p>
          </section>
        )}

        {/* PHASE 7: Grand 2027 3D Finale + Live Rocky Pen Signature */}
        {phase === 'finale' && (
          <>
            <div />
            <section className="frameless-finale-content">
              <h1 className="finale-heading mt-28 sm:mt-36">
                HAPPY NEW YEAR 2027!
              </h1>

              {branch === 'special' ? (
                <>
                  <p className="finale-to">
                    To My Best Friend, {recipientName}
                  </p>
                  <p className="finale-forever">Forever My Best Friend.</p>
                  <p className="finale-wish">
                    May your life always be filled with happiness, beautiful
                    dreams and endless smiles.
                  </p>
                </>
              ) : (
                <>
                  <p className="finale-to">
                    Warmest New Year Wishes, {recipientName}!
                  </p>
                  <p className="finale-wish">
                    May 2027 fill your life with happiness, beautiful dreams,
                    peace, and endless smiles.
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
                  onClick={handleWatchAgain}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Watch Again
                </button>
                <button
                  id="explore-world-btn"
                  type="button"
                  className="btn-glass-subtle"
                  onClick={handleExploreWorld}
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
          </>
        )}
      </main>
    </div>
  );
}

export default App;
