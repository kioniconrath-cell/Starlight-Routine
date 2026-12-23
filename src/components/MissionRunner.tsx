import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Clock,
  HelpCircle,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CrewAccentKey,
  DwightMood,
  MascotId,
  MeteorColorKey,
  MeteorTypeKey,
  NovaColorKey,
  OutfitKey,
  Point2D,
} from '../types';
import { SfxKind } from '../utils/audio';
import { DwightCanvas } from './DwightCanvas';

interface MissionRunnerProps {
  missionTitle: string;
  missionIdx: number;
  totalSteps: number;
  currentStep: string;
  stepEmoji: string;
  missionBubble: string;
  isTeensTrack: boolean;
  mascotId: MascotId;
  mascotTitle: string;
  dwightPoints: Point2D[];
  outfit: OutfitKey;
  novaColor: NovaColorKey;
  meteorType: MeteorTypeKey;
  meteorColor: MeteorColorKey;
  crewAccent: CrewAccentKey;
  mood: DwightMood;
  talkingUntil: number;
  animateDwight: boolean;
  reduceMotion: boolean;
  onSpeakText: (text: string, mood?: DwightMood, ms?: number) => void;
  onStopSpeaking: () => void;
  onPlaySfx: (kind: SfxKind) => void;
  onBackToList: () => void;
  onPrevStep: () => void;
  onJumpToStep: (idx: number) => void;
  onCompleteStep: () => void;
  onOpenGuide: () => void;
  noHoldMode?: boolean;
  tapGuard?: boolean;
  readingFocus?: boolean;
  lowClutter?: boolean;
  autoReadSteps?: boolean;
  pictureFirst?: boolean;
  manualNext?: boolean;
  vestibularSafe?: boolean;
}

const READ_IN_MS = 1400; // Gentle calm beat to avoid accidental instant spam-taps
const HOLD_DURATION_MS = 1150; // Smooth hold-to-charge duration
const CELEBRATE_MS = 650; // Warm micro-celebration before advancing

const CHEERS_KIDS = [
  'Star powered! ✨',
  'Fuel boosted! 🚀',
  'Awesome job! 🌟',
  'Way to go! 💫',
];
const CHEERS_TEENS = [
  'Step logged! ✨',
  'Fuel topped up! 🚀',
  'Solid work! 🌟',
  'Momentum built! 💫',
];

const TIMER_CHOICES = [
  { label: 'Off', sec: 0 },
  { label: '1m', sec: 60 },
  { label: '2m', sec: 120 },
  { label: '5m', sec: 300 },
];

