import { GAME_CONFIG } from '../constants';

export class SoundManager {
  private audioContext: AudioContext | null = null;
  private masterVolume: number = 0.5;
  private sfxVolume: number = 0.7;
  private musicVolume: number = 0.3;
  private enabled: boolean = true;
  private musicOscillator: OscillatorNode | null = null;
  private musicGain: GainNode | null = null;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    try {
      const AudioCtor = (window.AudioContext || (window as any).webkitAudioContext) as any;
      this.audioContext = new AudioCtor();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  setMasterVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  setSfxVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume * this.masterVolume;
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  playSound(type: 'jump' | 'crash' | 'coin' | 'powerup' | 'combo' | 'explosion' | 'levelup' | 'achievement') {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const finalVolume = this.sfxVolume * this.masterVolume;

    switch (type) {
      case 'jump':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gain.gain.setValueAtTime(0.1 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'crash':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.3);
        gain.gain.setValueAtTime(0.3 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;

      case 'coin':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.15 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'powerup':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
        gain.gain.setValueAtTime(0.2 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;

      case 'combo':
        osc.type = 'square';
        osc.frequency.setValueAtTime(700, now);
        gain.gain.setValueAtTime(0.05 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'explosion':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);
        gain.gain.setValueAtTime(0.3 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;

      case 'levelup':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);
        gain.gain.setValueAtTime(0.15 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;

      case 'achievement':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.25);
        gain.gain.setValueAtTime(0.12 * finalVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
    }
  }

  startBackgroundMusic() {
    if (!this.enabled || !this.audioContext || this.musicOscillator) return;

    const ctx = this.audioContext;
    const now = ctx.currentTime;

    // Create a simple electronic background track
    this.musicOscillator = ctx.createOscillator();
    this.musicGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    this.musicOscillator.connect(filter);
    filter.connect(this.musicGain);
    this.musicGain.connect(ctx.destination);

    // Configure filter for a more electronic sound
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    filter.Q.value = 5;

    // Configure oscillator
    this.musicOscillator.type = 'sawtooth';
    this.musicOscillator.frequency.setValueAtTime(110, now); // A2 note

    // Create a simple melody pattern
    const melody = [110, 130.81, 146.83, 110, 98, 110, 130.81, 146.83]; // A2, C3, D3, A2, G2, A2, C3, D3
    let noteTime = now;

    melody.forEach((freq, index) => {
      this.musicOscillator!.frequency.setValueAtTime(freq, noteTime + index * 0.5);
      // Add some rhythm with volume modulation
      this.musicGain!.gain.setValueAtTime(
        this.musicVolume * this.masterVolume * (index % 2 === 0 ? 0.3 : 0.2),
        noteTime + index * 0.5
      );
    });

    // Set overall music volume
    this.musicGain.gain.value = this.musicVolume * this.masterVolume * 0.2;

    // Start the music
    this.musicOscillator.start(now);

    // Loop the melody
    setInterval(() => {
      if (this.musicOscillator && this.musicGain && this.enabled) {
        const loopNow = ctx.currentTime;
        melody.forEach((freq, index) => {
          this.musicOscillator!.frequency.setValueAtTime(freq, loopNow + index * 0.5);
          this.musicGain!.gain.setValueAtTime(
            this.musicVolume * this.masterVolume * (index % 2 === 0 ? 0.3 : 0.2),
            loopNow + index * 0.5
          );
        });
      }
    }, 4000); // Loop every 4 seconds
  }

  stopMusic() {
    if (this.musicOscillator) {
      try {
        this.musicOscillator.stop();
        this.musicOscillator.disconnect();
      } catch (e) {
        // Oscillator might have already stopped
      }
      this.musicOscillator = null;
    }
    if (this.musicGain) {
      this.musicGain.disconnect();
      this.musicGain = null;
    }
  }

  // Resume audio context if suspended (for browser autoplay policies)
  resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
}

// Export singleton instance
export const soundManager = new SoundManager();
