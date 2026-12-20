import { AudioSettings } from '../types';
import { VOICE_STYLES } from './storage';

export type SfxKind = 'pop' | 'chime' | 'twinkle' | 'outfit' | 'win' | 'bubble' | 'comet' | 'celesta';

const LANG_ALIASES: Record<string, string[]> = {
  he: ['he', 'iw'],
  id: ['id', 'in'],
  zh: ['zh', 'cmn'],
  no: ['no', 'nb', 'nn'],
};

// Warm, consonant harmonic progressions tuned for deep calm and zero jarring intervals

interface LullabyBar {
  bass: number;
  pad: number[];
  melody: [number, number][]; // [freq, offsetSec]
}

const LULLABY_BARS: LullabyBar[] = [
  // Cmaj9
  { bass: 130.81, pad: [196.0, 246.94, 293.66], melody: [[523.25, 0.0], [659.25, 0.9], [587.33, 1.8], [493.88, 2.7]] },
  // Am9
  { bass: 110.0, pad: [196.0, 246.94, 261.63], melody: [[523.25, 0.0], [493.88, 0.9], [440.0, 1.8], [392.0, 2.7]] },
  // Fmaj9
  { bass: 87.31, pad: [174.61, 220.0, 261.63], melody: [[392.0, 0.0], [440.0, 0.9], [523.25, 1.8], [659.25, 2.7]] },
  // G6sus
  { bass: 98.0, pad: [196.0, 246.94, 329.63], melody: [[587.33, 0.0], [523.25, 0.9], [493.88, 1.8], [392.0, 2.7]] },
  // Em7
  { bass: 164.81, pad: [246.94, 293.66, 392.0], melody: [[659.25, 0.0], [587.33, 0.9], [493.88, 1.8], [440.0, 2.7]] },
  // Fmaj7
  { bass: 87.31, pad: [174.61, 220.0, 329.63], melody: [[523.25, 0.0], [440.0, 0.9], [392.0, 1.8], [329.63, 2.7]] },
  // Dm9
  { bass: 146.83, pad: [220.0, 261.63, 329.63], melody: [[440.0, 0.0], [523.25, 0.9], [587.33, 1.8], [523.25, 2.7]] },
  // Cmaj9 rest
  { bass: 130.81, pad: [196.0, 261.63, 329.63], melody: [[493.88, 0.0], [392.0, 1.0], [329.63, 2.0]] },
];

const NEBULA_CHORDS: { root: number; notes: number[]; shimmer: number }[] = [
  { root: 65.41, notes: [130.81, 196.0, 246.94, 293.66, 329.63], shimmer: 659.25 }, // Cmaj9
  { root: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0], shimmer: 783.99 }, // Fmaj9
  { root: 110.0, notes: [164.81, 196.0, 246.94, 261.63, 329.63], shimmer: 587.33 }, // Am9
  { root: 73.42, notes: [146.83, 220.0, 261.63, 329.63, 392.0], shimmer: 659.25 }, // Dm11
  { root: 98.0, notes: [146.83, 196.0, 246.94, 329.63], shimmer: 739.99 }, // Gmaj13 color
];

const RING_BOWLS: { drone: number; bells: number[] }[] = [
  { drone: 146.83, bells: [587.33, 880.0, 739.99] }, // D
  { drone: 130.81, bells: [523.25, 783.99, 659.25] }, // C
  { drone: 164.81, bells: [659.25, 987.77, 783.99] }, // Em
  { drone: 110.0, bells: [440.0, 659.25, 880.0] }, // A
];

const MOONLIGHT_BARS: { bass: number; pattern: number[] }[] = [
  { bass: 130.81, pattern: [523.25, 659.25, 783.99, 659.25, 987.77, 783.99] },
  { bass: 110.0, pattern: [440.0, 523.25, 659.25, 783.99, 659.25, 523.25] },
  { bass: 87.31, pattern: [440.0, 523.25, 659.25, 523.25, 783.99, 659.25] },
  { bass: 98.0, pattern: [493.88, 587.33, 659.25, 587.33, 493.88, 392.0] },
];

const AURORA_ARPS: { bass: number; notes: number[] }[] = [
  { bass: 110.0, notes: [261.63, 329.63, 392.0, 493.88, 659.25, 493.88] },
  { bass: 98.0, notes: [246.94, 293.66, 392.0, 440.0, 587.33, 440.0] },
  { bass: 87.31, notes: [220.0, 261.63, 329.63, 392.0, 523.25, 392.0] },
  { bass: 82.41, notes: [196.0, 246.94, 293.66, 392.0, 493.88, 392.0] },
];

const ORBIT_FIFTHS: [number, number, number][] = [
  [65.41, 130.81, 196.0], // C
  [73.42, 146.83, 220.0], // D
  [82.41, 164.81, 246.94], // E
  [87.31, 174.61, 261.63], // F
  [98.0, 146.83, 196.0], // G
  [87.31, 130.81, 196.0], // Fsus2
];

export function voiceMatchesLang(voiceLang: string, appCode: string): boolean {
  if (!voiceLang || !appCode) return false;
  const base = voiceLang.toLowerCase().split(/[-_]/)[0];
  const aliases = LANG_ALIASES[appCode] || [appCode];
  return aliases.includes(base);
}

