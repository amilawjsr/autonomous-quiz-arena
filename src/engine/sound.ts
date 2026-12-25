// Crisp arcade & quiz sound synthesizer using Web Audio API
class QuizSoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    vol = 0.09,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(50, endFreq), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  playTap() {
    this.tone(540, 0.06, 'sine', 0.05, 0, 680);
  }

  playCorrect(streak = 1) {
    const boost = Math.min(streak, 8) * 28;
    this.tone(523 + boost, 0.11, 'triangle', 0.1, 0);
    this.tone(659 + boost, 0.12, 'triangle', 0.1, 0.07);
    this.tone(784 + boost, 0.22, 'sine', 0.11, 0.14);
  }

  playWrong() {
    this.tone(240, 0.16, 'sawtooth', 0.07, 0, 175);
    this.tone(175, 0.22, 'sawtooth', 0.07, 0.11, 130);
  }

  playTick(urgent = false) {
    this.tone(urgent ? 920 : 640, 0.045, 'square', urgent ? 0.05 : 0.025);
  }

  playOpponentAnswer() {
    this.tone(420, 0.07, 'sine', 0.04, 0, 500);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      this.tone(f, 0.34, 'triangle', 0.1, i * 0.085)
    );
  }

  playAward() {
    [659.25, 880, 1174.66, 1567.98].forEach((f, i) =>
      this.tone(f, 0.26, 'sine', 0.09, i * 0.07)
    );
  }
}

export const quizSound = new QuizSoundEngine();
