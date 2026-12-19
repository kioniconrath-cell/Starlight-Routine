import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Rocket,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AgeTrack, GrowthWorld, OutfitKey } from '../types';
import { GROWTH_WORLDS, OUTFIT_CATALOG } from '../data/missions';
import { localizeEnglish } from '../data/i18n';
import { spaceAudio } from '../utils/audio';
import { PlanetCanvas } from './PlanetCanvas';

interface JourneyScreenProps {
  mascotName: string;
  langCode: string;
  stage: number;
  missionsCompleted: number;
  outfit: OutfitKey;
  unlockedOutfits: Set<OutfitKey>;
  isTeensTrack: boolean;
  initialOpenWorldIndex?: number | null;
  onClearInitialOpen?: () => void;
  onChangeTrack: (track: AgeTrack) => void;
  onEquipOutfit: (outfit: OutfitKey) => void;
  onGoToMissions: () => void;
  onSpeakFacts: (text: string) => void;
  onStopSpeaking: () => void;
}

export function JourneyScreen({
  mascotName,
  langCode,
  stage,
  missionsCompleted,
  outfit,
  unlockedOutfits,
  isTeensTrack,
  initialOpenWorldIndex = null,
  onClearInitialOpen,
  onChangeTrack,
  onEquipOutfit,
  onGoToMissions,
  onSpeakFacts,
  onStopSpeaking,
}: JourneyScreenProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(initialOpenWorldIndex);
  const [isReading, setIsReading] = useState(false);

  // Sync Read Aloud button state with actual speech playback
  useEffect(() => {
    spaceAudio.setSpeakingListener((speaking) => {
      setIsReading(speaking);
    });
    return () => {
      spaceAudio.setSpeakingListener(null);
      onStopSpeaking();
    };
  }, [onStopSpeaking]);

  // Stop speech automatically whenever the open world changes or closes
  useEffect(() => {
    onStopSpeaking();
    setIsReading(false);
  }, [selectedIdx, onStopSpeaking]);

  useEffect(() => {
    if (initialOpenWorldIndex !== null && initialOpenWorldIndex >= 0 && initialOpenWorldIndex < GROWTH_WORLDS.length) {
      setSelectedIdx(initialOpenWorldIndex);
      onClearInitialOpen?.();
    }
  }, [initialOpenWorldIndex, onClearInitialOpen]);

  useEffect(() => {
    if (selectedIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onStopSpeaking();
        setSelectedIdx(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedIdx, onStopSpeaking]);

  const loc = (s: string) => localizeEnglish(s, langCode);

  const unlockedCount = Math.min(GROWTH_WORLDS.length, stage + 1);
  const nextWorld = GROWTH_WORLDS[Math.min(GROWTH_WORLDS.length - 1, stage + 1)];
  const isMaxWorld = stage >= GROWTH_WORLDS.length - 1;
  const needForNext = Math.max(0, nextWorld.missionsNeeded - missionsCompleted);
  const curNeeded = GROWTH_WORLDS[stage]?.missionsNeeded ?? 0;
  const progressPct = isMaxWorld
    ? 100
    : Math.max(
        4,
        Math.min(
          100,
          Math.round(
            ((missionsCompleted - curNeeded) / Math.max(1, nextWorld.missionsNeeded - curNeeded)) * 100
          )
        )
      );

  const selectedWorld: GrowthWorld | null = selectedIdx !== null ? GROWTH_WORLDS[selectedIdx] || null : null;
  const selectedUnlocked = selectedIdx !== null ? selectedIdx <= stage : false;
  const selectedNeedMore = selectedWorld ? Math.max(0, selectedWorld.missionsNeeded - missionsCompleted) : 0;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-6">
      <div className="text-center space-y-3 w-full">
        <h1 className="text-3xl font-semibold text-[#f5f3ff]">{mascotName}’s 16 Growth Worlds</h1>
        <p className="text-[16px] text-[#c3caeb] max-w-xl mx-auto">
          Tap any unlocked world to explore real NASA-verified planet facts and collect gear for {mascotName}!
        </p>

        {/* Progress Summary Banner */}
        <div className="glass-card max-w-2xl mx-auto p-4 space-y-2.5 text-start">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
            <span className="font-semibold text-[#f5f3ff] tabular-nums">
              {unlockedCount} / {GROWTH_WORLDS.length} Worlds Unlocked
            </span>
            <span className="text-[#6ff0b4] font-medium tabular-nums">
              {missionsCompleted} mission{missionsCompleted === 1 ? '' : 's'} done · {unlockedOutfits.size} /{' '}
              {OUTFIT_CATALOG.length} gear unlocked
            </span>
          </div>
          <div className="w-full h-3 bg-[#070b1c]/80 rounded-full overflow-hidden">
            <div
              className="fuel-bar-fill h-full bg-[#6ff0b4] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#c3caeb]">
            <span>
              {isMaxWorld
                ? 'All 16 worlds unlocked! Tap any planet below to read all its facts.'
                : `Next unlock: ${nextWorld.n} (${needForNext} more mission${needForNext === 1 ? '' : 's'})`}
            </span>
            <button
              type="button"
              onClick={onGoToMissions}
              className="text-[#ffd07d] hover:underline font-medium cursor-pointer inline-flex items-center gap-1"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Go to Missions</span>
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Choose planet theme age track"
          className="segmented-track inline-flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => onChangeTrack('3-8')}
            className={`min-h-[38px] px-5 py-1 rounded-full text-[14px] font-semibold cursor-pointer whitespace-nowrap ${
              !isTeensTrack ? 'btn-primary' : 'text-[#c3caeb] hover:text-[#f5f3ff]'
            }`}
          >
            Ages 3–8 Themes
          </button>
          <button
            type="button"
            onClick={() => onChangeTrack('9-16')}
            className={`min-h-[38px] px-5 py-1 rounded-full text-[14px] font-semibold cursor-pointer whitespace-nowrap ${
              isTeensTrack ? 'btn-mint' : 'text-[#c3caeb] hover:text-[#f5f3ff]'
            }`}
          >
            Ages 9–16 Themes
          </button>
        </div>
      </div>

      {/* 16 Interactive World Cards */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {GROWTH_WORLDS.map((w, i) => {
          const isHere = i === stage;
          const isUnlocked = i <= stage;
          const needMore = Math.max(0, w.missionsNeeded - missionsCompleted);
          return (
            <button
              key={w.k}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`group flex flex-col gap-3 p-4 text-start transition-all cursor-pointer ${
                isHere
                  ? 'choice-card-amber hover:brightness-105'
                  : isUnlocked
                    ? 'choice-card-mint hover:brightness-105'
                    : 'choice-card opacity-75 hover:opacity-95'
              }`}
            >
              <div className="flex items-center gap-3 w-full">
                <div className={`relative shrink-0 ${!isUnlocked ? 'grayscale opacity-70' : ''}`}>
                  <PlanetCanvas
                    planet={w.k}
                    width={120}
                    height={120}
                    cx={60}
                    cy={60}
                    radius={w.k === 'saturn' || w.k === 'uranus' ? 28 : 42}
                    className="w-[62px] h-[62px]"
                  />
                  {!isUnlocked && (
                    <span
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#121836] border border-white/25 flex items-center justify-center text-[#ffd07d]"
                      aria-hidden="true"
                    >
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold text-[#ffc060]">
                    {isHere ? 'You are here' : isUnlocked ? 'Unlocked' : `Unlock at ${w.missionsNeeded}`}
                    {' · '}
                    {w.ageHint}
                  </div>
                  <div className="text-[18px] font-semibold text-[#f4f1ff] leading-tight truncate">{w.n}</div>
                  <div className="text-[12px] text-[#6ff0b4] truncate">
                    {loc(isTeensTrack ? w.themeTeens : w.theme)}
                  </div>
                </div>
              </div>

              {isUnlocked ? (
                <>
                  <p className="text-[13px] text-[#d5dcf7] leading-snug">
                    {loc(isTeensTrack ? w.summaryTeens : w.summary)}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[12px]">
                    <span className="text-[#ffd07d] font-semibold inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Tap for {1 + (w.moreFacts?.length || 0)} facts</span>
                    </span>
                    {w.outfitLabel && (
                      <span className="text-[#c3caeb] shrink-0" title={`Includes gear: ${w.outfitLabel}`}>
                        {w.outfitEmoji}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="mt-auto flex flex-col gap-1.5 pt-2 border-t border-white/10 text-[12px] text-[#b9c0e6]">
                  <span className="flex items-center gap-1.5 text-[#ffd07d]/90 font-medium">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Finish {needMore} more mission{needMore === 1 ? '' : 's'} to unlock
                    </span>
                  </span>
                  {w.outfitLabel && (
                    <span className="text-[#9aa5d4]">
                      Includes gear: {w.outfitEmoji} {w.outfitLabel}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Gear & Outfits Closet */}
      <div className="w-full flex flex-col items-center gap-3 pt-2">
        <div className="text-center space-y-1">
          <p className="text-[20px] font-semibold text-[#f4f1ff]">Gear & Outfits for {mascotName}</p>
          <p className="text-[13px] text-[#b9c0e6]">
            Each world unlocks new cosmic gear you can wear on your buddy right away!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 w-full">
          {OUTFIT_CATALOG.map((item) => {
            const unlocked = unlockedOutfits.has(item.key);
            const selected = outfit === item.key;
            const unlockWorldIdx = GROWTH_WORLDS.findIndex((w) => w.o === item.key);
            const unlockWorld = unlockWorldIdx >= 0 ? GROWTH_WORLDS[unlockWorldIdx] : null;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    onEquipOutfit(item.key);
                  } else if (unlockWorldIdx >= 0) {
                    setSelectedIdx(unlockWorldIdx);
                  }
                }}
                className={`w-[136px] min-h-[112px] p-3 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  selected
                    ? 'choice-card-amber text-[#f5f3ff]'
                    : unlocked
                      ? 'choice-card text-[#f5f3ff] hover:brightness-110'
                      : 'rounded-[24px] bg-[#141c44]/45 border border-white/10 text-[#b9c0e6]/70 hover:opacity-95'
                }`}
              >
                <span className={`text-[30px] leading-none ${!unlocked ? 'grayscale opacity-65' : ''}`} aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="text-[13px] font-medium leading-tight text-center">{item.label}</span>
                {selected ? (
                  <span className="text-[11px] font-semibold text-[#ffd07d]">Wearing</span>
                ) : unlocked ? (
                  <span className="text-[11px] text-[#6ff0b4]">Tap to wear</span>
                ) : unlockWorld ? (
                  <span className="text-[11px] flex items-center gap-1 text-[#b9c0e6]/80">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span className="truncate">{unlockWorld.n}</span>
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive World Discovery Modal (portaled above header & sticky mobile nav) */}
      {selectedWorld &&
        selectedIdx !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-[#050817]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]"
            role="dialog"
            aria-modal="true"
            aria-label={selectedWorld.n}
            onClick={() => setSelectedIdx(null)}
          >
            <div
              className="glass-card w-full max-w-lg max-vh-modal flex flex-col overflow-hidden border border-white/20 text-start relative pop-in"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Pinned top header so the planet title and X button never scroll off or get cut off */}
              <div className="shrink-0 flex items-center gap-3.5 p-4 sm:p-5 pb-3.5 border-b border-white/10 bg-[#10183a]/72">
                <div className={`shrink-0 ${!selectedUnlocked ? 'grayscale opacity-70' : ''}`}>
                  <PlanetCanvas
                    planet={selectedWorld.k}
                    width={150}
                    height={150}
                    cx={75}
                    cy={75}
                    radius={selectedWorld.k === 'saturn' || selectedWorld.k === 'uranus' ? 36 : 54}
                    className="w-[64px] h-[64px] sm:w-[76px] sm:h-[76px]"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[11px] sm:text-[12px] font-semibold text-[#ffd07d] truncate">
                    {selectedWorld.typeLabel || 'Space World'} · {selectedWorld.ageHint}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-[#f5f3ff] leading-tight truncate">
                    {selectedWorld.n}
                  </h2>
                  <div className="text-[12px] sm:text-[13px] text-[#6ff0b4] truncate">
                    {loc(isTeensTrack ? selectedWorld.themeTeens : selectedWorld.theme)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIdx(null)}
                  aria-label="Close world details"
                  className="btn-glass w-10 h-10 !p-0 shrink-0 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable card body */}
              <div className="flex-1 min-h-0 overflow-y-auto modal-scroll p-4 sm:p-5 space-y-4">
                {selectedUnlocked ? (
                  <>
                    <p className="text-[15px] text-[#dce2f9] leading-relaxed">
                      {loc(isTeensTrack ? selectedWorld.summaryTeens : selectedWorld.summary)}
                    </p>

                {selectedWorld.specs && selectedWorld.specs.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {selectedWorld.specs.map((sp) => (
                      <div
                        key={sp.label}
                        className="rounded-xl bg-white/6 border border-white/10 px-3 py-2"
                      >
                        <div className="text-[11px] text-[#9aa5d4] uppercase tracking-wide">{sp.label}</div>
                        <div className="text-[14px] font-semibold text-[#f5f3ff] leading-snug">
                          {loc(sp.value)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#ffd07d] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Real Space Facts</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        if (isReading) {
                          onStopSpeaking();
                          setIsReading(false);
                        } else {
                          const allFacts = [selectedWorld.fact, ...(selectedWorld.moreFacts || [])]
                            .map((f) => loc(f))
                            .join(' ');
                          onSpeakFacts(`${selectedWorld.n}. ${allFacts}`);
                        }
                      }}
                      aria-pressed={isReading}
                      className={`px-3 py-1.5 min-h-[36px] text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                        isReading ? 'btn-glass-active text-[#ffd07d]' : 'btn-glass'
                      }`}
                    >
                      {isReading ? (
                        <>
                          <VolumeX className="w-4 h-4 text-[#ffd07d]" />
                          <span>Stop Reading</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4 text-[#ffd07d]" />
                          <span>Read Aloud</span>
                        </>
                      )}
                    </button>
                  </div>
                  <ul className="space-y-2 text-[14px] text-[#e5e9fc] leading-snug">
                    {[selectedWorld.fact, ...(selectedWorld.moreFacts || [])].map((fact, fi) => (
                      <li
                        key={fi}
                        className="flex items-start gap-2 rounded-xl bg-[#0b1230]/65 border border-white/8 p-3"
                      >
                        <span className="text-[#ffd07d] shrink-0 mt-0.5">★</span>
                        <span>{loc(fact)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedWorld.o && selectedWorld.outfitLabel && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#6ff0b4]/12 border border-[#6ff0b4]/35 p-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl leading-none">{selectedWorld.outfitEmoji}</span>
                      <div>
                        <div className="text-[12px] text-[#6ff0b4] font-semibold">Unlocked Gear</div>
                        <div className="text-[15px] font-semibold text-[#f5f3ff]">{selectedWorld.outfitLabel}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEquipOutfit(selectedWorld.o!)}
                      className={`${outfit === selectedWorld.o ? 'btn-mint' : 'btn-primary'} px-4 py-2 min-h-[40px] text-[13px] font-semibold cursor-pointer whitespace-nowrap`}
                    >
                      {outfit === selectedWorld.o ? 'Wearing!' : 'Wear It'}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    disabled={selectedIdx <= 0}
                    onClick={() => setSelectedIdx(Math.max(0, selectedIdx - 1))}
                    className="btn-glass px-3.5 py-2 min-h-[42px] text-[14px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={selectedIdx >= stage}
                    onClick={() => setSelectedIdx(Math.min(stage, selectedIdx + 1))}
                    className="btn-glass px-3.5 py-2 min-h-[42px] text-[14px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1"
                  >
                    <span>Next Unlocked</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4 py-2">
                <div className="rounded-2xl bg-[#141c44]/75 border border-[#ffd07d]/30 p-4 space-y-2 text-center">
                  <Lock className="w-8 h-8 text-[#ffd07d] mx-auto" />
                  <div className="text-[17px] font-semibold text-[#f5f3ff]">
                    Complete {selectedNeedMore} more mission{selectedNeedMore === 1 ? '' : 's'} to unlock {selectedWorld.n}!
                  </div>
                  <p className="text-[14px] text-[#c3caeb]">
                    Once unlocked, you can read all real NASA-verified facts about {selectedWorld.n}
                    {selectedWorld.outfitLabel ? ` and wear the ${selectedWorld.outfitEmoji} ${selectedWorld.outfitLabel}` : ''}.
                  </p>
                </div>
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIdx(null);
                      onGoToMissions();
                    }}
                    className="btn-primary px-6 py-3 min-h-[48px] text-[16px] font-semibold cursor-pointer inline-flex items-center gap-2"
                  >
                    <Rocket className="w-5 h-5" />
                    <span>Go to Missions</span>
                  </button>
                </div>
              </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
