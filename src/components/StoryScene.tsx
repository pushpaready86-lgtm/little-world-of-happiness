import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import type { GeneralThemePalette, SceneItem } from '../types';
import { ROCKY_WATERMARK } from '../data/specialChapters';
import { STATION_BACKGROUNDS } from '../scene3D/TrainJourneyScene';
import { StationRevealFX } from './StationRevealFX';

interface StorySceneProps {
  scenes: readonly SceneItem[];
  currentIndex: number;
  recipientName: string;
  sectionLabel: string;
  nextFinalLabel: string;
  isSpecialBranch: boolean;
  generalTheme?: GeneralThemePalette;
  reducedMotion?: boolean;
  onSelectIndex: (index: number) => void;
  onBack: () => void;
  onNext: () => void;
}

const POSE_SRC = {
  wave: '/assets/avatar/charan-wave.jpg',
  smile: '/assets/avatar/charan-smile.jpg',
  heart: '/assets/avatar/charan-heart.jpg',
  peace: '/assets/avatar/charan-peace.jpg',
  dreamy: '/assets/avatar/charan-dreamy.jpg',
};

const GENERAL_BACKGROUNDS = [
  '/assets/backgrounds/welcome-sky.jpg',
  '/assets/backgrounds/garden-day.jpg',
  '/assets/backgrounds/station-lanterns.jpg',
  '/assets/backgrounds/station-lakeside.jpg',
  '/assets/backgrounds/station-aurora.jpg',
  '/assets/backgrounds/garden-night.jpg',
];

export function StoryScene({
  scenes,
  currentIndex,
  recipientName,
  sectionLabel,
  nextFinalLabel,
  isSpecialBranch,
  generalTheme,
  reducedMotion = false,
  onSelectIndex,
  onBack,
  onNext,
}: StorySceneProps) {
  const safeIndex = Math.max(0, Math.min(currentIndex, scenes.length - 1));
  const scene = scenes[safeIndex];
  const isLast = safeIndex === scenes.length - 1;

  const bgUrl = isSpecialBranch
    ? STATION_BACKGROUNDS[scene.id] ?? '/assets/backgrounds/garden-day.jpg'
    : GENERAL_BACKGROUNDS[safeIndex] ?? '/assets/backgrounds/welcome-sky.jpg';

  return (
    <main className="cinema-screen">
      <div
        key={`bg-${isSpecialBranch ? 's' : 'g'}-${scene.id}`}
        className="cinema-bg station-crossfade"
        style={{ backgroundImage: `url(${bgUrl})` }}
        aria-hidden="true"
      />
      <div className="cinema-vignette story-read" aria-hidden="true" />

      {/* Live animated unique station reveal effect directly on the canvas! */}
      {isSpecialBranch && (
        <StationRevealFX
          mechanic={scene.revealMechanic}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Top progress header — clean & minimal */}
      <header className="cinema-progress-top">
        <div className="cinema-progress-label" aria-live="polite">
          {sectionLabel} {scene.numberLabel} of 0{scenes.length}
          {scene.revealLabel ? ` • ${scene.revealLabel}` : ''}
          {!isSpecialBranch && generalTheme ? ` • ${generalTheme.name}` : ''}
        </div>
        <nav className="progress-dots" aria-label="Progress">
          {scenes.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`progress-dot ${
                idx === safeIndex ? 'active' : idx < safeIndex ? 'done' : ''
              }`}
              onClick={() => onSelectIndex(idx)}
              aria-label={`Go to ${sectionLabel} ${idx + 1}`}
              aria-current={idx === safeIndex ? 'step' : undefined}
            />
          ))}
        </nav>
      </header>

      {/* Seamless blended Charan figure in the scene (never inside a card box!) */}
      <div
        key={`charan-${scene.pose}-${scene.id}`}
        className="integrated-charan station-side"
        aria-hidden="true"
      >
        <img src={POSE_SRC[scene.pose]} alt="" />
      </div>

      {/* Airy frameless bottom story strip — art & reveal FX stay unobstructed */}
      <section
        key={`copy-${scene.id}`}
        className="frameless-story-strip"
        aria-labelledby="scene-heading"
      >
        <h1 id="scene-heading" className="story-strip-title">
          {scene.title}
        </h1>
        <p className="story-strip-body">{scene.getBody(recipientName)}</p>

        <div className="story-strip-nav">
          <button
            id="scene-back-btn"
            type="button"
            className="btn-glass-subtle"
            onClick={onBack}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back
          </button>

          <button
            id="scene-next-btn"
            type="button"
            className="btn-gold-glass"
            onClick={onNext}
          >
            {isLast ? nextFinalLabel : 'Next'}
            {isLast ? (
              <Sparkles size={17} aria-hidden="true" />
            ) : (
              <ArrowRight size={17} aria-hidden="true" />
            )}
          </button>
        </div>

        {isSpecialBranch && (
          <p className="rocky-watermark">{ROCKY_WATERMARK}</p>
        )}
      </section>
    </main>
  );
}
