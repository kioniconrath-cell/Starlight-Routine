export type ScreenId = 'lang' | 'draw' | 'home' | 'missions' | 'mission' | 'win' | 'journey' | 'stars' | 'parent';

export type MascotGender = 'boy' | 'girl' | 'nonbinary';

export type MascotId = 'dwight' | 'nova' | 'vega' | 'lyra' | 'atlas';

export type CrewAccentKey = 'cyan' | 'cobalt' | 'amber' | 'violet';

export type PlanetKey =
  | 'earth'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'ceres'
  | 'jupiter'
  | 'europa'
  | 'saturn'
  | 'titan'
  | 'uranus'
  | 'neptune'
  | 'pluto'
  | 'proxima'
  | 'starlight'
  | 'nebula';

export type NovaColorKey = 'rose' | 'blue' | 'gold' | 'violet' | 'emerald' | 'crimson';

export type MeteorTypeKey = 'stony' | 'iron' | 'stonyIron' | 'icy';

export type MeteorColorKey = 'sand' | 'slate' | 'rust' | 'amber' | 'obsidian';

export type OutfitKey =
  | 'none'
  | 'helmet'
  | 'visor'
  | 'scarf'
  | 'cap'
  | 'magnifier'
  | 'cape'
  | 'ring'
  | 'crown'
  | 'wings';

export type AgeTrack = '3-8' | '9-16';

export type AgeGroup = 'preschool' | 'early' | 'junior' | 'tweens' | 'middle' | 'teens';

export type MissionCategory = 'morning' | 'bedtime' | 'tidy' | 'growth' | 'feelings' | 'helper';

export type StudioVoiceKey = 'Puck' | 'Kore' | 'Zephyr' | 'Charon' | 'Fenrir';

export type VoiceSource = 'studio' | 'device';

export type VoiceStyleKey =
  | 'friendly'
  | 'little'
  | 'calm'
  | 'bedtime'
  | 'robot'
  | 'bright'
  | 'wise'
  | 'cheerful';

export type MusicStyleKey = 'lullaby' | 'nebula' | 'rings' | 'moonlight' | 'aurora' | 'orbit';

export type AmbStyleKey = 'starship' | 'wind' | 'pulsar' | 'rain' | 'waves' | 'chimes';

export type DwightMood = 'happy' | 'proud' | 'sleepy' | 'wow';

export type SkyTimeMode = 'tonight' | 'live' | 'day';

export type SkyOverlayMode = 'both' | 'lines' | 'art';

export type ArFilterMode = 'classic' | 'aurora' | 'nightred' | 'contrast';

export type ConstellationId = 'ori' | 'leo' | 'uma' | 'peg' | 'dra' | 'cas' | 'cyg';

export type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

export type TextScale = 'normal' | 'large' | 'xlarge';

export type CaptionSize = 'normal' | 'large' | 'xlarge';

export type CaptionPosition = 'bottom' | 'top';

export type Point2D = [number, number];

export interface SensorySettings {
  dwight: boolean;
  sky: boolean;
  constAnim: boolean;
  flash: boolean;
  starsBg: boolean;
}

export interface AccessibilitySettings {
  seizureSafe: boolean;
  colorBlindMode: ColorBlindMode;
  highContrast: boolean;
  textScale: TextScale;
  dyslexiaFont: boolean;
  boldOutlines: boolean;
  shapeLabels: boolean;
  captions: boolean;
  visualAlerts: boolean;
  monoClearSpeech: boolean;
  haptics: boolean;
  visualOnly: boolean;
  // Motor & Mobility
  noHoldMode: boolean;
  largeTargets: boolean;
  leftHanded: boolean;
  tapGuard: boolean;
  // Vision, Color & Light
  warmTint: boolean;
  solidCards: boolean;
  readingFocus: boolean;
  // Cognitive, Autism & Speech/AAC
  lowClutter: boolean;
  autoReadSteps: boolean;
  pictureFirst: boolean;
  manualNext: boolean;
  // Hearing & Vestibular
  captionSize: CaptionSize;
  captionPos: CaptionPosition;
  vestibularSafe: boolean;
}

export interface ParentalLockSettings {
  enabled: boolean;
  hashHex: string;
  saltHex: string;
  sameAsAccount: boolean;
}

export interface AudioSettings {
  muted: boolean;
  narration: boolean;
  voiceSource: VoiceSource;
  studioVoice: StudioVoiceKey;
  voiceVol: number;
  voiceStyle: VoiceStyleKey;
  voices: Record<string, string>;
  sfx: boolean;
  sfxVol: number;
  music: boolean;
  musicStyle: MusicStyleKey;
  musicVol: number;
  hum: boolean;
  ambStyle: AmbStyleKey;
}

export interface AppStats {
  missionsCompleted: number;
  stepsCompleted: number;
  factsHeard: number;
  starsEarned: number;
  lastMissionDate: string | null;
  exploredConstellations: ConstellationId[];
  completedMissionIds: string[];
}

