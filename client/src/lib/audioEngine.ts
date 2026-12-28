export type SfxKind = 'dice' | 'crit' | 'hit' | 'spell' | 'quest';

class RealmForgeAudioEngine {
  private ctx: AudioContext | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceOsc: OscillatorNode | null = null;
  private musicEl: HTMLAudioElement | null = null;

  private ambienceVol = 0.25;
  private sfxVol = 0.6;
  private musicVol = 0.3;
  private muted = false;
  private ambienceActive = false;

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setVolumes(opts: { ambience?: number; sfx?: number; music?: number; muted?: boolean }) {
    if (opts.ambience !== undefined) this.ambienceVol = opts.ambience;
    if (opts.sfx !== undefined) this.sfxVol = opts.sfx;
    if (opts.music !== undefined) this.musicVol = opts.music;
    if (opts.muted !== undefined) this.muted = opts.muted;

    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        this.muted || !this.ambienceActive ? 0 : this.ambienceVol * 0.08,
        this.ctx.currentTime,
        0.1,
      );
    }
    if (this.musicEl) {
      this.musicEl.volume = this.muted ? 0 : this.musicVol;
    }
  }

  toggleAmbience(active: boolean) {
    this.ambienceActive = active;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (active && !this.ambienceOsc) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 58;
        filter.type = 'lowpass';
        filter.frequency.value = 180;
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        this.ambienceOsc = osc;
        this.ambienceGain = gain;
      }
      if (this.ambienceGain) {
        this.ambienceGain.gain.setTargetAtTime(
          this.muted || !active ? 0 : this.ambienceVol * 0.08,
          ctx.currentTime,
          0.2,
        );
      }
    } catch {
      // ignore audio restrictions
    }
  }

  setMusicUrl(url: string, play: boolean) {
    try {
      if (!url.trim()) {
        this.musicEl?.pause();
        this.musicEl = null;
        return;
      }
      if (!this.musicEl || this.musicEl.src !== url) {
        this.musicEl?.pause();
        this.musicEl = new Audio(url);
        this.musicEl.loop = true;
      }
      this.musicEl.volume = this.muted ? 0 : this.musicVol;
      if (play) {
        void this.musicEl.play().catch(() => {});
      } else {
        this.musicEl.pause();
      }
    } catch {
      // ignore
    }
  }

  playSfx(kind: SfxKind) {
    if (this.muted || this.sfxVol <= 0.01) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (kind === 'dice') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
        gain.gain.setValueAtTime(this.sfxVol * 0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      } else if (kind === 'crit') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(this.sfxVol * 0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      } else if (kind === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
        gain.gain.setValueAtTime(this.sfxVol * 0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      } else if (kind === 'spell') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
        gain.gain.setValueAtTime(this.sfxVol * 0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.1);
        gain.gain.setValueAtTime(this.sfxVol * 0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.42);
    } catch {
      // ignore
    }
  }
}

export const audioEngine = new RealmForgeAudioEngine();
