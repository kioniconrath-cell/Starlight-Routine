import type { AgeTrack, CrewAccentKey, MascotGender, MascotId, MeteorColorKey, MeteorTypeKey, NovaColorKey } from '../types';

export interface NovaColorOption {
  id: NovaColorKey;
  label: string;
  desc: string;
  core: string;
  mid: string;
  outer: string;
  flare: string;
  swatch: string;
}

export const NOVA_COLORS: NovaColorOption[] = [
  {
    id: 'rose',
    label: 'Rose Nebula',
    desc: 'Classic hydrogen-pink glow',
    core: '#fff7fb',
    mid: '#ff8cc6',
    outer: '#9b3588',
    flare: '#ffc6e5',
    swatch: 'linear-gradient(135deg, #fff4fa 0%, #ff7ec2 52%, #8e2d82 100%)',
  },
  {
    id: 'blue',
    label: 'Blue Giant',
    desc: 'Bright cyan-sapphire star',
    core: '#f3fcff',
    mid: '#5ad8ff',
    outer: '#2358c9',
    flare: '#b8f0ff',
    swatch: 'linear-gradient(135deg, #f3fcff 0%, #4cd2ff 50%, #1f4fb8 100%)',
  },
  {
    id: 'gold',
    label: 'Solar Gold',
    desc: 'Warm sunlit amber flare',
    core: '#fffdf2',
    mid: '#ffcb57',
    outer: '#cf6824',
    flare: '#ffeaa1',
    swatch: 'linear-gradient(135deg, #fffcf0 0%, #ffc84d 50%, #c85c1b 100%)',
  },
  {
    id: 'violet',
    label: 'Amethyst',
    desc: 'Cosmic purple & lavender',
    core: '#faf5ff',
    mid: '#b983ff',
    outer: '#5629a8',
    flare: '#e2ccff',
    swatch: 'linear-gradient(135deg, #faf5ff 0%, #b378ff 50%, #4e229c 100%)',
  },
  {
    id: 'emerald',
    label: 'Aurora Teal',
    desc: 'Oxygen-mint glowing cloud',
    core: '#f2fffc',
    mid: '#4ce6c2',
    outer: '#167584',
    flare: '#aef7e6',
    swatch: 'linear-gradient(135deg, #f2fffc 0%, #40e0bd 50%, #126a7a 100%)',
  },
  {
    id: 'crimson',
    label: 'Ruby Flare',
    desc: 'Warm coral-crimson burst',
    core: '#fff6f0',
    mid: '#ff7066',
    outer: '#9e2640',
    flare: '#ffbeb8',
    swatch: 'linear-gradient(135deg, #fff5ef 0%, #ff685c 50%, #94203b 100%)',
  },
];

export interface MeteorTypeOption {
  id: MeteorTypeKey;
  label: string;
  short: string;
  desc: string;
}

export const METEOR_TYPES: MeteorTypeOption[] = [
  { id: 'stony', label: 'Stony', short: 'Stony', desc: 'Classic cratered rock' },
  { id: 'iron', label: 'Iron-Nickel', short: 'Iron', desc: 'Sleek brushed metal sheen' },
  { id: 'stonyIron', label: 'Gem-Iron', short: 'Pallasite', desc: 'Metal with glowing crystals' },
  { id: 'icy', label: 'Icy Comet', short: 'Icy', desc: 'Frosted crystal & starlight' },
];

export interface MeteorColorOption {
  id: MeteorColorKey;
  label: string;
  light: string;
  mid: string;
  dark: string;
  accent: string;
  swatch: string;
}

export const METEOR_COLORS: MeteorColorOption[] = [
  {
    id: 'sand',
    label: 'Sandstone',
    light: '#d9c7b6',
    mid: '#8e7c76',
    dark: '#473c40',
    accent: '#f5dfc8',
    swatch: 'linear-gradient(135deg, #dfd0c0, #8a7872 60%, #44393d)',
  },
  {
    id: 'slate',
    label: 'Cosmic Slate',
    light: '#c9d6e8',
    mid: '#73859e',
    dark: '#333e54',
    accent: '#e2ecfa',
    swatch: 'linear-gradient(135deg, #d0ddef, #6f829c 60%, #2d374c)',
  },
  {
    id: 'rust',
    label: 'Mars Rust',
    light: '#e8ad8c',
    mid: '#a65d47',
    dark: '#4f2a2a',
    accent: '#ffd0b3',
    swatch: 'linear-gradient(135deg, #edb392, #a25842 60%, #4a2526)',
  },
  {
    id: 'amber',
    label: 'Bronze Gold',
    light: '#f0d49c',
    mid: '#a87d44',
    dark: '#523920',
    accent: '#ffe8b8',
    swatch: 'linear-gradient(135deg, #f3d8a0, #a3783f 60%, #4a321b)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    light: '#a49bb8',
    mid: '#524969',
    dark: '#231e33',
    accent: '#d6cbed',
    swatch: 'linear-gradient(135deg, #aba1bf, #4f4566 60%, #1e192b)',
  },
];

