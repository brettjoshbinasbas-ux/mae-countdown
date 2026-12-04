/**
 * Ambient Lo-Fi Synthesizer & Web Audio Engine
 * Generates warm, calming, melodic music-box tones and real-time interactive game SFX.
 */

class AmbientMusicSynth {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timer: number | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private volume = 0.5;

  public readonly notes: Record<string, number> = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.00,
    A4: 440.00,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    G5: 783.99,
    A5: 880.00,
  };

  private scale = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25  // E5
  ];

  public initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public playTone(freq: number, duration: number = 2.0, type: OscillatorType = 'sine', filterCutoff = 1400) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterCutoff, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, this.ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + duration + 0.08);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  /**
   * Play interactive musical note for the Musical Game / Piano
   */
  public playMusicalNote(freq: number, duration = 0.8) {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      // Lush synth: triangle wave with warm harmonic resonance
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, this.ctx.currentTime);
      filter.Q.setValueAtTime(3, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.35, this.ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + duration + 0.05);
    } catch {}
  }

  /**
   * Cute animated sound effect for Femboy Clicker Game
   */
  public playCuteTap(pitchMultiplier = 1.0) {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const baseFreq = (450 + Math.random() * 120) * pitchMultiplier;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, this.ctx.currentTime + 0.07);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + 0.13);
    } catch {}
  }

  /**
   * Sound effect for combo milestones or special powerups
   */
  public playComboChime(comboLevel: number) {
    this.initContext();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    const pitch = notes[Math.min(notes.length - 1, Math.floor(comboLevel / 5))];
    this.playMusicalNote(pitch, 0.4);
  }

  public start() {
    if (this.isPlaying) return;
    this.initContext();
    this.isPlaying = true;

    let step = 0;
    const melodyPattern = [0, 2, 4, 7, 5, 3, 2, 0, 4, 5, 7, 6, 4, 2, 3, 0];

    const tick = () => {
      if (!this.isPlaying) return;
      const noteIdx = melodyPattern[step % melodyPattern.length];
      const freq = this.scale[noteIdx % this.scale.length];
      this.playTone(freq, 2.2);

      if (step % 4 === 0) {
        const harmonyFreq = this.scale[(noteIdx + 2) % this.scale.length] * 0.5;
        this.playTone(harmonyFreq, 3.0);
      }

      step++;
      const nextDelay = 800 + Math.random() * 400;
      this.timer = window.setTimeout(tick, nextDelay);
    };

    tick();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public get playing(): boolean {
    return this.isPlaying;
  }
}

export const ambientMusicSynth = new AmbientMusicSynth();
