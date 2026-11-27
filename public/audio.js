// Original ambient score, synthesized locally. No recordings or network assets.
// The AudioContext is created only after a player gesture.
export class NightSoundtrack {
  constructor() {
    this.context = null;
    this.enabled = false;
    this.timer = null;
    this.suspendTimer = null;
    this.nextNote = 0;
    this.noteIndex = 0;
  }

  initialize() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new Error('Audio is unavailable in this browser');
    const ctx = this.context = new AudioContext();
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.knee.value = 18;
    limiter.ratio.value = 5;
    this.master.connect(limiter);
    limiter.connect(ctx.destination);

    // Detuned low strings and an unresolved interval under a slow pulse.
    const drone = ctx.createGain();
    drone.gain.value = .65;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 430;
    filter.Q.value = .5;
    drone.connect(filter);
    filter.connect(this.master);
    for (const [frequency, level] of [[55, .055], [55.22, .04], [110, .022], [116.54, .012]]) {
      const voice = ctx.createOscillator();
      const gain = ctx.createGain();
      voice.type = frequency < 100 ? 'sine' : 'triangle';
      voice.frequency.value = frequency;
      gain.gain.value = level;
      voice.connect(gain); gain.connect(drone); voice.start();
    }
    const breathing = ctx.createOscillator();
    const depth = ctx.createGain();
    breathing.frequency.value = .073;
    depth.gain.value = .2;
    breathing.connect(depth); depth.connect(drone.gain); breathing.start();

    // Filtered, slowly shifting air, using deterministic noise.
    let seed = 3407;
    const noise = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 2147483648 - 1;
    };
    const airBuffer = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate);
    const samples = airBuffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) samples[i] = previous = previous * .97 + noise() * .03;
    const air = ctx.createBufferSource();
    air.buffer = airBuffer; air.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass'; airFilter.frequency.value = 680; airFilter.Q.value = .6;
    const airGain = ctx.createGain(); airGain.gain.value = .085;
    air.connect(airFilter); airFilter.connect(airGain); airGain.connect(this.master); air.start();

    // Warehouse reverb and a soft echo for the sparse bell motif.
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 3.2), ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < data.length; i++) data[i] = noise() * Math.pow(1 - i / data.length, 3.4);
    }
    const reverb = ctx.createConvolver(); reverb.buffer = impulse;
    const wet = ctx.createGain(); wet.gain.value = .48;
    reverb.connect(wet); wet.connect(this.master);
    this.melody = ctx.createBiquadFilter();
    this.melody.type = 'lowpass'; this.melody.frequency.value = 1700;
    this.melody.connect(this.master); this.melody.connect(reverb);
    const echo = ctx.createDelay(2); echo.delayTime.value = .63;
    const feedback = ctx.createGain(); feedback.gain.value = .22;
    this.melody.connect(echo); echo.connect(feedback); feedback.connect(echo); echo.connect(wet);

    // A quiet tension layer fades in only while a threat is telegraphed.
    const tension = ctx.createOscillator(); tension.type = 'sine'; tension.frequency.value = 155.56;
    this.tensionGain = ctx.createGain(); this.tensionGain.gain.value = 0;
    tension.connect(this.tensionGain); this.tensionGain.connect(this.master); tension.start();
    this.nextNote = ctx.currentTime + .25;
    this.timer = setInterval(() => this.schedule(), 1000);
  }

  schedule() {
    const ctx = this.context;
    if (!ctx || ctx.state !== 'running' || !this.enabled) return;
    const motif = [220, null, 207.65, 164.81, null, 146.83, 155.56, null, 110, null, 164.81, 103.83];
    this.nextNote = Math.max(this.nextNote, ctx.currentTime + .05);
    while (this.nextNote < ctx.currentTime + 10) {
      const frequency = motif[this.noteIndex++ % motif.length];
      if (frequency) {
        const note = ctx.createOscillator();
        const envelope = ctx.createGain();
        note.type = 'sine'; note.frequency.value = frequency;
        envelope.gain.setValueAtTime(0, this.nextNote);
        envelope.gain.linearRampToValueAtTime(.045, this.nextNote + .045);
        envelope.gain.exponentialRampToValueAtTime(.0001, this.nextNote + 4.5);
        note.connect(envelope); envelope.connect(this.melody);
        note.start(this.nextNote); note.stop(this.nextNote + 4.6);
        note.onended = () => { note.disconnect(); envelope.disconnect(); };
      }
      this.nextNote += 3.8;
    }
  }

  async setEnabled(enabled) {
    this.enabled = enabled;
    clearTimeout(this.suspendTimer);
    if (!this.context && !enabled) return;
    if (!this.context) this.initialize();
    const ctx = this.context;
    if (enabled) {
      await ctx.resume();
      if (!this.enabled) return;
      this.master.gain.setTargetAtTime(.48, ctx.currentTime, .35);
      this.schedule();
    } else {
      this.master.gain.setTargetAtTime(0, ctx.currentTime, .035);
      this.suspendTimer = setTimeout(() => { if (!this.enabled) ctx.suspend().catch(() => {}); }, 220);
    }
  }

  setThreat(active) {
    if (this.context) this.tensionGain.gain.setTargetAtTime(active ? .025 : 0, this.context.currentTime, .8);
  }

  tone(danger = false) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== 'running') return;
    const note = ctx.createOscillator(), gain = ctx.createGain();
    note.frequency.value = danger ? 160 : 590;
    gain.gain.setValueAtTime(.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .25);
    note.connect(gain); gain.connect(this.master);
    note.start(); note.stop(ctx.currentTime + .27);
    note.onended = () => { note.disconnect(); gain.disconnect(); };
  }

  async visibilityChanged(hidden) {
    if (!this.context || !this.enabled) return;
    if (hidden) await this.context.suspend();
    else { await this.context.resume(); this.schedule(); }
  }
}
