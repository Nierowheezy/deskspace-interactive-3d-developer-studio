// Zero-dependency procedural Web Audio synthesizer for tactile studio interactions & ambient soundscapes

class StudioAudioEngine {
  private ctx: AudioContext | null = null;

  // Rain ambience nodes
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private isRainActive = false;
  private rainWanted = false;

  // Urban city soundscape nodes (distant traffic + gentle breeze + occasional bird chirps)
  private cityGain: GainNode | null = null;
  private citySource: AudioBufferSourceNode | null = null;
  private cityLfo: OscillatorNode | null = null;
  private chirpTimerId: number | null = null;
  private isCityActive = false;
  private cityWanted = false;
  private cityIntensity = 1;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(enabled: boolean): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Re-sync ambient beds once AudioContext is unlocked
    if (this.rainWanted && !this.isRainActive) {
      this.setRainAmbience(true, true);
    }
    if (this.cityWanted && !this.isCityActive) {
      this.setCityAmbience(true, true, this.cityIntensity);
    }
  }

  public playKeyClick(enabled: boolean, pitchOffset = 0, volumeScale = 1): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Mechanical switch tactile thock
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 165 + pitchOffset * 14 + (Math.random() * 18 - 9);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.032);

    oscGain.gain.setValueAtTime(0.085 * volumeScale, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    // Crisp bottom-out transient
    const bufferSize = Math.floor(ctx.sampleRate * 0.015);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1950 + Math.random() * 400;
    filter.Q.value = 1.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.065 * volumeScale, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  }

  public playSwitchClick(enabled: boolean, on = true): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(on ? 520 : 380, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 880 : 210, now + 0.028);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playCeramicClink(enabled: boolean): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [1180, 1790].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.035 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    });
  }

  public setRainAmbience(active: boolean, enabled: boolean): void {
    this.rainWanted = active && enabled;
    const shouldPlay = this.rainWanted;

    if (!shouldPlay) {
      if (this.rainGain && this.ctx) {
        this.rainGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      }
      this.isRainActive = false;
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.rainSource) {
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.05) * 0.22;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1150;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainSource = source;
      this.rainGain = gain;
    }

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0.045, ctx.currentTime, 0.4);
    }
    this.isRainActive = true;
  }

  private playDistantBirdChirp(): void {
    if (!this.isCityActive || !this.ctx || this.ctx.state !== 'running') return;
    if (this.cityIntensity < 0.35) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2850;
    filter.Q.value = 1.8;
    filter.connect(ctx.destination);

    // 2-syllable soft distant chirp
    const syllables = Math.random() > 0.4 ? 2 : 1;
    const basePitch = 2450 + Math.random() * 650;

    for (let s = 0; s < syllables; s++) {
      const start = now + s * (0.11 + Math.random() * 0.04);
      const dur = 0.075 + Math.random() * 0.035;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(basePitch, start);
      osc.frequency.exponentialRampToValueAtTime(
        basePitch * (s % 2 === 0 ? 1.24 : 0.92),
        start + dur * 0.7,
      );
      osc.frequency.exponentialRampToValueAtTime(basePitch * 1.05, start + dur);

      const peak = (0.007 + Math.random() * 0.004) * this.cityIntensity;
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(peak, start + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(env);
      env.connect(filter);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  private startChirpLoop(): void {
    if (this.chirpTimerId !== null || typeof window === 'undefined') return;
    const schedule = () => {
      const delay = 3600 + Math.random() * 5200;
      this.chirpTimerId = window.setTimeout(() => {
        this.chirpTimerId = null;
        if (!this.isCityActive) return;
        this.playDistantBirdChirp();
        schedule();
      }, delay);
    };
    schedule();
  }

  private stopChirpLoop(): void {
    if (this.chirpTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.chirpTimerId);
      this.chirpTimerId = null;
    }
  }

  /**
   * Subtle procedural ambient city soundscape (low distant traffic rumble + distant bird chirps).
   * Fades in gently after the OS boot sequence completes.
   */
  public setCityAmbience(active: boolean, enabled: boolean, intensityFactor = 1.0): void {
    this.cityWanted = active && enabled;
    this.cityIntensity = Math.max(0.2, Math.min(1.2, intensityFactor));

    if (!this.cityWanted) {
      if (this.cityGain && this.ctx) {
        this.cityGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.45);
      }
      this.isCityActive = false;
      this.stopChirpLoop();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.citySource) {
      // 4-second warm brown/pink noise loop sculpted into soft distant city traffic hum
      const length = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.018 * white) / 1.018;
        // Gentle slow amplitude modulation baked smoothly into buffer edges
        const swell = 0.85 + 0.15 * Math.sin((i / length) * Math.PI * 4);
        data[i] = lastOut * 1.45 * swell;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      // Distant muffled traffic lowpass (~260 Hz)
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 260;

      // Subtle mid-band warmth (~135 Hz) modulated gently by an LFO for passing cars
      const trafficPeak = ctx.createBiquadFilter();
      trafficPeak.type = 'peaking';
      trafficPeak.frequency.value = 135;
      trafficPeak.Q.value = 0.9;
      trafficPeak.gain.value = 3.5;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09; // ~11s slow distant traffic swell
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 65;
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      source.connect(lowpass);
      lowpass.connect(trafficPeak);
      trafficPeak.connect(gain);
      gain.connect(ctx.destination);

      source.start();
      lfo.start();

      this.citySource = source;
      this.cityLfo = lfo;
      this.cityGain = gain;
    }

    if (this.cityGain) {
      // Smooth post-boot fade-in (1.4s time constant)
      const targetLevel = 0.032 * this.cityIntensity;
      this.cityGain.gain.setTargetAtTime(targetLevel, ctx.currentTime, 1.4);
    }

    if (!this.isCityActive) {
      this.isCityActive = true;
      this.startChirpLoop();
    }
  }
}

export const studioAudio = new StudioAudioEngine();