export function getVoicesForLang(appCode: string): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
    return [];
  }
  const all = window.speechSynthesis.getVoices() || [];
  return all.filter((v) => voiceMatchesLang(v.lang, appCode));
}

export function pickVoiceForLang(appCode: string, audio: AudioSettings): SpeechSynthesisVoice | null {
  const matched = getVoicesForLang(appCode);
  if (!matched.length) return null;
  const savedURI = audio.voices[appCode];
  const exact = matched.find((v) => v.voiceURI === savedURI);
  if (exact) return exact;
  return matched.find((v) => v.localService) || matched[0];
}

function createStereoReverbImpulse(ac: AudioContext, durationSec = 3.4, decay = 2.6): AudioBuffer {
  const len = Math.floor(ac.sampleRate * durationSec);
  const impulse = ac.createBuffer(2, len, ac.sampleRate);
  const preDelaySamples = Math.floor(ac.sampleRate * 0.022);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = preDelaySamples; i < len; i++) {
      const progress = (i - preDelaySamples) / (len - preDelaySamples);
      // Warm gentle envelope: soft bloom then smooth exponential tail
      const env = Math.pow(1 - progress, decay) * Math.min(1, progress * 16);
      const white = Math.random() * 2 - 1;
      // Progressive high-frequency damping so tail sounds like a velvety warm hall
      const coeff = 0.28 - progress * 0.16;
      lp += coeff * (white - lp);
      data[i] = lp * env * 1.45;
    }
  }
  return impulse;
}

class CalmSpaceAudio {
  private ac: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private musicSubGain: GainNode | null = null;
  private ambSubGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSendGain: GainNode | null = null;
  private dryGain: GainNode | null = null;

  private ambStopFn: (() => void) | null = null;
  private currentAmbStyle: string | null = null;
  private musicTimer: number | null = null;
  private currentMusicStyle: string | null = null;
  private noteIdx = 0;
  private audioRef: AudioSettings | null = null;
  private musicPendingStart = false;
  private ambPendingStart = false;
  private unlockBound = false;
  private isDucking = false;
  private duckReleaseTimer: number | null = null;

  // Studio TTS playback & client-side cache
  private ttsAudioEl: HTMLAudioElement | null = null;
  private ttsClientCache = new Map<string, string>();
  private ttsAbort: AbortController | null = null;
  private speakSeq = 0;
  private studioTtsState: 'unknown' | 'available' | 'unavailable' = 'unknown';
  private studioTtsProbe: Promise<boolean> | null = null;

  checkStudioTts(): Promise<boolean> {
    if (this.studioTtsState === 'available') return Promise.resolve(true);
    if (this.studioTtsState === 'unavailable') return Promise.resolve(false);
    if (this.studioTtsProbe) return this.studioTtsProbe;

    // Static Netlify deployments do not run the Express /api/tts backend
    if (typeof window !== 'undefined') {
      const host = window.location.hostname.toLowerCase();
      if (host.endsWith('.netlify.app')) {
        this.studioTtsState = 'unavailable';
        return Promise.resolve(false);
      }
      try {
        if (sessionStorage.getItem('starlight_tts_unavailable') === '1') {
          this.studioTtsState = 'unavailable';
          return Promise.resolve(false);
        }
      } catch {
        // ignore storage restrictions
      }
    }

    this.studioTtsProbe = fetch('/api/tts/status')
      .then(async (r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) {
          this.studioTtsState = 'unavailable';
          try {
            sessionStorage.setItem('starlight_tts_unavailable', '1');
          } catch {
            // ignore
          }
          return false;
        }
        const d = (await r.json()) as { available?: boolean };
        const ok = Boolean(d?.available);
        this.studioTtsState = ok ? 'available' : 'unavailable';
        return ok;
      })
      .catch(() => {
        this.studioTtsState = 'unavailable';
        return false;
      })
      .finally(() => {
        this.studioTtsProbe = null;
      });

