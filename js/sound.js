/**
 * STITCHED – Synthetic Audio Feedback System
 * Pure Web Audio API: Zero external dependencies, 100% reliable offline.
 * Provides subtle tactile auditory feedback for HCI touchpoints.
 */

const SoundManager = {
  ctx: null,
  enabled: true,

  init() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    } catch (e) {
      console.warn('Web Audio API not supported on this browser:', e);
      this.enabled = false;
    }

    // Load sound preference from LocalStorage
    const savedAudioPref = localStorage.getItem('stitched_sound_enabled');
    if (savedAudioPref !== null) {
      this.enabled = savedAudioPref === 'true';
    }
  },

  ensureContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('stitched_sound_enabled', this.enabled);
    if (this.enabled) {
      this.playStamp();
    }
    return this.enabled;
  },

  /**
   * Gentle paper flip / rustle sound
   */
  playPaperRustle() {
    if (!this.enabled || !this.ctx) return;
    this.ensureContext();

    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, this.ctx.currentTime);
    filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.06, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    whiteNoise.start();
  },

  /**
   * Tactile postmark stamp "thump"
   */
  playStamp() {
    if (!this.enabled || !this.ctx) return;
    this.ensureContext();

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(45, this.ctx.currentTime + 0.09);

    gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.09);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.09);
  },

  /**
   * Polaroid camera mechanical shutter click
   */
  playCameraShutter() {
    if (!this.enabled || !this.ctx) return;
    this.ensureContext();

    // Two rapid clicks for mechanical leaf shutter
    const playClick = (timeOffset) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, this.ctx.currentTime + timeOffset);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + timeOffset + 0.03);

      gainNode.gain.setValueAtTime(0.08, this.ctx.currentTime + timeOffset);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + timeOffset + 0.03);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + timeOffset);
      osc.stop(this.ctx.currentTime + timeOffset + 0.03);
    };

    playClick(0);
    playClick(0.06);
  },

  /**
   * Delicate bell chime for unlocking time capsules
   */
  playUnlockChime() {
    if (!this.enabled || !this.ctx) return;
    this.ensureContext();

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 arpeggio
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.07);

      gainNode.gain.setValueAtTime(0.08, this.ctx.currentTime + idx * 0.07);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.07 + 0.4);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + idx * 0.07);
      osc.stop(this.ctx.currentTime + idx * 0.07 + 0.4);
    });
  }
};

window.SoundManager = SoundManager;
