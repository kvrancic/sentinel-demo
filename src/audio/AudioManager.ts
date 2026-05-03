import * as THREE from "three";

/**
 * Synthesized audio. Every cue is generated from Web Audio primitives —
 * no recorded files, no AI-synthesized voice. Works offline, ships zero MB.
 *
 * Voice prompts ("engage" / "deploy") are intentionally rendered as a
 * tactical comms-acknowledgment chirp + waveform UI rather than a fake
 * spoken word. Synthetic voice on this audio track would be the kind of
 * detail a Tier-1 operator catches in 3 seconds.
 */

type CueId =
  | "wind_bed"
  | "breath_loop"
  | "distant_rumble"
  | "detection_tone"
  | "drone_whine"
  | "voice_engage"
  | "voice_deploy"
  | "deploy_whoosh"
  | "intercept_puff"
  | "strike_impact"
  | "hud_clear";

interface PlayOpts {
  loop?: boolean;
  spatial?: boolean;
  gain?: number;
}

interface ActiveCue {
  stop: () => void;
  setPosition?: (p: THREE.Vector3) => void;
}

class AudioManagerImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private active = new Map<CueId, ActiveCue>();
  private listenerPos = new THREE.Vector3();

  init() {
    if (this.ctx) return;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    this.ctx = new Ctor();
    const m = this.ctx.createGain();
    m.gain.value = 0.85;
    m.connect(this.ctx.destination);
    this.master = m;
  }

  resume() {
    if (this.ctx?.state === "suspended") this.ctx.resume();
  }

  setListenerPosition(p: THREE.Vector3, forward: THREE.Vector3) {
    this.listenerPos.copy(p);
    if (!this.ctx?.listener) return;
    const l = this.ctx.listener;
    if (l.positionX) {
      l.positionX.value = p.x;
      l.positionY.value = p.y;
      l.positionZ.value = p.z;
      l.forwardX.value = forward.x;
      l.forwardY.value = forward.y;
      l.forwardZ.value = forward.z;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    }
  }

  stop(id: CueId) {
    this.active.get(id)?.stop();
    this.active.delete(id);
  }

  stopAll() {
    for (const c of this.active.values()) c.stop();
    this.active.clear();
  }

  setSpatialPosition(id: CueId, p: THREE.Vector3) {
    this.active.get(id)?.setPosition?.(p);
  }

  play(id: CueId, opts: PlayOpts = {}) {
    if (!this.ctx || !this.master) return;
    if (this.active.has(id)) this.stop(id);
    const cue = this.build(id, opts);
    if (cue) this.active.set(id, cue);
  }

  private build(id: CueId, opts: PlayOpts): ActiveCue | null {
    const ctx = this.ctx!;
    const master = this.master!;
    const gain = ctx.createGain();
    gain.connect(master);

    let outNode: AudioNode = gain;
    let panner: PannerNode | null = null;
    if (opts.spatial) {
      panner = ctx.createPanner();
      panner.panningModel = "HRTF";
      panner.distanceModel = "inverse";
      panner.refDistance = 20;
      panner.maxDistance = 400;
      panner.rolloffFactor = 1.2;
      gain.disconnect();
      gain.connect(panner);
      panner.connect(master);
      outNode = panner;
    }

    switch (id) {
      case "wind_bed":
        return this.cueWindBed(gain, opts);
      case "breath_loop":
        return this.cueBreathLoop(gain);
      case "distant_rumble":
        return this.cueRumble(gain);
      case "detection_tone":
        return this.cueDetectionTone(gain);
      case "drone_whine":
        return this.cueDroneWhine(gain, panner);
      case "voice_engage":
        return this.cueCommsBlip(gain, 0.0, "engage");
      case "voice_deploy":
        return this.cueCommsBlip(gain, 0.0, "deploy");
      case "deploy_whoosh":
        return this.cueWhoosh(gain);
      case "intercept_puff":
        return this.cuePuff(gain);
      case "strike_impact":
        return this.cueStrike(gain);
      case "hud_clear":
        return this.cueHudClear(gain);
    }
    void outNode;
    return null;
  }

  // -- cues --
  private cueWindBed(gain: GainNode, _opts: PlayOpts): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 6, "brown");
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 600;
    lp.Q.value = 0.5;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 80;
    noise.connect(lp).connect(hp).connect(gain);
    gain.gain.value = 0.18;
    // gentle modulation
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 200;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start();
    noise.start();
    return {
      stop: () => {
        try { noise.stop(); lfo.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueBreathLoop(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 6, "white");
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 350;
    bp.Q.value = 0.7;
    const env = ctx.createGain();
    env.gain.value = 0;
    noise.connect(bp).connect(env).connect(gain);
    gain.gain.value = 0.22;
    noise.start();

    let alive = true;
    const cycle = () => {
      if (!alive) return;
      const now = ctx.currentTime;
      // inhale
      env.gain.cancelScheduledValues(now);
      env.gain.setValueAtTime(0.0, now);
      env.gain.linearRampToValueAtTime(0.65, now + 1.4);
      env.gain.linearRampToValueAtTime(0.05, now + 2.6);
      // exhale (longer, softer)
      env.gain.linearRampToValueAtTime(0.4, now + 3.6);
      env.gain.linearRampToValueAtTime(0.0, now + 5.2);
      setTimeout(cycle, 5400);
    };
    cycle();
    return {
      stop: () => {
        alive = false;
        try { noise.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueRumble(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 4, "brown");
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 110;
    noise.connect(lp).connect(gain);
    gain.gain.value = 0.08;
    noise.start();
    return {
      stop: () => {
        try { noise.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueDetectionTone(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    const env = ctx.createGain();
    env.gain.value = 0;
    osc1.connect(env);
    osc2.connect(env);
    env.connect(gain);
    gain.gain.value = 0.35;

    const t = ctx.currentTime;
    osc1.frequency.setValueAtTime(440, t);
    osc1.frequency.linearRampToValueAtTime(660, t + 0.18);
    osc2.frequency.setValueAtTime(880, t);
    osc2.frequency.linearRampToValueAtTime(1320, t + 0.18);
    env.gain.linearRampToValueAtTime(0.7, t + 0.02);
    env.gain.linearRampToValueAtTime(0.0, t + 0.4);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.5);
    osc2.stop(t + 0.5);
    return {
      stop: () => {
        try { osc1.stop(); osc2.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueDroneWhine(gain: GainNode, panner: PannerNode | null): ActiveCue {
    const ctx = this.ctx!;
    const carrier = ctx.createOscillator();
    carrier.type = "sawtooth";
    carrier.frequency.value = 220;
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = 110;
    const noise = makeNoiseSource(ctx, 2, "white");
    const noiseHp = ctx.createBiquadFilter();
    noiseHp.type = "highpass";
    noiseHp.frequency.value = 1200;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1600;
    const sum = ctx.createGain();
    sum.gain.value = 0.8;

    carrier.connect(lp).connect(sum);
    sub.connect(sum);
    noise.connect(noiseHp).connect(sum);

    const env = ctx.createGain();
    env.gain.value = 0;
    sum.connect(env);
    env.connect(gain);
    gain.gain.value = 0.45;

    const t = ctx.currentTime;
    env.gain.linearRampToValueAtTime(0.55, t + 0.7);

    // FM vibrato
    const vib = ctx.createOscillator();
    vib.frequency.value = 7;
    const vibGain = ctx.createGain();
    vibGain.gain.value = 4;
    vib.connect(vibGain).connect(carrier.frequency);
    vib.start();

    carrier.start();
    sub.start();
    noise.start();

    return {
      stop: () => {
        const tt = ctx.currentTime;
        env.gain.cancelScheduledValues(tt);
        env.gain.setValueAtTime(env.gain.value, tt);
        env.gain.linearRampToValueAtTime(0, tt + 0.18);
        try {
          carrier.stop(tt + 0.2);
          sub.stop(tt + 0.2);
          noise.stop(tt + 0.2);
          vib.stop(tt + 0.2);
        } catch { /* noop */ }
      },
      setPosition: (p) => {
        if (!panner) return;
        if (panner.positionX) {
          panner.positionX.value = p.x;
          panner.positionY.value = p.y;
          panner.positionZ.value = p.z;
        }
      },
    };
  }

  private cueCommsBlip(gain: GainNode, _delay: number, _label: string): ActiveCue {
    const ctx = this.ctx!;
    // Two-tone radio chirp + brief filtered noise tail. Restrained.
    const osc = ctx.createOscillator();
    osc.type = "square";
    const env = ctx.createGain();
    env.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    osc.connect(lp).connect(env).connect(gain);
    gain.gain.value = 0.18;

    const t = ctx.currentTime;
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.setValueAtTime(660, t + 0.06);
    env.gain.linearRampToValueAtTime(0.6, t + 0.01);
    env.gain.setValueAtTime(0.6, t + 0.05);
    env.gain.linearRampToValueAtTime(0.0, t + 0.14);

    osc.start(t);
    osc.stop(t + 0.18);
    return {
      stop: () => {
        try { osc.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueWhoosh(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 1.5, "white");
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 400;
    bp.Q.value = 1.4;
    const env = ctx.createGain();
    env.gain.value = 0;
    noise.connect(bp).connect(env).connect(gain);
    gain.gain.value = 0.55;

    const t = ctx.currentTime;
    bp.frequency.setValueAtTime(280, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.6);
    env.gain.linearRampToValueAtTime(0.7, t + 0.05);
    env.gain.linearRampToValueAtTime(0.0, t + 0.7);

    noise.start();
    noise.stop(t + 0.8);
    return {
      stop: () => {
        try { noise.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cuePuff(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 0.6, "white");
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 800;
    const env = ctx.createGain();
    env.gain.value = 0;
    noise.connect(lp).connect(env).connect(gain);
    gain.gain.value = 0.7;

    const t = ctx.currentTime;
    env.gain.linearRampToValueAtTime(1.0, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

    noise.start();
    noise.stop(t + 0.5);
    return {
      stop: () => {
        try { noise.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueStrike(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 1.4, "brown");
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 220;
    const env = ctx.createGain();
    env.gain.value = 0;
    noise.connect(lp).connect(env).connect(gain);
    gain.gain.value = 0.85;

    // distant — slight delay before peak (simulating distance)
    const t = ctx.currentTime + 0.55;
    env.gain.setValueAtTime(0, ctx.currentTime);
    env.gain.linearRampToValueAtTime(1.0, t + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);

    noise.start();
    noise.stop(t + 1.4);
    return {
      stop: () => {
        try { noise.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }

  private cueHudClear(gain: GainNode): ActiveCue {
    const ctx = this.ctx!;
    const noise = makeNoiseSource(ctx, 0.5, "white");
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 4000;
    const env = ctx.createGain();
    env.gain.value = 0;
    noise.connect(hp).connect(env).connect(gain);
    gain.gain.value = 0.18;

    const t = ctx.currentTime;
    env.gain.linearRampToValueAtTime(0.5, t + 0.02);
    env.gain.linearRampToValueAtTime(0.0, t + 0.35);

    noise.start();
    noise.stop(t + 0.4);
    return {
      stop: () => {
        try { noise.stop(); } catch { /* noop */ }
        gain.disconnect();
      },
    };
  }
}

function makeNoiseSource(
  ctx: AudioContext,
  durationSec: number,
  color: "white" | "brown" = "white"
): AudioBufferSourceNode {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(durationSec * sampleRate));
  const buf = ctx.createBuffer(1, length, sampleRate);
  const data = buf.getChannelData(0);
  if (color === "white") {
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  } else {
    let last = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.5;
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  return src;
}

export const audio = new AudioManagerImpl();