export function getNovaPalette(id: NovaColorKey): NovaColorOption {
  return NOVA_COLORS.find((c) => c.id === id) || NOVA_COLORS[0];
}

export function getMeteorPalette(id: MeteorColorKey): MeteorColorOption {
  return METEOR_COLORS.find((c) => c.id === id) || METEOR_COLORS[0];
}

export interface MascotInfo {
  id: MascotId;
  name: string;
  title: string;
  gender: MascotGender;
  track: AgeTrack;
  badge: string;
  desc: string;
}

export const MASCOT_ROSTER: MascotInfo[] = [
  {
    id: 'dwight',
    name: 'Dwight',
    title: 'Dwight the Meteorite',
    gender: 'boy',
    track: '3-8',
    badge: '3–8',
    desc: 'Friendly rock buddy with 4 meteorite types',
  },
  {
    id: 'nova',
    name: 'Nova',
    title: 'Nova the Supernova',
    gender: 'girl',
    track: '3-8',
    badge: '3–8',
    desc: 'Glowing star buddy with 6 nebula colors',
  },
  {
    id: 'vega',
    name: 'Vega',
    title: 'Vega the Pulsar',
    gender: 'boy',
    track: '9-16',
    badge: '9–16',
    desc: 'Focused beacon star with twin pulsar beams',
  },
  {
    id: 'lyra',
    name: 'Lyra',
    title: 'Lyra the Comet',
    gender: 'girl',
    track: '9-16',
    badge: '9–16',
    desc: 'Sleek ice comet with aurora ion tails',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    title: 'Atlas the Star-Bot',
    gender: 'nonbinary',
    track: '9-16',
    badge: '9–16',
    desc: 'Smooth visor-bot drone built for focus',
  },
];

export interface CrewAccentOption {
  id: CrewAccentKey;
  label: string;
  core: string;
  mid: string;
  dark: string;
  glow: string;
  swatch: string;
}

export const CREW_ACCENTS: CrewAccentOption[] = [
  {
    id: 'cyan',
    label: 'Ice Cyan',
    core: '#ecffff',
    mid: '#4ce8f0',
    dark: '#14476e',
    glow: '#88f5ff',
    swatch: 'linear-gradient(135deg, #ecffff 0%, #3de0eb 52%, #13446b 100%)',
  },
  {
    id: 'cobalt',
    label: 'Starlight Blue',
    core: '#eef4ff',
    mid: '#6e96ff',
    dark: '#1d2d70',
    glow: '#a8c2ff',
    swatch: 'linear-gradient(135deg, #eef4ff 0%, #638cff 52%, #1c2c6e 100%)',
  },
  {
    id: 'amber',
    label: 'Solar Amber',
    core: '#fff9ea',
    mid: '#ffc152',
    dark: '#6e3d16',
    glow: '#ffe099',
    swatch: 'linear-gradient(135deg, #fff9ea 0%, #ffba42 52%, #693914 100%)',
  },
  {
    id: 'violet',
    label: 'Pulse Violet',
    core: '#f7f0ff',
    mid: '#b080ff',
    dark: '#3b1e78',
    glow: '#d9c2ff',
    swatch: 'linear-gradient(135deg, #f7f0ff 0%, #a875ff 52%, #371b70 100%)',
  },
];

export function getMascotInfo(id: MascotId): MascotInfo {
  return MASCOT_ROSTER.find((m) => m.id === id) || MASCOT_ROSTER[0];
}

export function getCrewAccent(id: CrewAccentKey): CrewAccentOption {
  return CREW_ACCENTS.find((c) => c.id === id) || CREW_ACCENTS[0];
}