export interface AppState {
  lang: string | null;
  mascotGender: MascotGender;
  mascotId: MascotId;
  novaColor: NovaColorKey;
  meteorType: MeteorTypeKey;
  meteorColor: MeteorColorKey;
  crewAccent: CrewAccentKey;
  pts: Point2D[] | null;
  stage: number;
  outfit: OutfitKey;
  ageTrack: AgeTrack;
  selectedAgeGroup: AgeGroup;
  hoverDraw: boolean;
  hoverPanSky: boolean;
  isCustomSteps: boolean;
  customSteps: string[] | null;
  customMissions: MissionPack[];
  sensory: SensorySettings;
  accessibility: AccessibilitySettings;
  parentLock: ParentalLockSettings;
  audio: AudioSettings;
  stats: AppStats;
}

export interface StopInfo {
  n: string;
  k: PlanetKey;
  o?: OutfitKey;
}

export interface GrowthWorld {
  k: PlanetKey;
  n: string;
  ageHint: string;
  typeLabel?: string;
  theme: string;
  themeTeens: string;
  summary: string;
  summaryTeens: string;
  fact: string;
  moreFacts?: string[];
  specs?: { label: string; value: string }[];
  color: string;
  o?: OutfitKey;
  outfitLabel?: string;
  outfitEmoji?: string;
  missionsNeeded: number;
}

export interface MissionPack {
  id: string;
  title: string;
  track: AgeTrack;
  ageGroup: AgeGroup;
  category: MissionCategory;
  emoji: string;
  xp: number;
  growthFocus: string;
  steps: string[];
  isCustom?: boolean;
}

export interface LangPack {
  n: string;
  code: string;
  rtl?: boolean;
  draw_h: string;
  hint: string;
  again: string;
  rnd: string;
  keep: string;
  home_h: string;
  go: string;
  mname: string;
  done: string;
  win_h: string;
  tomap: string;
  j_h: string;
  here: string;
  o_p: string;
  unl: string;
  p_h: string;
  r_mv: string;
  r_so: string;
  r_vol: string;
  r_hum: string;
  r_th: string;
  steps_p: string;
  save: string;
  saved: string;
  redraw: string;
  proto: string;
  nav: string[];
  hi: string;
  first: string;
  next: string;
  complete: string;
  ft: string;
  ft2: string;
  where: string;
  flew: string;
  wait: string;
  pl: string[];
  ol: string[];
  steps: string[];
  greet: string[];
  facts: string[][];
  w_pl?: string[];
  f_pl?: string[];
  wait_s?: string;
  s_sens?: string;
  s_aud?: string;
  s_rout?: string;
  s_data?: string;
  s_mvd?: string;
  s_mvs?: string;
  s_mvc?: string;
  s_mvf?: string;
  s_nar?: string;
  s_nvol?: string;
  s_vsel?: string;
  s_vstyle?: string;
  s_vtest?: string;
  s_sfx?: string;
  s_svol?: string;
  s_stest?: string;
  s_mus?: string;
  s_mstyle?: string;
  s_mvol?: string;
  s_astyle?: string;
  s_erase?: string;
  s_erase2?: string;
  s_cancel?: string;
  v_ok?: string;
  v_none?: string;
  v_nosup?: string;
  v_sample?: string;
  stats?: string;
  vs_names?: Partial<Record<VoiceStyleKey, string>>;
  ms_names?: Partial<Record<MusicStyleKey, string>>;
  as_names?: Partial<Record<AmbStyleKey, string>>;
  st_h?: string;
  st_sub?: string;
  st_cam_off?: string;
  st_cam_on?: string;
  st_sens_off?: string;
  st_sens_on?: string;
  st_loc_def?: string;
  st_loc_gps?: string;
  st_next_fact?: string;
  st_show?: string;
  st_t_tonight?: string;
  st_t_live?: string;
  st_t_day?: string;
  st_m_manual?: string;
  st_m_day?: string;
  st_m_cam_err?: string;
  st_m_sens_err?: string;
  st_m_sens_rel?: string;
  st_m_sens_cal?: string;
  st_m_look_down?: string;
  st_m_sens_active?: string;
  st_vis_now?: string;
  st_vis_low?: string;
  tap_hint?: string;
  [key: string]: unknown;
}

export type StarEntry = [number, number, number, string, string?];

export interface DeepSkyObject {
  id: string;
  ra: number;
  dec: number;
  kind: 'nebula' | 'galaxy' | 'cluster';
  color: string;
  names: Record<string, string>;
  facts: Record<string, string>;
}

export interface ConstellationData {
  id: ConstellationId;
  ra: number;
  dec: number;
  color: string;
  names: Record<string, string>;
  subs: Record<string, string>;
  stars: StarEntry[];
  lines: [number, number][];
  facts: Record<string, string[]>;
}