    return this.studioTtsProbe;
  }

  private bindUnlockListeners() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const handleGesture = () => {
      this.unlock();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.audioRef && !this.audioRef.muted) {
        if (this.ac?.state === 'suspended') {
          this.ac.resume().then(() => this.flushPending()).catch(() => {});
        }
      }
    });
  }

  unlock() {
    const audio = this.audioRef;
    if (!audio || audio.muted) return;
    const ac = this.ensureContext();
    if (!ac) return;
    if (ac.state === 'suspended') {
      ac.resume()
        .then(() => {
          this.applyVolumes(audio);
          this.flushPending();
        })
        .catch(() => {});
    } else {
      this.applyVolumes(audio);
      this.flushPending();
    }
  }

  private flushPending() {
    const audio = this.audioRef;
    if (!audio || audio.muted || !this.ac || this.ac.state !== 'running') return;
    if (this.ambPendingStart && audio.hum) {
      this.ambPendingStart = false;
      this.startAmbience(audio);
    }
    if (this.musicPendingStart && audio.music) {
      this.musicPendingStart = false;
      this.startMusic(audio);
    }
  }

  private ensureContext(): AudioContext | null {
    this.bindUnlockListeners();
    if (!this.ac) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;

      const ac = new Ctx();
      this.ac = ac;

      // Gentle master glue limiter to protect young ears from sudden spikes
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 24;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.04;
      comp.release.value = 0.35;
      this.compressor = comp;

      const master = ac.createGain();
      master.gain.value = 0;
      this.masterGain = master;

      const sfx = ac.createGain();
      sfx.gain.value = 0;
      this.sfxGain = sfx;

      // Warm music & ambience bus with soft low-pass + lush stereo hall reverb
      const musicBus = ac.createGain();
      musicBus.gain.value = 0;
      this.musicBus = musicBus;

      const musicSub = ac.createGain();
      musicSub.gain.value = 0;
      this.musicSubGain = musicSub;

      const ambSub = ac.createGain();
      ambSub.gain.value = 0;
      this.ambSubGain = ambSub;

      const musicFilter = ac.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 2650;
      musicFilter.Q.value = 0.6;
      this.musicFilter = musicFilter;

      const dryGain = ac.createGain();
      dryGain.gain.value = 0.72;
      this.dryGain = dryGain;

      const reverbSend = ac.createGain();
      reverbSend.gain.value = 0.56;
      this.reverbSendGain = reverbSend;

      const reverb = ac.createConvolver();
      reverb.buffer = createStereoReverbImpulse(ac, 3.4, 2.5);
      this.reverbNode = reverb;

      // Gentle subtle reverb send for SFX so chimes shimmer smoothly too
      const sfxReverbSend = ac.createGain();
      sfxReverbSend.gain.value = 0.22;

      // Routing
      musicSub.connect(musicFilter);
      ambSub.connect(musicFilter);
      musicFilter.connect(dryGain);
      musicFilter.connect(reverbSend);
      reverbSend.connect(reverb);

      dryGain.connect(musicBus);
      reverb.connect(musicBus);
      musicBus.connect(master);

      sfx.connect(master);
      sfx.connect(sfxReverbSend);
      sfxReverbSend.connect(reverb);

      master.connect(comp);
      comp.connect(ac.destination);
    }
    return this.ac;
  }

  private applyVolumes(audio: AudioSettings) {
    if (!this.ac || !this.masterGain || !this.sfxGain || !this.musicBus || !this.musicSubGain || !this.ambSubGain) {
      return;
    }
    const now = this.ac.currentTime;
    const duckMult = this.isDucking ? 0.36 : 1.0;

    if (audio.muted) {
      this.masterGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    this.masterGain.gain.setTargetAtTime(1.0, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(audio.sfx ? audio.sfxVol : 0, now, 0.06);
    this.musicBus.gain.setTargetAtTime((audio.music || audio.hum ? audio.musicVol : 0) * duckMult, now, this.isDucking ? 0.14 : 0.45);
    this.musicSubGain.gain.setTargetAtTime(audio.music ? 1.0 : 0, now, 0.25);
    this.ambSubGain.gain.setTargetAtTime(audio.hum ? (audio.music ? 0.62 : 0.95) : 0, now, 0.35);
  }

  private setDucking(active: boolean) {
    if (this.duckReleaseTimer !== null) {
      window.clearTimeout(this.duckReleaseTimer);
      this.duckReleaseTimer = null;
    }
    this.isDucking = active;
    if (this.audioRef) {
      this.applyVolumes(this.audioRef);
    }
  }

  private scheduleDuckRelease(delayMs = 280) {
    if (this.duckReleaseTimer !== null) {
      window.clearTimeout(this.duckReleaseTimer);
    }
    this.duckReleaseTimer = window.setTimeout(() => {
      this.duckReleaseTimer = null;
      this.isDucking = false;
      if (this.audioRef) this.applyVolumes(this.audioRef);
    }, delayMs);
  }

  private ensureAudio(audio: AudioSettings): AudioContext | null {
    this.audioRef = audio;
    if (audio.muted) return null;
    const ac = this.ensureContext();
    if (!ac) return null;
    if (ac.state === 'suspended') {
      ac.resume()
        .then(() => {
          this.applyVolumes(audio);
          this.flushPending();
        })
        .catch(() => {});
    }
    this.applyVolumes(audio);
    return ac;
  }

  private makePanNode(a: AudioContext, pan: number, dest: AudioNode): AudioNode {
    if (typeof a.createStereoPanner === 'function') {
      const p = a.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      p.connect(dest);
      return p;
    }
    return dest;
  }

  private tone(
    f: number,
    d: number,
    at = 0,
    v = 0.2,
    type: OscillatorType = 'sine',
    f2?: number,
    dest?: AudioNode | null,
    attack = 0.04,
    pan = 0
  ) {
    if (!this.audioRef) return;
    const a = this.ensureAudio(this.audioRef);
    if (!a || a.state !== 'running' || !this.sfxGain) return;

    const target = dest || this.sfxGain;
    const t = a.currentTime + Math.max(0, at);
    const o = a.createOscillator();
    const g = a.createGain();
    const out = pan !== 0 ? this.makePanNode(a, pan, target) : target;

    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);

    const safeAtk = Math.min(attack, d * 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t + safeAtk);
    g.gain.exponentialRampToValueAtTime(0.00015, t + d);
    g.gain.linearRampToValueAtTime(0, t + d + 0.06);

    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + d + 0.09);
  }

  // Soft detuned dual-oscillator synth pad voice with warm filter bloom
  private padVoice(
    f: number,
    dur: number,
    at: number,
    vol: number,
    pan: number,
    attack: number,
    cutoff = 1100
  ) {
    if (!this.ac || this.ac.state !== 'running' || !this.musicSubGain) return;
    const a = this.ac;
    const t = a.currentTime + Math.max(0, at);
    const o1 = a.createOscillator();
    const o2 = a.createOscillator();
    const flt = a.createBiquadFilter();
    const g = a.createGain();
    const out = this.makePanNode(a, pan, this.musicSubGain);

    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(f, t);
    o2.frequency.setValueAtTime(f, t);
    // Delicate chorus detune for lush celestial width
    o1.detune.setValueAtTime(-4.2, t);
    o2.detune.setValueAtTime(4.8, t);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.max(240, cutoff * 0.45), t);
    flt.frequency.exponentialRampToValueAtTime(cutoff, t + Math.min(dur * 0.42, attack * 1.15));
    flt.frequency.exponentialRampToValueAtTime(Math.max(260, cutoff * 0.48), t + dur);
    flt.Q.value = 0.7;

    const safeAtk = Math.min(attack, dur * 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + safeAtk);
    g.gain.setValueAtTime(vol * 0.92, t + Math.max(safeAtk, dur * 0.62));
    g.gain.exponentialRampToValueAtTime(0.00015, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.12);

    const mix2 = a.createGain();
    mix2.gain.value = 0.34;

    o1.connect(flt);
    o2.connect(mix2);
    mix2.connect(flt);
    flt.connect(g);
    g.connect(out);

    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.16);
    o2.stop(t + dur + 0.16);
  }

  // Warm celesta / harp / music-box note with soft harmonic shimmer
  private celestaNote(f: number, dur: number, at: number, vol: number, pan: number, warmOctave = false) {
    if (!this.ac || this.ac.state !== 'running' || !this.musicSubGain) return;
    this.tone(f, dur, at, vol, 'sine', undefined, this.musicSubGain, 0.025, pan);
    this.tone(f * 2, dur * 0.62, at + 0.006, vol * 0.22, 'sine', undefined, this.musicSubGain, 0.015, pan * 0.8);
    if (warmOctave) {
      this.tone(f * 0.5, dur * 1.1, at + 0.02, vol * 0.28, 'sine', undefined, this.musicSubGain, 0.09, -pan * 0.35);
    }
  }

  // Singing bowl / crystal bell voice with slow silky bloom
  private bowlNote(f: number, dur: number, at: number, vol: number, pan: number) {
    if (!this.ac || this.ac.state !== 'running' || !this.musicSubGain) return;
    this.tone(f, dur, at, vol, 'sine', undefined, this.musicSubGain, 0.08, pan);
    this.tone(f * 1.003, dur * 0.96, at, vol * 0.5, 'sine', undefined, this.musicSubGain, 0.1, -pan * 0.5);
    this.tone(f * 2.002, dur * 0.55, at + 0.02, vol * 0.16, 'sine', undefined, this.musicSubGain, 0.05, pan * 0.7);
    this.tone(f * 2.998, dur * 0.32, at + 0.03, vol * 0.05, 'sine', undefined, this.musicSubGain, 0.04, -pan * 0.7);
  }

  private cosmicGlide() {
    if (!this.audioRef) return;
    const a = this.ensureAudio(this.audioRef);
    if (!a || a.state !== 'running' || !this.sfxGain) return;
    const t = a.currentTime;
    [261.63, 392.0].forEach((f, i) => {
      const o = a.createOscillator();
      const fl = a.createBiquadFilter();
      const g = a.createGain();
      o.type = i ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 2, t + 0.95);
      fl.type = 'lowpass';
      fl.frequency.setValueAtTime(450, t);
      fl.frequency.exponentialRampToValueAtTime(1600, t + 0.8);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(i ? 0.09 : 0.13, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0002, t + 1.05);
      g.gain.linearRampToValueAtTime(0, t + 1.12);
      o.connect(fl);
      fl.connect(g);
      g.connect(this.sfxGain!);
      o.start(t);
      o.stop(t + 1.15);
    });
  }

  playSfx(k: SfxKind, audio: AudioSettings) {
    this.audioRef = audio;
    if (audio.muted || !audio.sfx) return;
    const a = this.ensureAudio(audio);
    if (!a) return;

    const trigger = () => {
      if (k === 'pop') {
        this.tone(280, 0.28, 0, 0.2, 'sine', 580, undefined, 0.02);
        this.tone(880, 0.35, 0.08, 0.085, 'sine', 1174, undefined, 0.02, 0.18);
      } else if (k === 'chime') {
        this.tone(659.25, 0.56, 0, 0.16, 'sine', undefined, undefined, 0.02, -0.2);
        this.tone(987.77, 0.62, 0.11, 0.12, 'sine', undefined, undefined, 0.02, 0.1);
        this.tone(1318.5, 0.72, 0.22, 0.085, 'sine', undefined, undefined, 0.02, 0.28);
      } else if (k === 'twinkle') {
        [1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => {
          this.tone(f, 0.52, i * 0.06, 0.08, 'sine', undefined, undefined, 0.015, (i - 1.5) * 0.25);
        });
      } else if (k === 'outfit') {
        this.tone(440, 0.24, 0, 0.13, 'triangle', 660, undefined, 0.02);
        this.tone(1320, 0.44, 0.1, 0.09, 'sine', undefined, undefined, 0.02, 0.22);
      } else if (k === 'bubble') {
        this.tone(360, 0.2, 0, 0.15, 'sine', 740, undefined, 0.015, -0.15);
        this.tone(540, 0.19, 0.09, 0.1, 'sine', 980, undefined, 0.015, 0.15);
      } else if (k === 'comet') {
        this.tone(880, 0.9, 0, 0.08, 'sine', 330, undefined, 0.05, -0.45);
        this.tone(1320, 0.7, 0.06, 0.045, 'triangle', 495, undefined, 0.08, 0.45);
      } else if (k === 'celesta') {
        [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          this.tone(f, 0.9, i * 0.09, 0.1, 'sine', undefined, undefined, 0.012, (i - 1.5) * 0.22);
        });
      } else if (k === 'win') {
        this.cosmicGlide();
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => {
          this.tone(f, 1.05, 0.75 + i * 0.13, 0.13, 'triangle', undefined, undefined, 0.03, (i - 2) * 0.18);
        });
      }
    };

    if (a.state === 'suspended') {
      a.resume().then(trigger).catch(() => {});
    } else {
      trigger();
    }
  }

  stopHum() {
    this.ambPendingStart = false;
    if (this.ambStopFn) {
      try {
        this.ambStopFn();
      } catch {
        // noop
      }
      this.ambStopFn = null;
      this.currentAmbStyle = null;
    }
  }

  private createSoftNoiseBuffer(ac: AudioContext, seconds: number, kind: 'pink' | 'brown'): AudioBuffer {
    const len = Math.floor(ac.sampleRate * seconds);
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      if (kind === 'brown') {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.028 * w) / 1.028;
          data[i] = last * 2.6;
        }
      } else {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
          b6 = white * 0.115926;
        }
      }
      // Smooth crossfade loop seam over 200ms so looping never clicks
      const fade = Math.floor(ac.sampleRate * 0.2);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        const aVal = data[i];
        const bVal = data[len - fade + i];
        data[len - fade + i] = bVal * (1 - t) + aVal * t;
      }
    }
    return buf;
  }

  private startAmbience(audio: AudioSettings) {
    const a = this.ensureAudio(audio);
    if (!a || !this.ambSubGain) return;
    if (a.state !== 'running') {
      this.ambPendingStart = true;
      return;
    }

    this.stopHum();
    const style = audio.ambStyle || 'starship';
    this.currentAmbStyle = style;

    // Dedicated fade-in / fade-out envelope node for zero-click starts & stops
    const env = a.createGain();
    env.gain.setValueAtTime(0.0001, a.currentTime);
    env.gain.setTargetAtTime(1.0, a.currentTime, 0.55);
    env.connect(this.ambSubGain);

    const stopNodes: { stop: () => void }[] = [];
    const timers: number[] = [];

    const registerStop = () => {
      this.ambStopFn = () => {
        timers.forEach((id) => window.clearInterval(id));
        const now = a.currentTime;
        try {
          env.gain.cancelScheduledValues(now);
          env.gain.setTargetAtTime(0, now, 0.16);
        } catch {
          // noop
        }
        window.setTimeout(() => {
          stopNodes.forEach((n) => {
            try {
              n.stop();
            } catch {
              // noop
            }
          });
          try {
            env.disconnect();
          } catch {
            // noop
          }
        }, 650);
      };
    };

    if (style === 'starship') {
      // Cozy warm cabin hum: velvet harmonic fifth + subtle slow filter tide
      const flt = a.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 340;
      flt.Q.value = 0.8;
      flt.connect(env);

      const lfo = a.createOscillator();
      const lfoG = a.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.1;
      lfoG.gain.value = 75;
      lfo.connect(lfoG);
      lfoG.connect(flt.frequency);
      lfo.start();
      stopNodes.push(lfo);

      const voices: [number, number, OscillatorType, number][] = [
        [65.41, 0.085, 'sine', 0],
        [98.0, 0.055, 'sine', -0.25],
        [130.81, 0.04, 'triangle', 0.25],
        [196.0, 0.018, 'sine', 0.15],
      ];
      voices.forEach(([f, vol, type, pan]) => {
        const o = a.createOscillator();
        const g = a.createGain();
        const out = this.makePanNode(a, pan, flt);
        o.type = type;
        o.frequency.value = f;
        g.gain.value = vol;
        o.connect(g);
        g.connect(out);
        o.start();
        stopNodes.push(o);
      });
    } else if (style === 'wind') {
      // Silky stereo pink-noise solar breeze sweeping softly across space
      const src = a.createBufferSource();
      src.buffer = this.createSoftNoiseBuffer(a, 5, 'pink');
      src.loop = true;

      const flt = a.createBiquadFilter();
      flt.type = 'bandpass';
      flt.Q.value = 1.1;
      flt.frequency.value = 360;

      const lfo = a.createOscillator();
      const lfoG = a.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08;
      lfoG.gain.value = 135;
      lfo.connect(lfoG);
      lfoG.connect(flt.frequency);

      const g = a.createGain();
      g.gain.value = 0.26;
      src.connect(flt);
      flt.connect(g);
      g.connect(env);
      src.start();
      lfo.start();
      stopNodes.push(src, lfo);
    } else if (style === 'rain') {
      // Cozy cabin rain: velvety stereo brown noise + gentle soft musical droplets (zero harsh clicks)
      const src = a.createBufferSource();
      src.buffer = this.createSoftNoiseBuffer(a, 5, 'brown');
      src.loop = true;

      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 780;

      const hp = a.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 110;

      const g = a.createGain();
      g.gain.value = 0.24;

      src.connect(lp);
      lp.connect(hp);
      hp.connect(g);
      g.connect(env);
      src.start();
      stopNodes.push(src);

      // Gentle occasional raindrop plinks in stereo
      const dropFreqs = [880, 1046.5, 1174.66, 1318.5, 1567.98];
      const dropTimer = window.setInterval(() => {
        if (!this.ac || this.ac.state !== 'running' || !this.audioRef || this.audioRef.muted || !this.audioRef.hum) {
          return;
        }
        const f = dropFreqs[(Math.random() * dropFreqs.length) | 0] * (0.94 + Math.random() * 0.12);
        const pan = Math.random() * 1.3 - 0.65;
        this.tone(f, 0.22, 0, 0.012 + Math.random() * 0.01, 'sine', f * 0.82, env, 0.01, pan);
      }, 680);
      timers.push(dropTimer);
    } else if (style === 'waves') {
      // Slow breathing ocean-planet surf (~10s gentle tide)
      const src = a.createBufferSource();
      src.buffer = this.createSoftNoiseBuffer(a, 6, 'brown');
      src.loop = true;

      const flt = a.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 460;

      const g = a.createGain();
      g.gain.value = 0.22;

      const lfo = a.createOscillator();
      const lfoG = a.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.095;
      lfoG.gain.value = 0.14;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);

      const fltLfo = a.createOscillator();
      const fltLfoG = a.createGain();
      fltLfo.type = 'sine';
      fltLfo.frequency.value = 0.095;
      fltLfoG.gain.value = 210;
      fltLfo.connect(fltLfoG);
      fltLfoG.connect(flt.frequency);

      src.connect(flt);
      flt.connect(g);
      g.connect(env);
      src.start();
      lfo.start();
      fltLfo.start();
      stopNodes.push(src, lfo, fltLfo);
    } else if (style === 'chimes') {
      // Sparse ethereal starlight wind chimes drifting in warm stereo reverb
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1174.66, 1318.5];
      const playChime = () => {
        if (!this.ac || this.ac.state !== 'running' || !this.audioRef || this.audioRef.muted || !this.audioRef.hum) {
          return;
        }
        const f = notes[(Math.random() * notes.length) | 0];
        const pan = Math.random() * 1.4 - 0.7;
        this.tone(f, 3.8, 0, 0.042, 'sine', undefined, env, 0.04, pan);
        if (Math.random() < 0.55) {
          const f2 = notes[(Math.random() * notes.length) | 0];
          this.tone(f2, 3.5, 0.45 + Math.random() * 0.4, 0.032, 'sine', undefined, env, 0.05, -pan * 0.75);
        }
      };
      playChime();
      const chimeTimer = window.setInterval(playChime, 3100);
      timers.push(chimeTimer);
    } else {
      // Pulsar: deep soothing rhythmic lighthouse pulse
      const flt = a.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 320;
      flt.connect(env);

      const o1 = a.createOscillator();
      const o2 = a.createOscillator();
      const g1 = a.createGain();
      const lfo = a.createOscillator();
      const lfoG = a.createGain();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.value = 82.41;
      o2.frequency.value = 164.81;
      g1.gain.value = 0.085;
      lfo.type = 'sine';
      lfo.frequency.value = 0.25;
      lfoG.gain.value = 0.045;
      lfo.connect(lfoG);
      lfoG.connect(g1.gain);
      o1.connect(g1);
      o2.connect(g1);
      g1.connect(flt);
      o1.start();
      o2.start();
      lfo.start();
      stopNodes.push(o1, o2, lfo);
    }

    registerStop();
  }

  stopMusic() {
    this.musicPendingStart = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.currentMusicStyle = null;
    }
  }

  private playMusicTick() {
    const audio = this.audioRef;
    if (!audio || audio.muted || !audio.music) return;
    if (!this.ac || this.ac.state !== 'running' || !this.musicSubGain) {
      this.musicPendingStart = true;
      return;
    }
    const style = audio.musicStyle || 'lullaby';

    if (style === 'lullaby') {
      const bar = LULLABY_BARS[this.noteIdx % LULLABY_BARS.length];
      // Warm cradle bass + soft pad bed
      this.padVoice(bar.bass, 4.3, 0, 0.07, 0, 0.85, 420);
      bar.pad.forEach((f, i) => {
        this.padVoice(f, 4.2, i * 0.06, 0.032, (i - 1) * 0.42, 0.95, 980);
      });
      // Delicate celesta lullaby notes
      bar.melody.forEach(([f, offset], i) => {
        const pan = (i % 2 === 0 ? -1 : 1) * 0.28;
        this.celestaNote(f, 2.3, offset, 0.062, pan, i === 0);
      });
    } else if (style === 'nebula') {
      const ch = NEBULA_CHORDS[this.noteIdx % NEBULA_CHORDS.length];
      // Deep velvet sub-root
      this.padVoice(ch.root, 6.2, 0, 0.055, 0, 1.8, 280);
      // Lush detuned choir pad
      ch.notes.forEach((f, i) => {
        const pan = ((i / Math.max(1, ch.notes.length - 1)) * 2 - 1) * 0.62;
        this.padVoice(f, 5.9, i * 0.14, 0.029, pan, 1.65, 1180);
      });
      // Occasional faraway twinkling harmonic
      this.celestaNote(ch.shimmer, 3.8, 1.8, 0.026, (this.noteIdx % 2 === 0 ? 0.52 : -0.52));
    } else if (style === 'moonlight') {
      const bar = MOONLIGHT_BARS[this.noteIdx % MOONLIGHT_BARS.length];
      // Soft floating bass pulse
      this.padVoice(bar.bass, 3.8, 0, 0.06, -0.1, 0.35, 520);
      this.padVoice(bar.bass * 1.5, 3.4, 0.12, 0.03, 0.1, 0.55, 760);
      // Gentle waltz music-box notes
      bar.pattern.forEach((f, i) => {
        const pan = Math.sin(i * 1.1) * 0.4;
        this.celestaNote(f, 2.2, i * 0.58, 0.052, pan, false);
      });
    } else if (style === 'aurora') {
      const ch = AURORA_ARPS[this.noteIdx % AURORA_ARPS.length];
      // Warm drifting pad cushion underneath harp
      this.padVoice(ch.bass, 4.6, 0, 0.062, 0, 1.1, 480);
      this.padVoice(ch.bass * 2, 4.2, 0.15, 0.032, 0.2, 1.2, 860);
      // Flowing stereo harp arpeggios
      ch.notes.forEach((f, i) => {
        const pan = ((i / (ch.notes.length - 1)) * 2 - 1) * 0.55;
        this.celestaNote(f, 3.1, i * 0.56, 0.056, pan, i === 0);
      });
    } else if (style === 'orbit') {
      const [sub, root, fifth] = ORBIT_FIFTHS[this.noteIdx % ORBIT_FIFTHS.length];
      // Grounding deep meditative harmonic fifths
      this.padVoice(sub, 6.4, 0, 0.06, 0, 1.9, 260);
      this.padVoice(root, 6.1, 0.22, 0.052, -0.32, 1.75, 580);
      this.padVoice(fifth, 5.9, 0.55, 0.04, 0.32, 1.85, 780);
      // Distant soft bowl shimmer high overhead
      this.bowlNote(fifth * 2, 4.8, 1.5, 0.025, this.noteIdx % 2 === 0 ? -0.45 : 0.45);
    } else {
      // Saturn's singing rings: pure singing bowls & crystal harmonic bells
      const bar = RING_BOWLS[this.noteIdx % RING_BOWLS.length];
      this.padVoice(bar.drone, 4.6, 0, 0.045, 0, 1.2, 420);
      bar.bells.forEach((f, i) => {
        const pan = (i - 1) * 0.48;
        this.bowlNote(f, 4.4, i * 0.72, i === 0 ? 0.058 : 0.038, pan);
      });
    }

    this.noteIdx++;
  }

  private startMusic(audio: AudioSettings) {
    this.stopMusic();
    this.audioRef = audio;
    const ac = this.ensureAudio(audio);
    if (!ac) return;
    if (ac.state !== 'running') {
      this.musicPendingStart = true;
      return;
    }

    this.currentMusicStyle = audio.musicStyle || 'lullaby';
    this.playMusicTick();

    const intervalMap: Record<string, number> = {
      nebula: 5200,
      orbit: 5400,
      aurora: 3800,
      moonlight: 3500,
      lullaby: 3700,
      rings: 3600,
    };
    this.musicTimer = window.setInterval(
      () => this.playMusicTick(),
      intervalMap[this.currentMusicStyle] || 3700
    );
  }

  previewMusic(audio: AudioSettings) {
    const activeAudio = audio.muted ? { ...audio, muted: false, music: true } : { ...audio, music: true };
    this.audioRef = activeAudio;
    const ac = this.ensureAudio(activeAudio);
    if (!ac) return;
    const launch = () => {
      this.applyVolumes(activeAudio);
      this.startMusic(activeAudio);
    };
    if (ac.state === 'suspended') {
      ac.resume().then(launch).catch(() => {});
    } else {
      launch();
    }
  }

  sync(audio: AudioSettings) {
    this.audioRef = audio;
    if (audio.muted) {
      this.cancelSpeech();
      this.stopHum();
      this.stopMusic();
      if (this.ac && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ac.currentTime, 0.08);
      }
      return;
    }
    const a = this.ensureAudio(audio);
    if (!a) return;

    if (audio.hum) {
      if (!this.ambStopFn || this.currentAmbStyle !== audio.ambStyle) {
        this.startAmbience(audio);
      }
    } else {
      this.stopHum();
    }

    if (audio.music) {
      if (this.musicTimer === null || this.currentMusicStyle !== audio.musicStyle) {
        this.startMusic(audio);
      }
    } else {
      this.stopMusic();
    }
  }

  private captionCb: ((text: string) => void) | null = null;
  private speakingCb: ((speaking: boolean) => void) | null = null;
  private clearSpeech = false;

  setCaptionListener(cb: ((text: string) => void) | null) {
    this.captionCb = cb;
  }

  setSpeakingListener(cb: ((speaking: boolean) => void) | null) {
    this.speakingCb = cb;
  }

  setClearSpeech(enabled: boolean) {
    this.clearSpeech = enabled;
  }

  private emitCaption(text: string) {
    if (this.captionCb) this.captionCb(text);
  }

  private emitSpeaking(speaking: boolean) {
    if (this.speakingCb) this.speakingCb(speaking);
  }

  private speakDeviceFallback(text: string, appCode: string, audio: AudioSettings) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) return;
    const v = pickVoiceForLang(appCode, audio);
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const st = VOICE_STYLES[audio.voiceStyle] || VOICE_STYLES.friendly;
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      } else {
        u.lang = appCode;
      }
      u.pitch = st.pitch;
      u.rate = this.clearSpeech ? Math.max(0.7, st.rate * 0.88) : st.rate;
      u.volume = audio.voiceVol;
      u.onstart = () => {
        this.setDucking(true);
        this.emitSpeaking(true);
      };
      u.onend = () => {
        this.emitSpeaking(false);
        this.scheduleDuckRelease(280);
      };
      u.onerror = () => {
        this.emitSpeaking(false);
        this.scheduleDuckRelease(150);
      };
      this.setDucking(true);
      this.emitSpeaking(true);
      window.speechSynthesis.speak(u);
    } catch {
      this.emitSpeaking(false);
      this.scheduleDuckRelease(100);
    }
  }

  async speak(text: string, appCode: string, audio: AudioSettings) {
    if (!text.trim()) return;
    this.emitCaption(text.trim());
    if (audio.muted || !audio.narration) return;
    this.cancelSpeech();
    const mySeq = ++this.speakSeq;
    this.emitSpeaking(true);

    if (audio.voiceSource === 'device' || this.studioTtsState === 'unavailable') {
      this.speakDeviceFallback(text, appCode, audio);
      return;
    }

    const effectiveStyle = this.clearSpeech ? 'calm' : audio.voiceStyle;
    const cacheKey = `${appCode}|${audio.studioVoice}|${effectiveStyle}|${text.trim()}`;
    const cachedUrl = this.ttsClientCache.get(cacheKey);
    if (cachedUrl) {
      this.playDataUrl(cachedUrl, audio.voiceVol);
      return;
    }

    const controller = new AbortController();
    this.ttsAbort = controller;

    const callApi = async () =>
      fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          langCode: appCode,
          voice: audio.studioVoice,
          style: effectiveStyle,
        }),
        signal: controller.signal,
      });

    try {
      // On first use, check status once if unknown so static hosts avoid repeated POST 404s
      if (this.studioTtsState === 'unknown') {
        const available = await this.checkStudioTts();
        if (mySeq !== this.speakSeq || audio.muted || !audio.narration) return;
        if (!available) {
          this.speakDeviceFallback(text, appCode, audio);
          return;
        }
      }

      let resp = await callApi();
      // If temporarily rate-limited, wait briefly and retry once automatically
      if (resp.status === 429 && mySeq === this.speakSeq) {
        await new Promise((r) => setTimeout(r, 1200));
        if (mySeq !== this.speakSeq) return;
        resp = await callApi();
      }

      if (mySeq !== this.speakSeq || audio.muted || !audio.narration) return;

      const ct = resp.headers.get('content-type') || '';
      if (resp.status === 404 || resp.status === 405 || resp.status === 501 || !ct.includes('application/json')) {
        this.studioTtsState = 'unavailable';
        this.speakDeviceFallback(text, appCode, audio);
        return;
      }

      if (!resp.ok) {
        this.speakDeviceFallback(text, appCode, audio);
        return;
      }

      const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64 || mySeq !== this.speakSeq) {
        this.speakDeviceFallback(text, appCode, audio);
        return;
      }

      const mime = data.mimeType || 'audio/wav';
      const url = `data:${mime};base64,${data.audioBase64}`;
      if (this.ttsClientCache.size > 60) {
        const firstKey = this.ttsClientCache.keys().next().value;
        if (firstKey) this.ttsClientCache.delete(firstKey);
      }
      this.ttsClientCache.set(cacheKey, url);
      this.playDataUrl(url, audio.voiceVol);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      if (mySeq === this.speakSeq) {
        this.speakDeviceFallback(text, appCode, audio);
      }
    }
  }

  private playDataUrl(dataUrl: string, volume: number) {
    try {
      if (this.ttsAudioEl) {
        this.ttsAudioEl.pause();
        this.ttsAudioEl.src = '';
      }
      const el = new Audio(dataUrl);
      el.volume = Math.max(0.05, Math.min(1, volume));
      el.addEventListener('playing', () => {
        this.setDucking(true);
        this.emitSpeaking(true);
      });
      el.addEventListener('ended', () => {
        this.emitSpeaking(false);
        this.scheduleDuckRelease(350);
      });
      el.addEventListener('error', () => {
        this.emitSpeaking(false);
        this.scheduleDuckRelease(150);
      });
      this.ttsAudioEl = el;
      this.setDucking(true);
      this.emitSpeaking(true);
      el.play().catch(() => {
        this.emitSpeaking(false);
        this.scheduleDuckRelease(120);
      });
    } catch {
      this.emitSpeaking(false);
      this.scheduleDuckRelease(120);
    }
  }

  cancelSpeech() {
    this.speakSeq++;
    if (this.ttsAbort) {
      this.ttsAbort.abort();
      this.ttsAbort = null;
    }
    if (this.ttsAudioEl) {
      try {
        this.ttsAudioEl.pause();
        this.ttsAudioEl.src = '';
      } catch {
        // noop
      }
      this.ttsAudioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    this.emitSpeaking(false);
    this.scheduleDuckRelease(180);
  }
}

export const spaceAudio = new CalmSpaceAudio();
