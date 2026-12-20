import { useState } from 'react';
import { Check, Compass, Play, Sparkles, Star } from 'lucide-react';
import { AgeGroup, AgeTrack, MissionCategory, MissionPack } from '../types';
import {
  AGE_TRACKS,
  GROWTH_WORLDS,
  MISSION_CATEGORIES,
  MISSION_LIBRARY,
  getAgesForTrack,
} from '../data/missions';
import { PlanetCanvas } from './PlanetCanvas';
import { localizeEnglish } from '../data/i18n';

interface MissionLibraryProps {
  ageTrack: AgeTrack;
  onChangeTrack: (track: AgeTrack) => void;
  selectedAge: AgeGroup;
  onChangeAge: (age: AgeGroup) => void;
  customMissions: MissionPack[];
  completedIds: string[];
  missionsCompleted: number;
  starsEarned: number;
  stage: number;
  mascotName: string;
  langCode: string;
  onLaunchMission: (mission: MissionPack) => void;
  onOpenJourney?: () => void;
}

export function MissionLibrary({
  ageTrack,
  onChangeTrack,
  selectedAge,
  onChangeAge,
  customMissions,
  completedIds,
  missionsCompleted,
  starsEarned,
  stage,
  mascotName,
  langCode,
  onLaunchMission,
  onOpenJourney,
}: MissionLibraryProps) {
  const loc = (s: string) => localizeEnglish(s, langCode);
  const [catFilter, setCatFilter] = useState<'all' | MissionCategory>('all');
  const isTeens = ageTrack === '9-16';
  const trackAges = getAgesForTrack(ageTrack);

  // Merge family custom missions right alongside built-in starter missions
  const allMissions = [...customMissions, ...MISSION_LIBRARY];

  // Guard against mismatch if track just switched
  const effectiveAge = trackAges.some((g) => g.id === selectedAge)
    ? selectedAge
    : trackAges[0].id;

  const ageMissions = allMissions.filter(
    (m) => m.track === ageTrack && m.ageGroup === effectiveAge
  );
  const filtered = ageMissions.filter(
    (m) => catFilter === 'all' || m.category === catFilter
  );

  const curWorld = GROWTH_WORLDS[stage] || GROWTH_WORLDS[0];
  const nextWorld = GROWTH_WORLDS[Math.min(GROWTH_WORLDS.length - 1, stage + 1)];
  const isMaxWorld = stage >= GROWTH_WORLDS.length - 1;
  const needMore = Math.max(0, nextWorld.missionsNeeded - missionsCompleted);
  const pct = isMaxWorld
    ? 100
    : Math.min(
        100,
        Math.round(
          ((missionsCompleted - curWorld.missionsNeeded) /
            Math.max(1, nextWorld.missionsNeeded - curWorld.missionsNeeded)) *
            100
        )
      );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5">
      <div className="glass-card px-4 py-3 text-center text-[13px] sm:text-[14px] text-[#dce2f9] leading-snug">
        <strong className="text-[#ffd07d]">How it works:</strong> Pick your age group → tap{' '}
        <strong>Start</strong> on a mission → do each step, then hold to charge or tap 3 stars to unlock new planets &amp; gear!
      </div>

      {/* Dual-Portion App Switcher: Ages 3–8 vs Ages 9–16 */}
      <div
        role="group"
        aria-label="Choose app age portion"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {AGE_TRACKS.map((trk) => {
          const active = ageTrack === trk.id;
          const trkCount = allMissions.filter((m) => m.track === trk.id).length;
          return (
            <button
              key={trk.id}
              type="button"
              onClick={() => {
                onChangeTrack(trk.id);
                setCatFilter('all');
              }}
              aria-pressed={active}
              className={`flex items-start justify-between gap-3 p-4 text-start cursor-pointer transition-all ${
                active
                  ? trk.id === '9-16'
                    ? 'choice-card-mint text-[#f5f3ff]'
                    : 'choice-card-amber text-[#f5f3ff]'
                  : 'choice-card text-[#c3caeb]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {trk.id === '3-8' ? (
                    <Sparkles className={`w-5 h-5 ${active ? 'text-[#ffd07d]' : 'text-[#c3caeb]'}`} />
                  ) : (
                    <Compass className={`w-5 h-5 ${active ? 'text-[#6ff0b4]' : 'text-[#c3caeb]'}`} />
                  )}
                  <span className="text-[19px] font-semibold text-[#f5f3ff]">{trk.range}</span>
                  <span className="text-[13px] font-medium text-[#c3caeb]">· {trk.label}</span>
                </div>
                <p className="text-[13px] text-[#dce2f9] leading-snug">{trk.desc}</p>
              </div>
              <span className="text-[12px] font-medium text-[#c3caeb] shrink-0 tabular-nums">
                {trkCount} missions
              </span>
            </button>
          );
        })}
      </div>

      {/* Header & Growth Progress Card */}
      <div className="glass-card p-5 flex flex-col md:flex-row items-center gap-5">
        <PlanetCanvas
          planet={nextWorld.k}
          width={140}
          height={140}
          cx={70}
          cy={70}
          radius={nextWorld.k === 'saturn' || nextWorld.k === 'uranus' ? 36 : 52}
          className="w-[88px] h-[88px] shrink-0"
        />
        <div className="flex-1 w-full text-center md:text-start space-y-2">
          <div className="flex flex-wrap items-center justify-center md:justify-between gap-2">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#f4f1ff]">
              {isTeens ? `${mascotName}’s Crew Missions (9–16)` : `${mascotName}’s Mission Deck (3–8)`}
            </h1>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#ffc060]/18 border border-[#ffc060]/50 text-[#ffc060] font-semibold text-[15px] tabular-nums">
              <Star className="w-4 h-4 fill-[#ffc060]" />
              <span>{starsEarned} stars · {missionsCompleted} done</span>
            </div>
          </div>
          <p className="text-[15px] text-[#b9c0e6]">
            {isMaxWorld
              ? `You reached ${curWorld.n}! All 16 growth worlds are unlocked.`
              : `Next growth world: ${nextWorld.n} (${loc(isTeens ? nextWorld.themeTeens : nextWorld.theme)}) — ${needMore} more mission${needMore === 1 ? '' : 's'} to unlock!`}
          </p>
          <div className="w-full h-3.5 bg-[#070b1c]/80 rounded-full overflow-hidden">
            <div
              className="fuel-bar-fill h-full bg-[#6ff0b4] transition-all duration-500"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
          {onOpenJourney && (
            <div className="pt-0.5 flex flex-wrap items-center justify-center md:justify-between gap-2 text-[13px] text-[#c3caeb]">
              <span className="tabular-nums">
                {stage + 1} / {GROWTH_WORLDS.length} worlds unlocked
              </span>
              <button
                type="button"
                onClick={onOpenJourney}
                className="text-[#ffd07d] hover:underline font-semibold cursor-pointer"
              >
                Open Journey Map →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub-Tier Selector (3 tiers inside active track) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {trackAges.map((ag) => {
          const active = effectiveAge === ag.id;
          return (
            <button
              key={ag.id}
              type="button"
              onClick={() => onChangeAge(ag.id)}
              className={`flex flex-col items-start text-start p-4 cursor-pointer transition-all ${
                active
                  ? isTeens
                    ? 'choice-card-mint text-[#f5f3ff]'
                    : 'choice-card-amber text-[#f5f3ff]'
                  : 'choice-card text-[#c3caeb]'
              }`}
            >
              <div className="flex items-center justify-between w-full gap-2">
                <span className="text-[17px] font-semibold text-[#f5f3ff]">{ag.label}</span>
                <span className={`text-[12px] font-medium ${active ? (isTeens ? 'text-[#8ff8cb]' : 'text-[#ffd07d]') : 'text-[#c3caeb]'}`}>
                  {ag.badge}
                </span>
              </div>
              <span className="text-[13px] text-[#c3caeb] mt-1 leading-snug">{ag.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`min-h-[42px] px-4 py-1.5 text-[14px] font-semibold cursor-pointer whitespace-nowrap ${
            catFilter === 'all' ? 'btn-glass-active' : 'btn-glass text-[#c3caeb]'
          }`}
        >
          All Categories ({ageMissions.length})
        </button>
        {MISSION_CATEGORIES.map((cat) => {
          const active = catFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCatFilter(cat.id)}
              className={`min-h-[42px] px-4 py-1.5 text-[14px] font-medium cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                active ? 'btn-glass-amber font-semibold' : 'btn-glass text-[#c3caeb]'
              }`}
            >
              <span aria-hidden="true">{cat.emoji}</span>
              <span>{isTeens ? cat.label916 : cat.label38}</span>
            </button>
          );
        })}
      </div>

      {/* Mission Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => {
          const done = completedIds.includes(m.id);
          const cat = MISSION_CATEGORIES.find((c) => c.id === m.category);
          return (
            <div
              key={m.id}
              className={`flex flex-col gap-3 p-5 transition-all ${
                done ? 'choice-card-mint' : 'choice-card'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-3xl leading-none shrink-0" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[19px] font-semibold text-[#f5f3ff] leading-tight">{loc(m.title)}</h2>
                    <div className="text-[13px] text-[#c3caeb]">
                      {m.isCustom ? `Family · ${loc(m.growthFocus)}` : loc(m.growthFocus)}
                    </div>
                  </div>
                </div>
                {done && (
                  <span
                    className="inline-flex items-center gap-1 text-[#6ff0b4] text-[12px] font-semibold shrink-0"
                    aria-label="Completed"
                  >
                    <Check className="w-4 h-4" />
                    Done
                  </span>
                )}
              </div>

              <ul className="space-y-1 text-[14px] text-[#dce2f9] flex-1">
                {m.steps.map((st, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#ffd07d] font-semibold tabular-nums">{idx + 1}.</span>
                    <span>{loc(st)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                <span className="text-[13px] text-[#c3caeb] tabular-nums">
                  {cat ? (isTeens ? cat.label916 : cat.label38) : ''} · +{m.xp} stars
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchMission(m)}
                  className="btn-primary inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 text-[14px] cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{done ? 'Replay' : 'Start'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
