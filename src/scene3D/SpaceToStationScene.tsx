import { useEffect, useState } from 'react';
import { TrainFront } from 'lucide-react';

interface SpaceToStationSceneProps {
  recipientName: string;
  reducedMotion: boolean;
  onContinue: () => void;
}

export function SpaceToStationScene({
  recipientName,
  reducedMotion,
  onContinue,
}: SpaceToStationSceneProps) {
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setArrived(true), reducedMotion ? 200 : 1800);
    return () => window.clearTimeout(t);
  }, [reducedMotion]);

  return (
    <main className="cinema-screen">
      <div
        className="cinema-bg slow-zoom"
        style={{ backgroundImage: 'url(/assets/backgrounds/station-platform.jpg)' }}
        aria-hidden="true"
      />
      <div className="steam-drift-layer" aria-hidden="true" />
      <div className="cinema-vignette soft" aria-hidden="true" />

      <header className="cinema-top-header">
        <span className="cinema-eyebrow">Starlight Express</span>
        <h1 className="cinema-hero-title sm">The Magical Station</h1>
      </header>

      <div className="integrated-charan platform-stand" aria-hidden="true">
        <img src="/assets/avatar/charan-smile.jpg" alt="" />
      </div>

      <div className="cinema-bottom-bar">
        <p className="cinema-caption-line">
          {recipientName}, our six-station journey is ready to depart.
        </p>
        <button
          id="board-train-btn"
          type="button"
          className="btn-gold-glass"
          onClick={onContinue}
        >
          <TrainFront size={18} aria-hidden="true" />
          {arrived ? 'Board the Express' : 'Skip to Train'}
        </button>
      </div>
    </main>
  );
}
