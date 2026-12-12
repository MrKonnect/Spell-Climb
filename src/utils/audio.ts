class SoundFX {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public playPop() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // AudioContext unavailable or error
    }
  }

  public playDelete() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.07);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Ignore
    }
  }

  public playCorrect() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.18, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.36);
      });
    } catch {
      // Ignore
    }
  }

  public playWrong() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      const now = this.ctx.currentTime;

      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(180, now + 0.22);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.23);
    } catch {
      // Ignore
    }
  }

  public playHint() {
    // Hint sound is disabled per user preference
  }

  public playLevelUp() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [392, 523.25, 659.25, 783.99, 1046.5]; // G4, C5, E5, G5, C6
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);

        gain.gain.setValueAtTime(0.2, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.46);
      });
    } catch {
      // Ignore
    }
  }

  public playVictory() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      // Grand victory fanfare
      const chords = [
        [523.25, 659.25, 783.99], // C major
        [587.33, 698.46, 880.00], // D minor
        [659.25, 783.99, 987.77], // E minor
        [783.99, 987.77, 1174.66], // G major
        [1046.50, 1318.51, 1567.98, 2093.00], // High C triumph
      ];

      const now = this.ctx.currentTime;

      chords.forEach((chord, chordIdx) => {
        const timeOffset = chordIdx * 0.22;
        chord.forEach((freq) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = chordIdx === chords.length - 1 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now + timeOffset);

          const dur = chordIdx === chords.length - 1 ? 1.2 : 0.28;
          gain.gain.setValueAtTime(0.15, now + timeOffset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + dur);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now + timeOffset);
          osc.stop(now + timeOffset + dur + 0.05);
        });
      });
    } catch {
      // Ignore
    }
  }

  public playStarAward() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      // Magical glittering arpeggio for star achievement unlock
      const freqs = [587.33, 739.99, 880.0, 1108.73, 1318.51, 1760.0]; // D5, F#5, A5, C#6, E6, A6
      const now = this.ctx.currentTime;

      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);

        gain.gain.setValueAtTime(0.18, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.42);
      });
    } catch {
      // Ignore
    }
  }

  public playStorageBank() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      // Tactical vault latch + sparkling coin deposit
      const now = this.ctx.currentTime;
      
      // 1. Mechanical snap
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(320, now);
      snapOsc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
      snapGain.gain.setValueAtTime(0.2, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      snapOsc.connect(snapGain);
      snapGain.connect(this.ctx.destination);
      snapOsc.start(now);
      snapOsc.stop(now + 0.08);

      // 2. Twin crystal chimes (E6 -> B6)
      [1318.5, 1975.5].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.06 + idx * 0.08);
        gain.gain.setValueAtTime(0.16, now + 0.06 + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06 + idx * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + 0.06 + idx * 0.08);
        osc.stop(now + 0.06 + idx * 0.08 + 0.36);
      });
    } catch {
      // Ignore
    }
  }
}

export const soundEffects = new SoundFX();

