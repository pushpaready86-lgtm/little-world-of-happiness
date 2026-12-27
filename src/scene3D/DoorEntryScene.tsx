import { useState } from 'react';
import { DoorOpen } from 'lucide-react';

interface DoorEntrySceneProps {
  reducedMotion: boolean;
  onEnter: () => void;
}

export function DoorEntryScene({ reducedMotion, onEnter }: DoorEntrySceneProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(onEnter, reducedMotion ? 160 : 1200);
  };

  return (
    <main className={`cinema-screen ${opening ? 'doors-push-in' : ''}`}>
      <div
        className={`cinema-bg ${opening ? 'zooming' : ''}`}
        style={{ backgroundImage: 'url(/assets/backgrounds/doors-courtyard.jpg)' }}
        aria-hidden="true"
      />
      <div className={`door-light-beam ${opening ? 'burst' : ''}`} aria-hidden="true" />
      <div className="cinema-vignette" aria-hidden="true" />

      {/* Top frameless title typography — NEVER covers the doors! */}
      <header className="cinema-top-header">
        <span className="cinema-eyebrow">New Year 2027</span>
        <h1 className="cinema-hero-title">A Little World of Happiness</h1>
      </header>

      {/* Charan seamlessly integrated into the scene (no card box!) walking toward the doors */}
      <div className={`integrated-charan door-walker ${opening ? 'walk-in' : ''}`} aria-hidden="true">
        <img src="/assets/avatar/charan-wave.jpg" alt="" />
      </div>

      {/* Bottom sleek floating action — zero boxy popup modal */}
      <div className="cinema-bottom-bar">
        <p className="cinema-caption-line">
          A magical little surprise waits beyond these golden doors…
        </p>
        <button
          id="enter-world-btn"
          type="button"
          className="btn-gold-glass"
          onClick={handleOpen}
          disabled={opening}
        >
          <DoorOpen size={18} aria-hidden="true" />
          {opening ? 'Stepping Inside…' : 'Open the Doors'}
        </button>
      </div>
    </main>
  );
}