export function MissionRunner({
  missionTitle,
  missionIdx,
  totalSteps,
  currentStep,
  stepEmoji,
  missionBubble,
  isTeensTrack,
  mascotId,
  mascotTitle,
  dwightPoints,
  outfit,
  novaColor,
  meteorType,
  meteorColor,
  crewAccent,
  mood,
  talkingUntil,
  animateDwight,
  reduceMotion,
  onSpeakText,
  onStopSpeaking,
  onPlaySfx,
  onBackToList,
  onPrevStep,
  onJumpToStep,
  onCompleteStep,
  onOpenGuide,
  noHoldMode = false,
  tapGuard = false,
  readingFocus = false,
  lowClutter = false,
  autoReadSteps = false,
  pictureFirst = false,
  manualNext = false,
  vestibularSafe = false,
}: MissionRunnerProps) {
  const [readReady, setReadReady] = useState(false);
  const [starsLit, setStarsLit] = useState(0); // 0..3 tap-friendly alternative
  const [holdPct, setHoldPct] = useState(0); // 0..100 press-and-hold charge
  const [isHolding, setIsHolding] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [awaitingManualNext, setAwaitingManualNext] = useState(false);
  const [cheerMsg, setCheerMsg] = useState('');
  const [isReadingStep, setIsReadingStep] = useState(false);

  // Optional calm focus timer (OFF by default, never punishing)
  const [timerPresetSec, setTimerPresetSec] = useState(0);
  const [timerLeftSec, setTimerLeftSec] = useState(0);
  const [timerDoneNote, setTimerDoneNote] = useState(false);

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const holdMilestoneRef = useRef<number>(0);
  const completedLockRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);
  const autoReadKeyRef = useRef<string>('');
  const onSpeakRef = useRef(onSpeakText);
  onSpeakRef.current = onSpeakText;

  const isLastStep = missionIdx + 1 >= totalSteps;
  const calmMotion = reduceMotion || vestibularSafe;

  const passTapGuard = useCallback(() => {
    if (!tapGuard) return true;
    const now = Date.now();
    if (now - lastTapRef.current < 450) return false;
    lastTapRef.current = now;
    return true;
  }, [tapGuard]);

  const fuelPct = totalSteps ? Math.round(((missionIdx + (celebrating ? 1 : 0)) / totalSteps) * 100) : 0;

  const stopHold = useCallback(() => {
    setIsHolding(false);
    if (holdRafRef.current !== null) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    if (!completedLockRef.current) {
      setHoldPct(0);
      holdMilestoneRef.current = 0;
    }
  }, []);

  // Reset step state calmly whenever moving to a new step
  useEffect(() => {
    stopHold();
    completedLockRef.current = false;
    setStarsLit(0);
    setHoldPct(0);
    setCelebrating(false);
    setAwaitingManualNext(false);
    setCheerMsg('');
    setReadReady(false);
    setIsReadingStep(false);
    setTimerPresetSec(0);
    setTimerLeftSec(0);
    setTimerDoneNote(false);

    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    const readyTimer = window.setTimeout(() => {
      setReadReady(true);
    }, READ_IN_MS);

    let readTimer: number | undefined;
    const stepKey = `${missionTitle}:${missionIdx}:${currentStep}`;
    if (autoReadSteps && currentStep && autoReadKeyRef.current !== stepKey) {
      autoReadKeyRef.current = stepKey;
      readTimer = window.setTimeout(() => {
        onSpeakRef.current(currentStep, 'happy', 3200);
      }, 220);
    }

    return () => {
      window.clearTimeout(readyTimer);
      if (readTimer !== undefined) window.clearTimeout(readTimer);
    };
  }, [missionIdx, missionTitle, currentStep, stopHold, autoReadSteps]);

  useEffect(() => {
    return () => {
      stopHold();
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, [stopHold]);

  // Optional calm timer countdown (no buzzer, no fail state)
  useEffect(() => {
    if (timerPresetSec <= 0 || timerLeftSec <= 0 || celebrating) return;
    const t = window.setInterval(() => {
      setTimerLeftSec((prev) => {
        if (prev <= 1) {
          onPlaySfx('chime');
          setTimerDoneNote(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerPresetSec, timerLeftSec, celebrating, onPlaySfx]);

  const triggerStepComplete = useCallback(() => {
    if (completedLockRef.current) return;
    completedLockRef.current = true;
    stopHold();
    setStarsLit(3);
    setHoldPct(100);
    setCelebrating(true);
    const pool = isTeensTrack ? CHEERS_TEENS : CHEERS_KIDS;
    setCheerMsg(pool[missionIdx % pool.length]);
    onPlaySfx('celesta');

    if (manualNext) {
      setAwaitingManualNext(true);
      return;
    }

    const delay = calmMotion ? 320 : CELEBRATE_MS;
    advanceTimerRef.current = window.setTimeout(() => {
      onCompleteStep();
    }, delay);
  }, [isTeensTrack, missionIdx, onCompleteStep, onPlaySfx, calmMotion, manualNext, stopHold]);

  const handleStarTap = (starNumber: number) => {
    if (!readReady || completedLockRef.current || !passTapGuard()) return;
    const nextLit = Math.min(3, Math.max(starsLit + 1, starNumber === starsLit + 1 ? starNumber : starsLit + 1));
    setStarsLit(nextLit);
    setHoldPct(Math.round((nextLit / 3) * 100));
    if (nextLit < 3) {
      onPlaySfx(nextLit === 1 ? 'bubble' : 'twinkle');
    } else {
      triggerStepComplete();
    }
  };

  const handleSingleTapComplete = () => {
    if (!readReady || completedLockRef.current || !passTapGuard()) return;
    triggerStepComplete();
  };

  const startHold = () => {
    if (noHoldMode || !readReady || completedLockRef.current || !passTapGuard()) return;
    setIsHolding(true);
    holdStartRef.current = performance.now();
    holdMilestoneRef.current = 0;
    onPlaySfx('pop');

    const tick = (now: number) => {
      if (completedLockRef.current) return;
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setHoldPct(pct);

      const nextMilestone = pct >= 66 ? 2 : pct >= 33 ? 1 : 0;
      if (nextMilestone > holdMilestoneRef.current) {
        holdMilestoneRef.current = nextMilestone;
        setStarsLit(nextMilestone);
        onPlaySfx(nextMilestone === 1 ? 'bubble' : 'twinkle');
      }

      if (pct >= 100) {
        triggerStepComplete();
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(tick);
    };

    holdRafRef.current = window.requestAnimationFrame(tick);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const timerPct = timerPresetSec > 0 ? Math.round(((timerPresetSec - timerLeftSec) / timerPresetSec) * 100) : 0;

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-3.5 text-center pt-1">
      <button
        type="button"
        onClick={() => onSpeakText(missionBubble, 'happy', 2600)}
        className="dwight-bubble dwight-bubble-tail pop-in max-w-md w-full text-[16px] sm:text-[18px]"
        role="status"
      >
        {missionBubble}
      </button>

      <DwightCanvas
        points={dwightPoints}
        outfit={outfit}
        mascotId={mascotId}
        novaColor={novaColor}
        meteorType={meteorType}
        meteorColor={meteorColor}
        crewAccent={crewAccent}
        mood={celebrating ? 'proud' : isHolding || starsLit > 0 ? 'wow' : mood}
        talkingUntil={talkingUntil}
        animate={animateDwight}
        ariaLabel={mascotTitle}
        className="w-[116px] h-[116px] sm:w-[125px] sm:h-[125px]"
      />

      {/* Fuel Bar & Interactive Step Constellation */}
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between gap-2 text-[14px] sm:text-[15px] text-[#b9c0e6] px-1">
          <span className="truncate font-medium">{missionTitle}</span>
          <span className="tabular-nums shrink-0 text-[#6ff0b4] font-semibold">
            Step {missionIdx + 1} / {totalSteps}
          </span>
        </div>

        <div className="w-full h-3.5 bg-[#1a224e]/85 rounded-full overflow-hidden">
          <div
            className="fuel-bar-fill h-full bg-[#6ff0b4] transition-all duration-500"
            style={{ width: `${Math.max(4, fuelPct)}%` }}
          />
        </div>

        {totalSteps > 1 && (
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5"
            aria-label="Mission steps"
          >
            {Array.from({ length: totalSteps }).map((_, idx) => {
              const done = idx < missionIdx || (idx === missionIdx && celebrating);
              const active = idx === missionIdx && !celebrating;
              const canJump = idx < missionIdx && !celebrating;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && onJumpToStep(idx)}
                  aria-label={
                    done
                      ? `Go back to completed step ${idx + 1}`
                      : active
                        ? `Current step ${idx + 1}`
                        : `Upcoming step ${idx + 1}`
                  }
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                    done
                      ? 'bg-[#6ff0b4]/25 border border-[#6ff0b4] text-[#6ff0b4] cursor-pointer hover:brightness-110'
                      : active
                        ? 'bg-[#ffc060]/30 border-2 border-[#ffc060] text-[#ffd07d]'
                        : 'bg-white/6 border border-white/15 text-[#9aa5d4]/70 cursor-default'
                  }`}
                >
                  {done ? '★' : idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Step Card */}
      <div
        className={`glass-card w-full p-5 sm:p-6 flex flex-col items-center gap-3 pop-in border border-white/15 ${
          readingFocus ? 'reading-focus-target' : ''
        }`}
      >
        <div className="flex items-center justify-between w-full gap-2">
          <button
            type="button"
            onClick={() => {
              if (isReadingStep) {
                onStopSpeaking();
                setIsReadingStep(false);
              } else {
                setIsReadingStep(true);
                onSpeakText(currentStep, 'happy', 3000);
                window.setTimeout(() => setIsReadingStep(false), 3200);
              }
            }}
            className={`px-3 py-1.5 min-h-[34px] text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
              isReadingStep ? 'btn-glass-active' : 'btn-glass'
            }`}
          >
            {isReadingStep ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#ffd07d]" />}
            <span>{isReadingStep ? 'Stop' : 'Read Step'}</span>
          </button>

          {!lowClutter && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="clutter-hide btn-glass px-3 py-1.5 min-h-[34px] text-[12px] font-medium cursor-pointer inline-flex items-center gap-1 text-[#c3caeb] whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#ffd07d]" />
              <span>How to Play</span>
            </button>
          )}
        </div>

        <div
          className={`${
            pictureFirst ? 'text-[92px] sm:text-[108px] py-2' : 'text-[64px] sm:text-[72px] pt-1'
          } leading-none`}
          aria-hidden="true"
        >
          {stepEmoji}
        </div>
        <div className={`${pictureFirst ? 'text-[24px] sm:text-[28px]' : 'text-[22px] sm:text-[26px]'} font-semibold text-[#f5f3ff] leading-tight`}>
          {currentStep}
        </div>
        {!pictureFirst && !lowClutter && (
          <p className="clutter-hide text-[13px] text-[#bfc6e8] leading-snug max-w-sm">
            {celebrating
              ? cheerMsg
              : !readReady
                ? isTeensTrack
                  ? 'Take a moment to check your step—ready to power up in a sec.'
                  : 'Read or listen to your step first—then power up the stars!'
                : noHoldMode
                  ? 'Do this step, then tap once when ready.'
                  : isTeensTrack
                    ? 'Do this step, then hold the button—or tap all 3 stars—to log it.'
                    : 'Do this step in real life, then hold to charge—or tap all 3 stars!'}
          </p>
        )}
        {(pictureFirst || lowClutter) && celebrating && (
          <p className="text-[16px] text-[#6ff0b4] font-semibold">{cheerMsg}</p>
        )}

        {/* Optional Calm Focus Timer (off by default, zero stress, hidden in low-clutter mode) */}
        {!lowClutter && (
          <div className="clutter-hide w-full pt-1 flex flex-col items-center gap-1.5">
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[12px]">
            <span className="inline-flex items-center gap-1 text-[#9aa5d4] mr-0.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Calm timer:</span>
            </span>
            {TIMER_CHOICES.map((ch) => {
              const active = timerPresetSec === ch.sec;
              return (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => {
                    setTimerPresetSec(ch.sec);
                    setTimerLeftSec(ch.sec);
                    setTimerDoneNote(false);
                    if (ch.sec > 0) onPlaySfx('pop');
                  }}
                  className={`px-2.5 py-1 min-h-[28px] rounded-full font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#6ff0b4]/22 border border-[#6ff0b4]/60 text-[#98f7ca]'
                      : 'bg-white/6 border border-white/10 text-[#bfc6e8] hover:bg-white/12'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
          {timerPresetSec > 0 && (
            <div className="w-full max-w-[260px] space-y-1">
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#ffd07d] transition-all duration-1000"
                  style={{ width: `${timerPct}%` }}
                />
              </div>
              <div className="text-[12px] text-[#ffd07d] tabular-nums">
                {timerDoneNote
                  ? 'Time check — keep going at your own pace!'
                  : `${formatTimer(timerLeftSec)} left`}
              </div>
            </div>
          )}
          </div>
        )}
      </div>

      {/* Playful, Spam-Proof, Zero-Stress Completion Controls */}
      <div className="w-full max-w-md flex flex-col items-center gap-3 pt-0.5">
        {/* Tap-Friendly 3 Star Bubbles (hidden in simplified Single-Tap/No-Hold mode) */}
        {!noHoldMode && !awaitingManualNext && (
          <div
            className="flex items-center justify-center gap-3"
            role="group"
            aria-label="Tap 3 stars to complete this step"
          >
            {[1, 2, 3].map((num) => {
              const lit = starsLit >= num || celebrating;
              return (
                <button
                  key={num}
                  type="button"
                  disabled={!readReady || celebrating}
                  onClick={() => handleStarTap(num)}
                  aria-label={`Light up star ${num} of 3`}
                  aria-pressed={lit}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all select-none ${
                    !readReady
                      ? 'bg-white/5 border border-white/10 text-white/25 cursor-default'
                      : lit
                        ? 'bg-[#ffc060]/30 border-2 border-[#ffc060] text-[#ffd07d] scale-105 shadow-[0_0_16px_rgba(255,192,96,0.35)] cursor-pointer'
                        : 'bg-[#141d46]/75 border border-white/25 text-[#c3caeb] hover:border-[#ffc060]/70 hover:text-[#ffd07d] cursor-pointer active:scale-95'
                  }`}
                >
                  <Star className={`w-6 h-6 ${lit ? 'fill-[#ffc060]' : ''}`} />
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Action: Manual Next, Single-Tap Complete, or Hold-to-Charge */}
        {awaitingManualNext ? (
          <button
            type="button"
            onClick={() => {
              if (!passTapGuard()) return;
              setAwaitingManualNext(false);
              onCompleteStep();
            }}
            className="btn-mint min-h-[60px] w-full max-w-[320px] text-[19px] sm:text-[20px] px-7 py-3.5 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>{isLastStep ? 'Finish Mission!' : 'Next Step →'}</span>
          </button>
        ) : noHoldMode ? (
          <button
            type="button"
            disabled={!readReady || celebrating}
            onClick={handleSingleTapComplete}
            className={`relative overflow-hidden min-h-[60px] w-full max-w-[320px] rounded-full font-semibold text-[18px] sm:text-[19px] px-6 py-3.5 select-none transition-all border ${
              celebrating
                ? 'bg-[#6ff0b4] text-[#062118] border-[#98f7ca] shadow-[0_8px_24px_rgba(111,240,180,0.35)]'
                : !readReady
                  ? 'bg-[#1a224e]/75 text-[#b9c0e6] border-white/15 cursor-default'
                  : 'btn-primary cursor-pointer'
            }`}
          >
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 shrink-0" />
              <span>
                {celebrating
                  ? cheerMsg
                  : !readReady
                    ? 'Getting step ready…'
                    : isTeensTrack
                      ? 'Complete Step'
                      : 'Done! Tap Once'}
              </span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!readReady || celebrating}
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                handleStarTap(starsLit + 1);
              }
            }}
            className={`relative overflow-hidden min-h-[58px] w-full max-w-[320px] rounded-full font-semibold text-[18px] sm:text-[19px] px-6 py-3.5 select-none transition-all border ${
              celebrating
                ? 'bg-[#6ff0b4] text-[#062118] border-[#98f7ca] shadow-[0_8px_24px_rgba(111,240,180,0.35)]'
                : !readReady
                  ? 'bg-[#1a224e]/75 text-[#b9c0e6] border-white/15 cursor-default'
                  : 'bg-[#212b5c]/85 text-[#f5f3ff] border-[#ffc060]/70 shadow-[0_8px_22px_rgba(255,180,70,0.18)] cursor-pointer active:scale-[0.985]'
            }`}
          >
            {/* Live charging meter fill */}
            {!celebrating && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 transition-[width] duration-75"
                style={{
                  width: `${holdPct}%`,
                  background: 'linear-gradient(90deg, rgba(255,192,96,0.45), rgba(111,240,180,0.65))',
                }}
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 shrink-0" />
              <span>
                {celebrating
                  ? cheerMsg
                  : !readReady
                    ? 'Getting step ready…'
                    : isHolding
                      ? 'Keep holding to launch…'
                      : starsLit > 0
                        ? `${starsLit}/3 stars — tap or hold!`
                        : isTeensTrack
                          ? 'Hold to Log Step'
                          : 'Hold to Charge Star!'}
              </span>
            </span>
          </button>
        )}

        {/* Gentle navigation controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {missionIdx > 0 && !celebrating && (
            <button
              type="button"
              onClick={onPrevStep}
              className="btn-glass min-h-[44px] px-4 py-2 text-[15px] font-medium cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToList}
            className="btn-glass min-h-[44px] px-5 py-2 text-[15px] font-medium cursor-pointer whitespace-nowrap"
          >
            All Missions
          </button>
        </div>
      </div>
    </div>
  );
}
