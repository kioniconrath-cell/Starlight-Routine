import {
  AgeGroup,
  AgeTrack,
  AmbStyleKey,
  AppState,
  ConstellationId,
  CrewAccentKey,
  MascotGender,
  MascotId,
  MeteorColorKey,
  MeteorTypeKey,
  MissionPack,
  MusicStyleKey,
  NovaColorKey,
  OutfitKey,
  StudioVoiceKey,
  VoiceStyleKey,
} from '../types';
import { I18N } from '../data/i18n';
import { GROWTH_WORLDS, OUTFIT_CATALOG } from '../data/missions';
import { CREW_ACCENTS, MASCOT_ROSTER, METEOR_COLORS, METEOR_TYPES, NOVA_COLORS, getMascotInfo } from '../data/mascotStyles';

export const STORE_KEY = 'starlight_routine_v3';
const LEGACY_KEYS = ['starlight_routine_v2', 'dwight_on_time_v1'];

export const STUDIO_VOICES: {
  id: StudioVoiceKey;
  label: string;
  desc: string;
  suggestedGender: MascotGender | 'any';
}[] = [
  { id: 'Puck', label: 'Puck', desc: 'Warm & Friendly · All 20 languages', suggestedGender: 'boy' },
  { id: 'Kore', label: 'Kore', desc: 'Warm & Gentle · All 20 languages', suggestedGender: 'girl' },
  { id: 'Zephyr', label: 'Zephyr', desc: 'Bright & Airy · All 20 languages', suggestedGender: 'any' },
  { id: 'Charon', label: 'Charon', desc: 'Calm & Deep · All 20 languages', suggestedGender: 'boy' },
  { id: 'Fenrir', label: 'Fenrir', desc: 'Playful & Bold · All 20 languages', suggestedGender: 'boy' },
];

export const VOICE_STYLES: Record<VoiceStyleKey, { pitch: number; rate: number; label: string }> = {
  friendly: { pitch: 1.05, rate: 0.92, label: 'Warm & Clear' },
  little: { pitch: 1.38, rate: 0.98, label: 'Little Space Friend (High & Playful)' },
  calm: { pitch: 0.92, rate: 0.82, label: 'Calm Storyteller (Soft & Slow)' },
  bedtime: { pitch: 0.88, rate: 0.76, label: 'Gentle Bedtime (Dreamy & Slow)' },
  robot: { pitch: 0.72, rate: 0.95, label: 'Space-Bot (Deep & Crisp)' },
  bright: { pitch: 1.22, rate: 1.04, label: 'Excited Explorer (Bright & Bouncy)' },
  wise: { pitch: 0.95, rate: 0.88, label: 'Wise Astronomer (Warm & Steady)' },
  cheerful: { pitch: 1.15, rate: 1.0, label: 'Cheerful Friend (Sunny & Kind)' },
};

export const MUSIC_STYLES: { id: MusicStyleKey; label: string }[] = [
  { id: 'lullaby', label: 'Starlight Lullaby' },
  { id: 'nebula', label: 'Nebula Dream Pads' },
  { id: 'rings', label: 'Saturn Crystal Bells' },
  { id: 'moonlight', label: 'Moonlight Music Box' },
  { id: 'aurora', label: 'Aurora Harp Waves' },
  { id: 'orbit', label: 'Soft Orbit Drift' },
];

export const AMB_STYLES: { id: AmbStyleKey; label: string }[] = [
  { id: 'starship', label: 'Deep Starship Hum' },
  { id: 'wind', label: 'Solar Wind Breeze' },
  { id: 'pulsar', label: 'Cosmic Pulsar Shimmer' },
  { id: 'rain', label: 'Cozy Cabin Meteor Rain' },
  { id: 'waves', label: 'Ocean Planet Waves' },
  { id: 'chimes', label: 'Distant Space Chimes' },
];

