import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import type { SceneItem } from '../types';

interface TrainJourneySceneProps {
  station: SceneItem;
  reducedMotion: boolean;
  onArrive: () => void;
}

export const STATION_BACKGROUNDS: Record<number, string> = {
  1: '/assets/backgrounds/garden-day.jpg',
  2: '/assets/backgrounds/station-platform.jpg',
  3: '/assets/backgrounds/station-lanterns.jpg',
  4: '/assets/backgrounds/station-lakeside.jpg',
  5: '/assets/backgrounds/welcome-sky.jpg',
  6: '/assets/backgrounds/station-aurora.jpg',
};

export function TrainJourneyScene({
  station,
  reducedMotion,
  onArrive,
}: TrainJourneySceneProps) {
  useEffect(() => {
    const t = window.setTimeout(() => onArrive(), reducedMotion ? 600 : 2500);
    return () => window.clearTimeout(t);
  }, [onArrive, reducedMotion, station.id]);

  const bg = STATION_BACKGROUNDS[station.id] ?? '/assets/backgrounds/garden-day.jpg';

  return (
    <main className="cinema-screen">
      <div
        className={`cinema-bg glide-${station.trackDirection ?? 'left-to-right'}`}
        style={{ backgroundImage: `url(${bg})` }}
        aria-hidden="true"
      />
      <div className="speed-streaks" aria-hidden="true" />
      <div className="cinema-vignette soft" aria-hidden="true" />

      <header className="cinema-top-header">
        <span className="cinema-eyebrow">
          Next Stop • Station {station.numberLabel} of 06
        </span>
        <h1 className="cinema-hero-title sm">{station.trackName}</h1>
      </header>

      <div className="cinema-bottom-bar">
        <p className="cinema-caption-line">Approaching: {station.title}</p>
        <button
          id="arrive-station-btn"
          type="button"
          className="btn-gold-glass"
          onClick={onArrive}
        >
          Arrive Now
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </main>
  );
}
