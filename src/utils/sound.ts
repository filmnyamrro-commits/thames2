// Synthesized Web Audio API sound effects & calm ambient gameplay soundtrack
// Zero external dependencies; instant response on click/tap.

class GameSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private ambientActive = false;
  private ambientTimerId: number | null = null;
  private ambientMasterGain: GainNode | null = null;
  private ambientStep = 0;
  private lastPrizeTimestamp = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAmbientLoopOnly();
    } else if (this.ambientActive) {
      this.beginAmbientLoop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      return null;
    }

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  /** Start calm, soothing ambient background music during active gameplay */
  public startCalmAmbient(): void {
    this.ambientActive = true;
    if (!this.enabled) return;
    this.beginAmbientLoop();
  }

  /** Smoothly fade out and stop ambient music (e.g., on Game Over, Exit, or Mute) */
  public stopCalmAmbient(): void {
    this.ambientActive = false;
    this.stopAmbientLoopOnly();
  }

  private stopAmbientLoopOnly(): void {
    if (this.ambientTimerId !== null) {
      window.clearInterval(this.ambientTimerId);
      this.ambientTimerId = null;
    }
    if (this.ambientMasterGain && this.ctx) {
      const gainNode = this.ambientMasterGain;
      const now = this.ctx.currentTime;
      try {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.35);
        window.setTimeout(() => {
          try {
            gainNode.disconnect();
          } catch {
            // Ignore cleanup errors
          }
        }, 400);
      } catch {
        // Ignore audio scheduling errors
      }
      this.ambientMasterGain = null;
    }
  }

  private beginAmbientLoop(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    // Ensure Context resumes when a user gesture arrives
    if (this.ambientTimerId !== null) {
      return;
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 0.8);

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(920, ctx.currentTime);
    warmthFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    masterGain.connect(warmthFilter);
    warmthFilter.connect(ctx.destination);
    this.ambientMasterGain = masterGain;

    // Gentle, relaxing C-major pentatonic / warm acoustic chime progression
    const melodyPattern: (number | null)[] = [
      523.25, // C5
      659.25, // E5
      587.33, // D5
      null,
      783.99, // G5
      659.25, // E5
      523.25, // C5
      null,
      440.0,  // A4
      523.25, // C5
      659.25, // E5
      null,
      587.33, // D5
      523.25, // C5
      392.0,  // G4
      null,
    ];

    // Warm, peaceful root pad notes changing every 4 beats
    const bassPads = [174.61, 130.81, 220.0, 196.0]; // F3, C3, A3, G3

    const triggerAmbientBeat = () => {
      if (!this.enabled || !this.ambientActive || !this.ctx || !this.ambientMasterGain) {
        return;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
        if (this.ctx.state === 'suspended') return;
      }

      const now = this.ctx.currentTime;
      const step = this.ambientStep % melodyPattern.length;
      const freq = melodyPattern[step];

      // Soft warm kalimba/bell pluck
      if (freq !== null) {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.042, now + 0.06);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

        osc.connect(noteGain);
        noteGain.connect(this.ambientMasterGain);
        osc.start(now);
        osc.stop(now + 1.7);
      }

      // Soft harmonic pad swell every 4 steps
      if (step % 4 === 0) {
        const padFreq = bassPads[Math.floor(step / 4) % bassPads.length];
        const padOsc = this.ctx.createOscillator();
        const padGain = this.ctx.createGain();

        padOsc.type = 'triangle';
        padOsc.frequency.setValueAtTime(padFreq, now);

        padGain.gain.setValueAtTime(0.0001, now);
        padGain.gain.linearRampToValueAtTime(0.032, now + 0.65);
        padGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

        padOsc.connect(padGain);
        padGain.connect(this.ambientMasterGain);
        padOsc.start(now);
        padOsc.stop(now + 3.1);
      }

      this.ambientStep = (this.ambientStep + 1) % melodyPattern.length;
    };

    // Play the opening gentle note right away and continue every 780ms
    triggerAmbientBeat();
    this.ambientTimerId = window.setInterval(triggerAmbientBeat, 780);
  }

  /** Soft, cozy earthy shovel dig thud + light gravel crunch */
  public playDig(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Soft earthy thud oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);

    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);

    // 2. Soft filtered dirt crunch noise
    const bufferSize = Math.floor(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(640, now);
    filter.Q.setValueAtTime(1.0, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.005, now + 0.08);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  }

  /** Gentle sparkling diamond discovery chime */
  public playDiamondDiscovery(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [659.25, 880, 1174.66, 1567.98]; // E5, A5, D6, G6 sparkle arpeggio

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  /** Warm ascending major chord chime for correct math answer */
  public playCorrect(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  /** Soft, gentle low marimba double-tone for incorrect answer */
  public playWrong(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [246.94, 196.0]; // B3 -> G3 gentle descending cue

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.linearRampToValueAtTime(freq * 0.92, start + 0.14);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  /** Victory chime when all soil blocks have been dug */
  public playVictory(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const melody = [
      { freq: 523.25, delay: 0, dur: 0.16 },
      { freq: 659.25, delay: 0.12, dur: 0.16 },
      { freq: 783.99, delay: 0.24, dur: 0.16 },
      { freq: 1046.5, delay: 0.36, dur: 0.5 },
    ];

    melody.forEach(({ freq, delay, dur }) => {
      const start = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  }

  /** Joyful, playful celebration fanfare + sparkle cascade when players earn a prize */
  public playPrizeFanfare(): void {
    const nowMs = Date.now();
    if (nowMs - this.lastPrizeTimestamp < 500) {
      return;
    }
    this.lastPrizeTimestamp = nowMs;

    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Bouncy celebratory fanfare lead
    const fanfareNotes = [
      { freq: 523.25, delay: 0.0, dur: 0.11 },   // C5
      { freq: 659.25, delay: 0.09, dur: 0.11 },  // E5
      { freq: 783.99, delay: 0.18, dur: 0.11 },  // G5
      { freq: 1046.5, delay: 0.28, dur: 0.2 },   // C6!
      { freq: 880.0, delay: 0.44, dur: 0.11 },   // A5
      { freq: 1046.5, delay: 0.54, dur: 0.12 },  // C6
      { freq: 1174.66, delay: 0.65, dur: 0.12 }, // D6
      { freq: 1318.51, delay: 0.76, dur: 0.22 }, // E6!
      { freq: 1567.98, delay: 0.94, dur: 0.52 }, // G6!!
    ];

    fanfareNotes.forEach(({ freq, delay, dur }) => {
      const start = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    });

    // 2. Cheerful bouncy bass accompaniment
    const bassNotes = [
      { freq: 261.63, delay: 0.0, dur: 0.22 },  // C4
      { freq: 196.0, delay: 0.28, dur: 0.22 },  // G3
      { freq: 220.0, delay: 0.54, dur: 0.22 },  // A3
      { freq: 261.63, delay: 0.94, dur: 0.55 }, // C4
    ];

    bassNotes.forEach(({ freq, delay, dur }) => {
      const start = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    });

    // 3. Fun treasure sparkle glissando bells at the finale
    const sparkles = [1046.5, 1318.51, 1567.98, 2093.0, 2637.02]; // C6..E7
    sparkles.forEach((freq, idx) => {
      const start = now + 0.96 + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }
}

export const soundEngine = new GameSoundEngine();