export type AmbientSoundType = 'wind' | 'nature';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private lfoNode: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private filterNodes: BiquadFilterNode[] = [];
  private birdInterval: ReturnType<typeof setInterval> | null = null;
  private currentType: AmbientSoundType = 'wind';
  private isRunning: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.35;
  private isDucked: boolean = false;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Create a 5-second pink noise buffer for realistic natural sound textures
  private createPinkNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // Procedural natural birdsong chirp generator for Alpine Nature mode
  private playProceduralBirdChirp() {
    if (!this.ctx || !this.isRunning || this.isMuted || this.currentType !== 'nature') return;
    try {
      const now = this.ctx.currentTime;
      const baseFreq = 2400 + Math.random() * 800; // 2.4kHz - 3.2kHz
      const chirpCount = 2 + Math.floor(Math.random() * 2); // 2 or 3 chirps

      for (let i = 0; i < chirpCount; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const chirpStart = now + i * 0.12;
        const chirpDur = 0.08 + Math.random() * 0.04;

        // Realistic avian frequency contour sweep
        const freqOffset = (i % 2 === 0 ? 1 : -1) * (250 + Math.random() * 300);
        osc.frequency.setValueAtTime(baseFreq, chirpStart);
        osc.frequency.exponentialRampToValueAtTime(Math.max(1200, baseFreq + freqOffset), chirpStart + chirpDur * 0.6);
        osc.frequency.exponentialRampToValueAtTime(Math.max(1000, baseFreq - 150), chirpStart + chirpDur);

        // Soft envelope
        const chirpVol = (0.04 + Math.random() * 0.03) * (this.isDucked ? 0.2 : 1) * this.volume;
        gain.gain.setValueAtTime(0.001, chirpStart);
        gain.gain.linearRampToValueAtTime(chirpVol, chirpStart + chirpDur * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, chirpStart + chirpDur);

        osc.connect(gain);
        if (this.masterGain) {
          gain.connect(this.masterGain);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(chirpStart);
        osc.stop(chirpStart + chirpDur + 0.02);
      }
    } catch {
      // Ignore
    }
  }

  public start(type: AmbientSoundType = 'wind', volume: number = 0.35) {
    this.currentType = type;
    this.volume = volume;

    try {
      this.initCtx();
      if (!this.ctx) return;

      this.stop(); // Stop any existing audio nodes first

      this.isRunning = true;
      const now = this.ctx.currentTime;

      // Master ambient gain node with smooth fade-in
      this.masterGain = this.ctx.createGain();
      const targetGain = this.isMuted ? 0 : this.volume * (this.isDucked ? 0.3 : 1);
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(0.001, targetGain), now + 0.8);
      this.masterGain.connect(this.ctx.destination);

      const noiseBuffer = this.createPinkNoiseBuffer();
      if (!noiseBuffer) return;

      this.noiseNode = this.ctx.createBufferSource();
      this.noiseNode.buffer = noiseBuffer;
      this.noiseNode.loop = true;

      this.filterNodes = [];

      if (type === 'wind') {
        // === MOUNTAIN WIND SYNTHESIZER ===
        // 1. Deep mountain air lowpass filter
        const lowpass = this.ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(420, now);
        lowpass.Q.setValueAtTime(1.8, now);

        // 2. Resonant alpine whistling bandpass filter (simulates wind blowing over mountain crests)
        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(680, now);
        bandpass.Q.setValueAtTime(3.2, now);

        // 3. LFO to create slow organic mountain gusts
        this.lfoNode = this.ctx.createOscillator();
        this.lfoGain = this.ctx.createGain();
        this.lfoNode.type = 'sine';
        this.lfoNode.frequency.setValueAtTime(0.14, now); // slow 7-second wind gust cycle

        this.lfoGain.gain.setValueAtTime(260, now); // Filter cutoff modulation depth
        this.lfoNode.connect(this.lfoGain);
        this.lfoGain.connect(lowpass.frequency);
        this.lfoGain.connect(bandpass.frequency);

        this.noiseNode.connect(lowpass);
        lowpass.connect(bandpass);
        bandpass.connect(this.masterGain);

        this.filterNodes.push(lowpass, bandpass);

        this.lfoNode.start(now);
        this.noiseNode.start(now);
      } else {
        // === ALPINE NATURE SYNTHESIZER ===
        // 1. Gentle pine forest canopy breeze filter
        const forestFilter = this.ctx.createBiquadFilter();
        forestFilter.type = 'lowpass';
        forestFilter.frequency.setValueAtTime(340, now);
        forestFilter.Q.setValueAtTime(0.8, now);

        // 2. High-frequency gentle brook/leaf rustle
        const brookFilter = this.ctx.createBiquadFilter();
        brookFilter.type = 'bandpass';
        brookFilter.frequency.setValueAtTime(1200, now);
        brookFilter.Q.setValueAtTime(1.2, now);

        const brookGain = this.ctx.createGain();
        brookGain.gain.setValueAtTime(0.35, now);

        this.noiseNode.connect(forestFilter);
        forestFilter.connect(this.masterGain);

        this.noiseNode.connect(brookFilter);
        brookFilter.connect(brookGain);
        brookGain.connect(this.masterGain);

        this.filterNodes.push(forestFilter, brookFilter);
        this.noiseNode.start(now);

        // Schedule random mountain bird chirps
        if (this.birdInterval) clearInterval(this.birdInterval);
        this.birdInterval = setInterval(() => {
          if (this.isRunning && !this.isMuted && this.currentType === 'nature') {
            this.playProceduralBirdChirp();
          }
        }, 4500 + Math.random() * 3000);
      }
    } catch {
      // AudioContext unavailable
    }
  }

  public stop() {
    this.isRunning = false;
    if (this.birdInterval) {
      clearInterval(this.birdInterval);
      this.birdInterval = null;
    }

    try {
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.linearRampToValueAtTime(0.001, now + 0.3);
      }

      setTimeout(() => {
        try {
          if (this.noiseNode) {
            this.noiseNode.stop();
            this.noiseNode.disconnect();
            this.noiseNode = null;
          }
          if (this.lfoNode) {
            this.lfoNode.stop();
            this.lfoNode.disconnect();
            this.lfoNode = null;
          }
          if (this.lfoGain) {
            this.lfoGain.disconnect();
            this.lfoGain = null;
          }
          this.filterNodes.forEach((f) => f.disconnect());
          this.filterNodes = [];
          if (this.masterGain) {
            this.masterGain.disconnect();
            this.masterGain = null;
          }
        } catch {
          // Ignore
        }
      }, 320);
    } catch {
      // Ignore
    }
  }

  public setType(type: AmbientSoundType) {
    if (this.currentType === type && this.isRunning) return;
    this.currentType = type;
    if (this.isRunning) {
      this.start(type, this.volume);
    }
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0 : this.volume * (this.isDucked ? 0.3 : 1);
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(0.001, target), now + 0.1);
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0.0001 : this.volume * (this.isDucked ? 0.3 : 1);
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(target, now + 0.15);
    }
  }

  public duck(ducked: boolean) {
    this.isDucked = ducked;
    if (this.masterGain && this.ctx && this.isRunning && !this.isMuted) {
      const target = this.volume * (ducked ? 0.25 : 1);
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(0.001, target), now + 0.25);
    }
  }

  public getIsPlaying(): boolean {
    return this.isRunning && !this.isMuted;
  }

  public getType(): AmbientSoundType {
    return this.currentType;
  }
}

export const ambientAudio = new AmbientAudioEngine();

export function speakWord(text: string, enabled: boolean = true) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    // Temporarily duck ambient audio while speech is pronouncing
    ambientAudio.duck(true);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    // Tagalog / Filipino Language configuration
    utterance.lang = 'fil-PH';
    utterance.rate = 0.85; // slightly slower for clear kid-friendly pronunciation
    utterance.pitch = 1.05; // friendly warm pitch

    utterance.onend = () => {
      ambientAudio.duck(false);
    };
    utterance.onerror = () => {
      ambientAudio.duck(false);
    };

    // Prefer Tagalog or Filipino voices if supported by the browser/system
    if (typeof window.speechSynthesis.getVoices === 'function') {
      const voices = window.speechSynthesis.getVoices();
      const tagalogVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith('fil') ||
          v.lang.toLowerCase().startsWith('tl') ||
          v.name.toLowerCase().includes('tagalog') ||
          v.name.toLowerCase().includes('filipino')
      );
      if (tagalogVoice) {
        utterance.voice = tagalogVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    ambientAudio.duck(false);
  }
}
