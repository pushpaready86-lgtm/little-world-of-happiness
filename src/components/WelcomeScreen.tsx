import { Sparkles } from 'lucide-react';
import { SITE_COPY } from '../data/copy';

interface WelcomeScreenProps {
  onEnter: () => void;
}

export function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  return (
    <main className="screen-stage">
      <section className="welcome-card" aria-labelledby="welcome-heading">
        <span className="welcome-year-hint">New Year 2027</span>
        <h1 id="welcome-heading" className="welcome-title">
          {SITE_COPY.title}
        </h1>
        <p className="welcome-subtitle">{SITE_COPY.subtitle}</p>
        <button
          id="enter-world-btn"
          type="button"
          className="btn-primary"
          onClick={onEnter}
        >
          <Sparkles size={18} aria-hidden="true" />
          {SITE_COPY.enterCta}
        </button>
      </section>
    </main>
  );
}
