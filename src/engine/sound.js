export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.masterVolume = 0.5;
    this.initialized = false;
    this.musicPlaying = false;
    this.musicNodes = [];
    this.bgMusic = null;
    this.bgMusicSource = null;
  }

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported');
      this.initialized = false;
    }
  }

  ensureContext() {
    if (!this.initialized) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createNoiseBuffer(duration) {
    const sr = this.ctx.sampleRate;
    const len = sr * duration;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  createToneBuffer(freq, duration, type = 'sine') {
    const sr = this.ctx.sampleRate;
    const len = sr * duration;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = Math.exp(-t * 8);
      if (type === 'sine') {
        data[i] = Math.sin(2 * Math.PI * freq * t) * env;
      } else if (type === 'square') {
        data[i] = (Math.sin(2 * Math.PI * freq * t) > 0 ? 1 : -1) * env;
      } else if (type === 'triangle') {
        data[i] = (2 * Math.abs(2 * (freq * t % 1) - 1) - 1) * env;
      }
    }
    return buf;
  }

  playBuffer(buffer, volume = 1, filterFreq = -1) {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const gain = this.ctx.createGain();
    gain.gain.value = volume * this.masterVolume;

    if (filterFreq > 0) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      source.connect(filter);
      filter.connect(gain);
    } else {
      source.connect(gain);
    }

    gain.connect(this.ctx.destination);
    source.start();
  }

  playBlockBreak(blockId) {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(0.15);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.25 * this.masterVolume;
    gain.gain.setValueAtTime(0.25 * this.masterVolume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 0.15);

    const snap = this.ctx.createOscillator();
    snap.type = 'sine';
    snap.frequency.value = 800 + Math.random() * 400;
    const snapGain = this.ctx.createGain();
    snapGain.gain.value = 0.06 * this.masterVolume;
    snapGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    snap.connect(snapGain);
    snapGain.connect(this.ctx.destination);
    snap.start();
    snap.stop(this.ctx.currentTime + 0.05);
  }

  playBlockPlace(blockId) {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(0.08);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.2 * this.masterVolume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 0.08);

    const tone = this.ctx.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = 200 + Math.random() * 100;
    const toneGain = this.ctx.createGain();
    toneGain.gain.value = 0.1 * this.masterVolume;
    toneGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
    tone.connect(toneGain);
    toneGain.connect(this.ctx.destination);
    tone.start();
    tone.stop(this.ctx.currentTime + 0.07);
  }

  playFootstep() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(0.06);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400 + Math.random() * 200;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.04 * this.masterVolume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 0.06);
  }

  playDamage() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(0.15);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1500;
    filter.Q.value = 0.5;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.2 * this.masterVolume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 0.15);

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 300;
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.15);
    const oscGain = this.ctx.createGain();
    oscGain.gain.value = 0.1 * this.masterVolume;
    oscGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playJump() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(500, this.ctx.currentTime + 0.1);

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06 * this.masterVolume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playDeath() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 400 - i * 50;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.12 * this.masterVolume;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
      }, i * 120);
    }
  }

  playEat() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 250 + Math.random() * 150;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.05 * this.masterVolume;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.06);
      }, i * 90);
    }
  }

  playAmbient() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    if (this.bgMusicSource) {
      try { this.bgMusicSource.stop(); } catch {}
      this.bgMusicSource = null;
    }

    if (!this.bgMusic) {
      fetch('12.mp3')
        .then(r => r.arrayBuffer())
        .then(buf => this.ctx.decodeAudioData(buf))
        .then(decoded => {
          this.bgMusic = decoded;
          this._playMusicTrack(decoded);
        })
        .catch(e => console.warn('Failed to load bg music:', e));
    } else {
      this._playMusicTrack(this.bgMusic);
    }
  }

  _playMusicTrack(buffer) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.15 * this.masterVolume;

    source.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();

    this.bgMusicSource = source;
    this.musicPlaying = true;
  }

  stopMusic() {
    if (this.bgMusicSource) {
      try { this.bgMusicSource.stop(); } catch {}
      this.bgMusicSource = null;
    }
    this.musicPlaying = false;
  }

  playNetherAmbient() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(4);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    filter.Q.value = 5;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.03 * this.masterVolume, this.ctx.currentTime + 1);
    gain.gain.linearRampToValueAtTime(0.03 * this.masterVolume, this.ctx.currentTime + 3);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 4);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 4);

    const drone = this.ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.value = 55;
    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0;
    droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
    droneGain.gain.linearRampToValueAtTime(0.02 * this.masterVolume, this.ctx.currentTime + 0.5);
    droneGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 3.5);
    drone.connect(droneGain);
    droneGain.connect(this.ctx.destination);
    drone.start();
    drone.stop(this.ctx.currentTime + 4);
  }

  playMobHurt() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(0.1);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.12 * this.masterVolume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 0.1);
  }

  playMobDeath() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 300 - i * 40;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.1 * this.masterVolume;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.12);
      }, i * 60);
    }
  }

  playTNTFuse() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (!this.ctx) return;
        const noise = this.createNoiseBuffer(0.03);
        const source = this.ctx.createBufferSource();
        source.buffer = noise;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 3000;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.08 * this.masterVolume;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        source.start();
        source.stop(this.ctx.currentTime + 0.03);
      }, i * 200);
    }
  }

  playExplosion() {
    this.ensureContext();
    if (!this.ctx || !this.enabled) return;

    const noise = this.createNoiseBuffer(0.6);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.3 * this.masterVolume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
    source.stop(this.ctx.currentTime + 0.6);

    const boom = this.ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(80, this.ctx.currentTime);
    boom.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.5);
    const boomGain = this.ctx.createGain();
    boomGain.gain.value = 0.2 * this.masterVolume;
    boomGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    boom.connect(boomGain);
    boomGain.connect(this.ctx.destination);
    boom.start();
    boom.stop(this.ctx.currentTime + 0.5);
  }
}
