import { Volume2, VolumeX, Sparkles } from 'lucide-react';

interface MusicControlsProps {
  isMuted: boolean;
  onToggleMute: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  darkSurface?: boolean;
}

export function MusicControls({
  isMuted,
  onToggleMute,
  reducedMotion,
  onToggleReducedMotion,
  darkSurface = false,
}: MusicControlsProps) {
  const pillClass = `icon-pill-btn ${darkSurface ? 'dark' : ''}`;

  return (
    <div className="top-controls" role="region" aria-label="Sound and motion controls">
      <button
        id="toggle-motion-btn"
        type="button"
        className={pillClass}
        onClick={onToggleReducedMotion}
        aria-pressed={reducedMotion}
        title={reducedMotion ? 'Enable full animations' : 'Soften animations'}
      >
        <Sparkles size={16} aria-hidden="true" />
        <span>{reducedMotion ? 'Calm' : 'Motion'}</span>
      </button>
      <button
        id="toggle-audio-btn"
        type="button"
        className={pillClass}
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
        title={isMuted ? 'Unmute music' : 'Mute music'}
      >
        {isMuted ? (
          <VolumeX size={18} aria-hidden="true" />
        ) : (
          <Volume2 size={18} aria-hidden="true" />
        )}
        <span>{isMuted ? 'Muted' : 'Music'}</span>
      </button>
    </div>
  );
}
