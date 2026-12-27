import { ArrowRight } from 'lucide-react';
import { SITE_COPY } from '../data/copy';

interface CharacterWelcomeProps {
  recipientName: string;
  onBegin: () => void;
}

export function CharacterWelcome({ recipientName, onBegin }: CharacterWelcomeProps) {
  return (
    <main className="cinema-screen">
      <div
        className="cinema-bg slow-zoom"
        style={{ backgroundImage: 'url(/assets/backgrounds/garden-day.jpg)' }}
        aria-hidden="true"
      />
      <div className="cinema-vignette soft" aria-hidden="true" />

      <div className="integrated-charan welcome-host" aria-hidden="true">
        <img src="/assets/avatar/charan-wave.jpg" alt="" />
      </div>

      <section className="cinema-bottom-bar spacious" aria-labelledby="char-welcome-heading">
        <h1 id="char-welcome-heading" className="cinema-hero-title">
          {SITE_COPY.welcomeGreetingPrefix} {recipientName}!
        </h1>
        <p className="cinema-hand-line">{SITE_COPY.welcomeMessage}</p>
        <p className="cinema-caption-line">— From Charan</p>
        <button
          id="begin-journey-btn"
          type="button"
          className="btn-gold-glass"
          onClick={onBegin}
        >
          {SITE_COPY.beginStoryCta}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