export function getMascotName(genderOrId: MascotGender | MascotId): string {
  if (genderOrId === 'boy') return 'Dwight';
  if (genderOrId === 'girl') return 'Nova';
  if (genderOrId === 'nonbinary') return 'Atlas';
  return getMascotInfo(genderOrId).name;
}

export function getMascotTitle(genderOrId: MascotGender | MascotId): string {
  if (genderOrId === 'boy') return 'Dwight the Meteorite';
  if (genderOrId === 'girl') return 'Nova the Supernova';
  if (genderOrId === 'nonbinary') return 'Atlas the Star-Bot';
  return getMascotInfo(genderOrId).title;
}

export function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function defaultState(): AppState {
  const prefersStatic = getPrefersReducedMotion();
  return {
    lang: null,
    mascotGender: 'boy',
    mascotId: 'dwight',
    novaColor: 'rose',
    meteorType: 'stony',
    meteorColor: 'sand',
    crewAccent: 'cyan',
    pts: null,
    stage: 0,
    outfit: 'none',
    ageTrack: '3-8',
    selectedAgeGroup: 'early',
    hoverDraw: true,
    hoverPanSky: true,
    isCustomSteps: false,
    customSteps: null,
    customMissions: [],
    sensory: {
      dwight: !prefersStatic,
      sky: !prefersStatic,
      constAnim: !prefersStatic,
      flash: !prefersStatic,
      starsBg: true,
    },
    accessibility: {
      seizureSafe: prefersStatic,
      colorBlindMode: 'none',
      highContrast: false,
      textScale: 'normal',
      dyslexiaFont: false,
      boldOutlines: false,
      shapeLabels: false,
      captions: false,
      visualAlerts: false,
      monoClearSpeech: false,
      haptics: false,
      visualOnly: false,
      noHoldMode: false,
      largeTargets: false,
      leftHanded: false,
      tapGuard: false,
      warmTint: false,
      solidCards: false,
      readingFocus: false,
      lowClutter: false,
      autoReadSteps: false,
      pictureFirst: false,
      manualNext: false,
      captionSize: 'normal',
      captionPos: 'bottom',
      vestibularSafe: prefersStatic,
    },
    parentLock: {
      enabled: false,
      hashHex: '',
      saltHex: '',
      sameAsAccount: false,
    },
    audio: {
      muted: false,
      narration: true,
      voiceSource: 'studio',
      studioVoice: 'Puck',
      voiceVol: 0.85,
      voiceStyle: 'friendly',
      voices: {},
      sfx: true,
      sfxVol: 0.45,
      music: false,
      musicStyle: 'lullaby',
      musicVol: 0.35,
      hum: false,
      ambStyle: 'starship',
    },
    stats: {
      missionsCompleted: 0,
      stepsCompleted: 0,
      factsHeard: 0,
      starsEarned: 0,
      lastMissionDate: null,
      exploredConstellations: [],
      completedMissionIds: [],
    },
  };
}

