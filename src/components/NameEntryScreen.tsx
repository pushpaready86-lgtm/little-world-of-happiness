import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_COPY } from '../data/copy';
import { validateRecipientName } from '../data/nameRules';

interface NameEntryScreenProps {
  onSubmitName: (displayName: string) => void;
}

export function NameEntryScreen({ onSubmitName }: NameEntryScreenProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateRecipientName(value);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    setError(null);
    onSubmitName(result.displayName);
  };

  return (
    <main className="cinema-screen">
      <div
        className="cinema-bg gentle-blur"
        style={{ backgroundImage: 'url(/assets/backgrounds/doors-courtyard.jpg)' }}
        aria-hidden="true"
      />
      <div className="cinema-vignette" aria-hidden="true" />

      <div className="integrated-charan name-host" aria-hidden="true">
        <img src="/assets/avatar/charan-smile.jpg" alt="" />
      </div>

      {/* Open-air floating prompt — NO heavy modal box */}
      <section className="open-air-name-wrap" aria-labelledby="name-entry-heading">
        <span className="cinema-eyebrow">Please enter your name</span>
        <h1 id="name-entry-heading" className="cinema-hero-title sm">
          {SITE_COPY.namePrompt}
        </h1>

        <form className="open-air-form" onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="visitor-name-input"
            style={{
              position: 'absolute',
              width: 1,
              height: 1,
              overflow: 'hidden',
              clip: 'rect(0,0,0,0)',
            }}
          >
            Your name
          </label>
          <input
            id="visitor-name-input"
            type="text"
            className="open-air-input"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder={SITE_COPY.namePlaceholder}
            autoComplete="off"
            autoFocus
            maxLength={60}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'name-error-msg' : undefined}
          />
          <button id="continue-name-btn" type="submit" className="btn-gold-glass">
            {SITE_COPY.continueCta}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>

        {error && (
          <p id="name-error-msg" className="open-air-error" role="alert">
            {error}
          </p>
        )}

        <p className="open-air-privacy">
          Kept in memory only — never saved, tracked, or sent anywhere.
        </p>
      </section>
    </main>
  );
}
