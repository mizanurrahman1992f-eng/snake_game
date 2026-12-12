class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(value: boolean) {
    this.enabled = value;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playStart() {
    this.playTone(330, 0.07, 'square', 0.07, 0);
    this.playTone(440, 0.07, 'square', 0.07, 0.07);
    this.playTone(660, 0.12, 'square', 0.08, 0.14);
  }

  public playTurn() {
    this.playTone(180, 0.025, 'triangle', 0.035, 0);
  }

  public playEat() {
    this.playTone(523.25, 0.055, 'square', 0.07, 0);
    this.playTone(783.99, 0.085, 'square', 0.07, 0.05);
  }

  public playBonus() {
    this.playTone(587.33, 0.06, 'square', 0.08, 0);
    this.playTone(783.99, 0.06, 'square', 0.08, 0.06);
    this.playTone(1046.5, 0.12, 'square', 0.09, 0.12);
  }

  public playPause() {
    this.playTone(392, 0.05, 'square', 0.05, 0);
    this.playTone(293.66, 0.07, 'square', 0.05, 0.05);
  }

  public playLevelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, index) => {
      this.playTone(freq, 0.09, 'square', 0.08, index * 0.065);
    });
  }

  public playHighScore() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      this.playTone(freq, 0.11, 'square', 0.08, index * 0.085);
    });
  }

  public playGameOver() {
    this.playTone(349.23, 0.12, 'sawtooth', 0.07, 0, 260);
    this.playTone(261.63, 0.14, 'sawtooth', 0.07, 0.12, 196);
    this.playTone(164.81, 0.28, 'sawtooth', 0.08, 0.26, 98);
  }
}

export const soundEngine = new RetroSoundEngine();