export function loadState(): AppState {
  const d = defaultState();
  try {
    let raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      for (const k of LEGACY_KEYS) {
        raw = localStorage.getItem(k);
        if (raw) break;
      }
    }
    if (!raw) {
      const oldLang = localStorage.getItem('dwl');
      if (oldLang && I18N[oldLang]) d.lang = oldLang;
      return d;
    }
    const p = JSON.parse(raw) as Partial<AppState>;
    if (p.lang && I18N[p.lang]) d.lang = p.lang;
    const hasExplicitGender =
      p.mascotGender === 'boy' || p.mascotGender === 'girl' || p.mascotGender === 'nonbinary';
    if (hasExplicitGender && p.mascotGender) {
      d.mascotGender = p.mascotGender;
      d.mascotId =
        p.mascotGender === 'girl'
          ? 'nova'
          : p.mascotGender === 'nonbinary'
            ? 'atlas'
            : 'dwight';
    }
    if (p.mascotId && MASCOT_ROSTER.some((m) => m.id === p.mascotId)) {
      d.mascotId = p.mascotId as MascotId;
      d.mascotGender = hasExplicitGender && p.mascotGender
        ? p.mascotGender
        : getMascotInfo(d.mascotId).gender;
    }
    if (p.crewAccent && CREW_ACCENTS.some((c) => c.id === p.crewAccent)) {
      d.crewAccent = p.crewAccent as CrewAccentKey;
    }
    if (p.novaColor && NOVA_COLORS.some((c) => c.id === p.novaColor)) {
      d.novaColor = p.novaColor as NovaColorKey;
    }
    if (p.meteorType && METEOR_TYPES.some((t) => t.id === p.meteorType)) {
      d.meteorType = p.meteorType as MeteorTypeKey;
    }
    if (p.meteorColor && METEOR_COLORS.some((c) => c.id === p.meteorColor)) {
      d.meteorColor = p.meteorColor as MeteorColorKey;
    }
    if (Array.isArray(p.customMissions)) {
      d.customMissions = p.customMissions.filter(
        (m): m is MissionPack =>
          Boolean(m && typeof m.id === 'string' && typeof m.title === 'string' && Array.isArray(m.steps) && m.steps.length)
      );
    }
    if (Array.isArray(p.pts) && p.pts.length >= 8) d.pts = p.pts;
    if (typeof p.stage === 'number' && p.stage >= 0 && p.stage < GROWTH_WORLDS.length) d.stage = p.stage;
    if (p.outfit && OUTFIT_CATALOG.some((o) => o.key === p.outfit)) {
      d.outfit = p.outfit as OutfitKey;
    }
    if (p.ageTrack === '3-8' || p.ageTrack === '9-16') {
      d.ageTrack = p.ageTrack as AgeTrack;
    }
    const rawAge = p.selectedAgeGroup as string | undefined;
    if (rawAge === 'toddlers') {
      d.selectedAgeGroup = 'preschool';
      d.ageTrack = '3-8';
    } else if (rawAge === 'kids') {
      d.selectedAgeGroup = 'junior';
      d.ageTrack = '3-8';
    } else if (
      rawAge === 'preschool' ||
      rawAge === 'early' ||
      rawAge === 'junior' ||
      rawAge === 'tweens' ||
      rawAge === 'middle' ||
      rawAge === 'teens'
    ) {
      d.selectedAgeGroup = rawAge as AgeGroup;
      if (!p.ageTrack) {
        d.ageTrack = rawAge === 'tweens' || rawAge === 'middle' || rawAge === 'teens' ? '9-16' : '3-8';
      }
    }
    if (typeof p.hoverDraw === 'boolean') d.hoverDraw = p.hoverDraw;
    if (typeof p.hoverPanSky === 'boolean') d.hoverPanSky = p.hoverPanSky;
    if (p.isCustomSteps && Array.isArray(p.customSteps) && p.customSteps.length) {
      d.isCustomSteps = true;
      d.customSteps = p.customSteps;
    }
    if (p.sensory) {
      (['dwight', 'sky', 'constAnim', 'flash', 'starsBg'] as const).forEach((k) => {
        if (typeof p.sensory![k] === 'boolean') d.sensory[k] = p.sensory![k];
      });
    }
    if (p.accessibility) {
      const a = p.accessibility;
      (
        [
          'seizureSafe',
          'highContrast',
          'dyslexiaFont',
          'boldOutlines',
          'shapeLabels',
          'captions',
          'visualAlerts',
          'monoClearSpeech',
          'haptics',
          'visualOnly',
          'noHoldMode',
          'largeTargets',
          'leftHanded',
          'tapGuard',
          'warmTint',
          'solidCards',
          'readingFocus',
          'lowClutter',
          'autoReadSteps',
          'pictureFirst',
          'manualNext',
          'vestibularSafe',
        ] as const
      ).forEach((k) => {
        if (typeof a[k] === 'boolean') d.accessibility[k] = a[k];
      });
      if (
        a.colorBlindMode === 'none' ||
        a.colorBlindMode === 'protanopia' ||
        a.colorBlindMode === 'deuteranopia' ||
        a.colorBlindMode === 'tritanopia' ||
        a.colorBlindMode === 'achromatopsia'
      ) {
        d.accessibility.colorBlindMode = a.colorBlindMode;
      }
      if (a.textScale === 'normal' || a.textScale === 'large' || a.textScale === 'xlarge') {
        d.accessibility.textScale = a.textScale;
      }
      if (a.captionSize === 'normal' || a.captionSize === 'large' || a.captionSize === 'xlarge') {
        d.accessibility.captionSize = a.captionSize;
      }
      if (a.captionPos === 'bottom' || a.captionPos === 'top') {
        d.accessibility.captionPos = a.captionPos;
      }
    }
    if (p.parentLock) {
      if (typeof p.parentLock.enabled === 'boolean') d.parentLock.enabled = p.parentLock.enabled;
      if (typeof p.parentLock.hashHex === 'string') d.parentLock.hashHex = p.parentLock.hashHex;
      if (typeof p.parentLock.saltHex === 'string') d.parentLock.saltHex = p.parentLock.saltHex;
      if (typeof p.parentLock.sameAsAccount === 'boolean') d.parentLock.sameAsAccount = p.parentLock.sameAsAccount;
    }
    if (p.audio) {
      (['muted', 'narration', 'sfx', 'music', 'hum'] as const).forEach((k) => {
        if (typeof p.audio![k] === 'boolean') d.audio[k] = p.audio![k];
      });
      (['voiceVol', 'sfxVol', 'musicVol'] as const).forEach((k) => {
        if (typeof p.audio![k] === 'number' && !Number.isNaN(p.audio![k])) d.audio[k] = p.audio![k];
      });
      if (p.audio.voiceSource === 'studio' || p.audio.voiceSource === 'device') {
        d.audio.voiceSource = p.audio.voiceSource;
      }
      if (p.audio.studioVoice && STUDIO_VOICES.some((v) => v.id === p.audio!.studioVoice)) {
        d.audio.studioVoice = p.audio.studioVoice;
      }
      if (p.audio.voiceStyle && VOICE_STYLES[p.audio.voiceStyle]) d.audio.voiceStyle = p.audio.voiceStyle;
      if (p.audio.musicStyle && MUSIC_STYLES.some((m) => m.id === p.audio!.musicStyle)) {
        d.audio.musicStyle = p.audio.musicStyle;
      }
      if (p.audio.ambStyle && AMB_STYLES.some((a) => a.id === p.audio!.ambStyle)) {
        d.audio.ambStyle = p.audio.ambStyle;
      }
      if (p.audio.voices && typeof p.audio.voices === 'object') d.audio.voices = p.audio.voices;
    }
    if (p.stats) {
      (['missionsCompleted', 'stepsCompleted', 'factsHeard', 'starsEarned'] as const).forEach((k) => {
        if (typeof p.stats![k] === 'number') d.stats[k] = p.stats![k];
      });
      if (typeof p.stats.lastMissionDate === 'string') d.stats.lastMissionDate = p.stats.lastMissionDate;
      if (Array.isArray(p.stats.exploredConstellations)) {
        d.stats.exploredConstellations = p.stats.exploredConstellations as ConstellationId[];
      }
      if (Array.isArray(p.stats.completedMissionIds)) {
        d.stats.completedMissionIds = p.stats.completedMissionIds.filter((x) => typeof x === 'string');
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return d;
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    if (state.lang) localStorage.setItem('dwl', state.lang);
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedState(): void {
  try {
    localStorage.removeItem(STORE_KEY);
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem('dwl');
  } catch {
    // Ignore storage errors
  }
}
