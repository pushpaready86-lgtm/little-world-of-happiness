/**
 * Gentle Web Audio API music-box / soft piano ambience generator.
 * Starts ONLY after an explicit user gesture and fails silently if unavailable.
 */

const CHORD_PROGRESSION = [
  // Fmaj7: F4, A4, C5, E5
  [349.23, 440.0, 523.25, 659.25],
  // Cmaj7: C4, E4, G4, B4
  [261.63, 329.63, 392.0, 493.88],
  // Dm7: D4, F4, A4, C5
  [293.66, 349.23, 440.0, 523.25],
  // Bbmaj7: Bb3, D4, F4, A4
  [233.08, 293.66, 349.23, 440.0],
];

class MusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private chordIndex = 0;
  private noteIndex = 0;
  private muted = false;
  private started = false;

  public start(): void {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.16;
      this.masterGain.connect(this.ctx.destination);

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }

      this.started = true;
      this.playNextNote();
      this.timerId = window.setInterval(() => {
        this.playNextNote();
      }, 900);
    } catch {
      // Remain silent if Web Audio fails or is blocked by the browser.
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.16, now, 0.12);
      if (!muted && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public hasStarted(): boolean {
    return this.started;
  }

  public stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.started = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private playNextNote(): void {
    if (!this.ctx || !this.masterGain || this.muted || document.hidden) return;
    try {
      const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
      const freq = chord[this.noteIndex % chord.length];
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const overtoneGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overtoneGain.gain.setValueAtTime(0.08, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.28, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 2.7);
      overtone.stop(now + 2.7);

      this.noteIndex += 1;
      if (this.noteIndex >= chord.length) {
        this.noteIndex = 0;
        this.chordIndex += 1;
      }
    } catch {
      // Remain silent on error
    }
  }
}

export const musicEngine = new MusicEngine();
