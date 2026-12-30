import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  HelpCircle,
  Home,
  ListChecks,
  Pencil,
  Rocket,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AccessibilitySettings,
  AgeGroup,
  AgeTrack,
  AudioSettings,
  ConstellationId,
  CrewAccentKey,
  DwightMood,
  MascotId,
  MeteorColorKey,
  MeteorTypeKey,
  MissionPack,
  NovaColorKey,
  OutfitKey,
  ParentalLockSettings,
  Point2D,
  ScreenId,
  SensorySettings,
} from './types';
import {
  CONT,
  I18N,
  NAV_STARS,
  detectDefaultLang,
  fmt,
  getLangPack,
  lc,
  localizeEnglish,
  personalizeText,
  stepPic,
  tr,
} from './data/i18n';
import { AGE_TRACKS, GROWTH_WORLDS, OUTFIT_CATALOG, getTrackForAge, stageForMissionCount } from './data/missions';
import { clearSavedState, defaultState, getMascotName, getMascotTitle, loadState, saveState } from './utils/storage';
import { randomBlob } from './utils/dwightMath';
import { SfxKind, spaceAudio } from './utils/audio';
import { auth, loadCloudSettings, recordDailyPresence, saveCloudSettings, testConnection } from './lib/firebase';
import { AccessibilityFilters } from './components/AccessibilityFilters';
import { SkyBackground } from './components/SkyBackground';
import { DwightCanvas } from './components/DwightCanvas';
import { PlanetCanvas } from './components/PlanetCanvas';
import { DrawScreen } from './components/DrawScreen';
import { MissionLibrary } from './components/MissionLibrary';
import { JourneyScreen } from './components/JourneyScreen';
import { StarExplorer } from './components/StarExplorer';
import { ParentSettings } from './components/ParentSettings';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { HelpGuideModal } from './components/HelpGuideModal';
import { MissionRunner } from './components/MissionRunner';

const SFX_CYCLE: SfxKind[] = ['pop', 'chime', 'twinkle', 'bubble', 'celesta', 'comet', 'outfit', 'win'];
const SFX_LABELS: Record<SfxKind, string> = {
  pop: '♪ Soft pop',
  chime: '♪ Gentle chime',
  twinkle: '✦ Star twinkle',
  outfit: '♪ Outfit sparkle',
  win: '♪ Mission celebration chime',
  bubble: '♪ Cozy bubble note',
  comet: '♪ Comet whoosh',
  celesta: '✦ Discovery celesta',
};

export default function App() {
  const [appState, setAppState] = useState(() => loadState());
  const defaultShapeRef = useRef<Point2D[]>(randomBlob());
  const sfxPreviewIdxRef = useRef(0);
  const factIdxRef = useRef(0);

  const [user, setUser] = useState<User | null>(null);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [liveCaption, setLiveCaption] = useState('');
  const [visualAlertOn, setVisualAlertOn] = useState(false);

  const [screen, setScreen] = useState<ScreenId>(() => {
    const initial = loadState();
    if (!initial.lang) return 'lang';
    if (!initial.pts) return 'draw';
    return 'home';
  });

  const [selectedLangDraft, setSelectedLangDraft] = useState<string>(() => appState.lang || detectDefaultLang());
  const [startWithSoundDraft, setStartWithSoundDraft] = useState<boolean>(true);
  const [mutedBannerDismissed, setMutedBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('starlight_sound_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [activeMission, setActiveMission] = useState<MissionPack | null>(null);
  const [missionIdx, setMissionIdx] = useState(0);
  const [mood, setMood] = useState<DwightMood>('happy');
  const [talkingUntil, setTalkingUntil] = useState(0);
  const [homeBubble, setHomeBubble] = useState('');
  const [missionBubble, setMissionBubble] = useState('');
  const [winBubble, setWinBubble] = useState('');
  const [winText, setWinText] = useState('');
  const [lastUnlockStage, setLastUnlockStage] = useState<number | null>(null);
  const [openWorldIdx, setOpenWorldIdx] = useState<number | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  const lang = useMemo(() => getLangPack(appState.lang || selectedLangDraft), [appState.lang, selectedLangDraft]);
  const loc = useCallback((s: string) => localizeEnglish(s, lang.code), [lang.code]);
  const dwightPoints = appState.pts || defaultShapeRef.current;
  const mascotId = appState.mascotId;
  const mascotName = getMascotName(mascotId);
  const mascotTitle = getMascotTitle(mascotId);

  const p = useCallback((s: string) => personalizeText(s, mascotId), [mascotId]);

  const steps = useMemo(() => {
    if (activeMission) return activeMission.steps;
    if (appState.isCustomSteps && appState.customSteps?.length) {
      return appState.customSteps;
    }
    return lang.steps;
  }, [activeMission, appState.isCustomSteps, appState.customSteps, lang.steps]);

  // Always derive true unlocked stage from both saved stage and completed missions so nothing ever stays stuck locked
  const effectiveMissionsDone = Math.max(
    appState.stats.missionsCompleted,
    appState.stats.completedMissionIds.length
  );
  const effectiveStage = Math.max(appState.stage, stageForMissionCount(effectiveMissionsDone));

  useEffect(() => {
    if (effectiveStage > appState.stage || effectiveMissionsDone > appState.stats.missionsCompleted) {
      setAppState((prev) => ({
        ...prev,
        stage: Math.max(prev.stage, effectiveStage),
        stats: {
          ...prev.stats,
          missionsCompleted: Math.max(prev.stats.missionsCompleted, effectiveMissionsDone),
        },
      }));
    }
  }, [effectiveStage, effectiveMissionsDone, appState.stage, appState.stats.missionsCompleted]);

  const unlockedOutfits = useMemo(() => {
    const set = new Set<OutfitKey>(['none']);
    for (let i = 0; i <= effectiveStage; i++) {
      const o = GROWTH_WORLDS[i]?.o;
      if (o) set.add(o);
    }
    return set;
  }, [effectiveStage]);

  // Boot Firestore connection check & Auth subscription
  useEffect(() => {
    testConnection().catch(() => {});
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const cloud = await loadCloudSettings(nextUser.uid);
          if (cloud) {
            setAppState((prev) => ({
              ...prev,
              lang: cloud.lang && I18N[cloud.lang] ? cloud.lang : prev.lang,
              mascotGender:
                cloud.mascotGender === 'girl'
                  ? 'girl'
                  : cloud.mascotGender === 'nonbinary'
                    ? 'nonbinary'
                    : cloud.mascotGender === 'boy'
                      ? 'boy'
                      : prev.mascotGender,
              mascotId:
                prev.mascotId !== 'dwight'
                  ? prev.mascotId
                  : cloud.mascotGender === 'girl'
                    ? 'nova'
                    : cloud.mascotGender === 'nonbinary'
                      ? 'atlas'
                      : prev.mascotId,
              stage: Math.max(prev.stage, Math.min(GROWTH_WORLDS.length - 1, cloud.stage || 0)),
              outfit:
                cloud.outfit && OUTFIT_CATALOG.some((o) => o.key === cloud.outfit)
                  ? (cloud.outfit as OutfitKey)
                  : prev.outfit,
              parentLock: {
                enabled: Boolean(cloud.lockEnabled),
                hashHex: cloud.lockHash || prev.parentLock.hashHex,
                saltHex: cloud.lockSalt || prev.parentLock.saltHex,
                sameAsAccount: Boolean(cloud.lockSameAsAccount),
              },
              customSteps:
                Array.isArray(cloud.customSteps) && cloud.customSteps.length
                  ? cloud.customSteps
                  : prev.customSteps,
              isCustomSteps:
                Array.isArray(cloud.customSteps) && cloud.customSteps.length
                  ? true
                  : prev.isCustomSteps,
            }));
          }
        } catch {
          // Graceful local fallback if offline
        }
      }
    });
    return () => unsub();
  }, []);

  // Privacy-safe once-per-day check-in (zero PII; deduplicated in localStorage)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void recordDailyPresence({
        isSignedIn: Boolean(user),
        lang: lang.code,
        track: appState.ageTrack,
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [user, lang.code, appState.ageTrack]);

  // Persist local state
  useEffect(() => {
    saveState(appState);
  }, [appState]);

  // Apply RTL direction & HTML lang
  useEffect(() => {
    document.documentElement.lang = lang.code;
    document.documentElement.dir = lang.rtl ? 'rtl' : 'ltr';
  }, [lang]);

  // Apply Sensory + Accessibility classes to <html> & <body>
  useEffect(() => {
    const s = appState.sensory;
    const a = appState.accessibility;
    const root = document.documentElement;
    const stopMotion = a.seizureSafe || a.vestibularSafe;
    document.body.classList.toggle('no-sky-anim', !s.sky || stopMotion);
    document.body.classList.toggle('no-sky-bg', !s.starsBg);
    document.body.classList.toggle('no-flash', !s.flash || stopMotion);

    root.classList.toggle('seizure-safe', a.seizureSafe);
    root.classList.toggle('vestibular-safe', a.vestibularSafe);
    root.classList.toggle('high-contrast', a.highContrast);
    root.classList.toggle('dyslexia-font', a.dyslexiaFont);
    root.classList.toggle('bold-outlines', a.boldOutlines);
    root.classList.toggle('shape-labels', a.shapeLabels);
    root.classList.toggle('solid-cards', a.solidCards);
    root.classList.toggle('large-targets', a.largeTargets);
    root.classList.toggle('low-clutter', a.lowClutter);
    root.classList.toggle('picture-first', a.pictureFirst);
    root.classList.toggle('left-handed', a.leftHanded);
    root.classList.remove('cb-protanopia', 'cb-deuteranopia', 'cb-tritanopia', 'cb-achromatopsia');
    if (a.colorBlindMode !== 'none') root.classList.add(`cb-${a.colorBlindMode}`);

    root.classList.remove('text-scale-large', 'text-scale-xlarge');
    if (a.textScale === 'large') root.classList.add('text-scale-large');
    if (a.textScale === 'xlarge') root.classList.add('text-scale-xlarge');
  }, [appState.sensory, appState.accessibility]);

  // Bind live caption listener & clear-speech mode to audio engine
  useEffect(() => {
    spaceAudio.setClearSpeech(appState.accessibility.monoClearSpeech);
    spaceAudio.setCaptionListener((txt) => {
      if (appState.accessibility.captions || appState.accessibility.visualOnly) {
        setLiveCaption(txt);
      }
    });
    return () => spaceAudio.setCaptionListener(null);
  }, [appState.accessibility.captions, appState.accessibility.visualOnly, appState.accessibility.monoClearSpeech]);

  // Sync Web Audio engine
  useEffect(() => {
    spaceAudio.sync(appState.audio);
  }, [appState.audio]);

  const triggerVisualAlert = useCallback(() => {
    if (!appState.accessibility.visualAlerts) return;
    setVisualAlertOn(true);
    window.setTimeout(() => setVisualAlertOn(false), 900);
  }, [appState.accessibility.visualAlerts]);

  const speakAndReact = useCallback(
    (text: string, nextMood: DwightMood = 'happy', durationMs = 2800) => {
      const finalTxt = personalizeText(text, mascotId);
      setMood(nextMood);
      setTalkingUntil(Date.now() + durationMs);
      if (appState.accessibility.captions || appState.accessibility.visualOnly) {
        setLiveCaption(finalTxt);
      }
      spaceAudio.speak(finalTxt, lang.code, appState.audio);
    },
    [lang.code, appState.audio, appState.accessibility.captions, appState.accessibility.visualOnly, mascotId]
  );

  const playSfx = useCallback(
    (k: SfxKind) => {
      if (appState.accessibility.captions || appState.accessibility.visualOnly) {
        setLiveCaption(SFX_LABELS[k] || '♪ Sound cue');
      }
      if (appState.accessibility.haptics && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(k === 'win' ? [40, 30, 40] : 25);
      }
      triggerVisualAlert();
      spaceAudio.playSfx(k, appState.audio);
    },
    [appState.audio, appState.accessibility.captions, appState.accessibility.visualOnly, appState.accessibility.haptics, triggerVisualAlert]
  );

  useEffect(() => {
    if (screen === 'home') {
      const rawGreet = lang.greet[Math.min(lang.greet.length - 1, appState.stage)] || lang.greet[0];
      setHomeBubble(personalizeText(rawGreet, mascotId));
      factIdxRef.current = 0;
    }
  }, [screen, lang, appState.stage, mascotId]);

  const handleSyncCloud = async () => {
    if (!user) return;
    await saveCloudSettings(user.uid, {
      lang: appState.lang || 'en',
      mascotName,
      stage: appState.stage,
      outfit: appState.outfit,
      lockEnabled: appState.parentLock.enabled,
      lockHash: appState.parentLock.hashHex || undefined,
      lockSalt: appState.parentLock.saltHex || undefined,
      lockSameAsAccount: appState.parentLock.sameAsAccount,
      accessibilityJson: JSON.stringify(appState.accessibility),
      statsJson: JSON.stringify(appState.stats),
      customSteps: appState.customSteps || [],
    });
  };

  const handleChangeMascot = (id: MascotId) => {
    spaceAudio.cancelSpeech();
    setAppState((prev) => {
      let nextStudioVoice = prev.audio.studioVoice;
      if ((id === 'nova' || id === 'lyra') && prev.audio.studioVoice === 'Puck') {
        nextStudioVoice = 'Kore';
      } else if (id === 'atlas' && (prev.audio.studioVoice === 'Puck' || prev.audio.studioVoice === 'Kore')) {
        nextStudioVoice = 'Zephyr';
      } else if ((id === 'dwight' || id === 'vega') && prev.audio.studioVoice === 'Kore') {
        nextStudioVoice = 'Puck';
      }
      return {
        ...prev,
        mascotId: id,
        audio: { ...prev.audio, studioVoice: nextStudioVoice },
      };
    });
    playSfx('bubble');
  };

  const handleChangeTrack = (track: AgeTrack) => {
    const defAge = AGE_TRACKS.find((t) => t.id === track)?.defaultAge || (track === '9-16' ? 'tweens' : 'early');
    setAppState((prev) => ({
      ...prev,
      ageTrack: track,
      selectedAgeGroup: getTrackForAge(prev.selectedAgeGroup) === track ? prev.selectedAgeGroup : defAge,
    }));
    playSfx('pop');
  };

  const handleChangeNovaColor = (novaColor: NovaColorKey) => {
    setAppState((prev) => ({ ...prev, novaColor }));
    playSfx('twinkle');
  };

  const handleChangeMeteorType = (meteorType: MeteorTypeKey) => {
    setAppState((prev) => ({ ...prev, meteorType }));
    playSfx('pop');
  };

  const handleChangeMeteorColor = (meteorColor: MeteorColorKey) => {
    setAppState((prev) => ({ ...prev, meteorColor }));
    playSfx('bubble');
  };

  const handleChangeCrewAccent = (crewAccent: CrewAccentKey) => {
    setAppState((prev) => ({ ...prev, crewAccent }));
    playSfx('twinkle');
  };

  const handleAddCustomMission = (mission: MissionPack) => {
    setAppState((prev) => ({
      ...prev,
      customMissions: [mission, ...prev.customMissions],
    }));
    playSfx('chime');
  };

  const handleDeleteCustomMission = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      customMissions: prev.customMissions.filter((m) => m.id !== id),
    }));
    playSfx('pop');
  };

  const updateSensory = (patch: Partial<SensorySettings>) => {
    setAppState((prev) => ({ ...prev, sensory: { ...prev.sensory, ...patch } }));
  };

  const updateAccessibility = (patch: Partial<AccessibilitySettings>) => {
    setAppState((prev) => ({ ...prev, accessibility: { ...prev.accessibility, ...patch } }));
  };

  const updateLock = (parentLock: ParentalLockSettings) => {
    setAppState((prev) => ({ ...prev, parentLock }));
  };

  const updateAudio = (patch: Partial<AudioSettings>) => {
    setAppState((prev) => {
      const nextAudio = { ...prev.audio, ...patch };
      if (patch.muted === false) {
        spaceAudio.sync(nextAudio);
        spaceAudio.unlock();
      }
      return { ...prev, audio: nextAudio };
    });
  };

  const handleTurnSoundOnNow = () => {
    const nextAudio: AudioSettings = { ...appState.audio, muted: false };
    setAppState((prev) => ({ ...prev, audio: { ...prev.audio, muted: false } }));
    spaceAudio.sync(nextAudio);
    spaceAudio.unlock();
    spaceAudio.playSfx('chime', nextAudio);
  };

  const handleDismissMutedBanner = () => {
    setMutedBannerDismissed(true);
    try {
      sessionStorage.setItem('starlight_sound_banner_dismissed', '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleSelectLanguage = (code: string) => {
    spaceAudio.cancelSpeech();
    setSelectedLangDraft(code);
    if (appState.lang) {
      setAppState((prev) => ({ ...prev, lang: code }));
    }
  };

  const handleLanguageContinue = () => {
    const nextAudio: AudioSettings = { ...appState.audio, muted: !startWithSoundDraft };
    setAppState((prev) => ({
      ...prev,
      lang: selectedLangDraft,
      audio: { ...prev.audio, muted: !startWithSoundDraft },
    }));
    if (startWithSoundDraft) {
      spaceAudio.sync(nextAudio);
      spaceAudio.unlock();
      spaceAudio.playSfx('chime', nextAudio);
    }
    setScreen(appState.pts ? 'home' : 'draw');
  };

  const handleKeepDwight = (pts: Point2D[]) => {
    setAppState((prev) => ({ ...prev, pts }));
    playSfx('pop');
    const greet = p(lang.greet[0]);
    setHomeBubble(greet);
    setScreen('home');
    window.setTimeout(() => speakAndReact(greet, 'happy', 3200), 120);
  };

  const startMissionPack = (mission: MissionPack | null) => {
    setActiveMission(mission);
    setMissionIdx(0);
    setLastUnlockStage(null);
    const list = mission ? mission.steps : appState.isCustomSteps && appState.customSteps?.length ? appState.customSteps : lang.steps;
    const firstStep = loc(list[0] || '');
    const firstText = p(fmt(tr(lang, 'first'), lc(lang, firstStep)));
    setMissionBubble(firstText);
    setScreen('mission');
    if (!appState.accessibility.autoReadSteps) {
      speakAndReact(firstText, 'happy', 2800);
    }
  };

  const handleMissionDone = () => {
    const next = missionIdx + 1;

    if (next < steps.length) {
      setAppState((prev) => ({
        ...prev,
        stats: { ...prev.stats, stepsCompleted: prev.stats.stepsCompleted + 1 },
      }));
      setMissionIdx(next);
      playSfx('chime');
      const nextStepText = loc(steps[next]);
      const nextText = p(fmt(tr(lang, 'next'), lc(lang, nextStepText)));
      setMissionBubble(nextText);
      if (!appState.accessibility.autoReadSteps) {
        speakAndReact(nextText, 'proud', 2600);
      }
      return;
    }

    const earnedXp = activeMission?.xp || 10;
    const prevStage = effectiveStage;
    const nextCompletedIds =
      activeMission && !appState.stats.completedMissionIds.includes(activeMission.id)
        ? [...appState.stats.completedMissionIds, activeMission.id]
        : appState.stats.completedMissionIds;
    const nextCompletedCount = Math.max(
      appState.stats.missionsCompleted + 1,
      nextCompletedIds.length
    );
    const computedStage = Math.max(prevStage, stageForMissionCount(nextCompletedCount));
    const arrivedNew = computedStage > prevStage;
    const rewardWorld = GROWTH_WORLDS[computedStage] || GROWTH_WORLDS[0];
    const rewardOutfit = arrivedNew && rewardWorld.o ? rewardWorld.o : undefined;

    setAppState((prev) => {
      const mergedIds =
        activeMission && !prev.stats.completedMissionIds.includes(activeMission.id)
          ? [...prev.stats.completedMissionIds, activeMission.id]
          : prev.stats.completedMissionIds;
      const mergedCount = Math.max(prev.stats.missionsCompleted + 1, mergedIds.length);
      const mergedStage = Math.max(prev.stage, stageForMissionCount(mergedCount));
      const gainedOutfit = mergedStage > prev.stage && GROWTH_WORLDS[mergedStage]?.o
        ? GROWTH_WORLDS[mergedStage].o!
        : prev.outfit;
      return {
        ...prev,
        stage: mergedStage,
        outfit: gainedOutfit,
        stats: {
          ...prev.stats,
          stepsCompleted: prev.stats.stepsCompleted + 1,
          missionsCompleted: mergedCount,
          starsEarned: prev.stats.starsEarned + earnedXp,
          lastMissionDate: new Date().toISOString().slice(0, 10),
          completedMissionIds: mergedIds,
        },
      };
    });

    setLastUnlockStage(arrivedNew ? computedStage : null);
    const completeMsg = p(tr(lang, 'complete'));
    const flightLine = arrivedNew
      ? `${mascotTitle} unlocked ${rewardWorld.n}!${rewardOutfit && rewardWorld.outfitLabel ? ` New gear unlocked: ${rewardWorld.outfitEmoji} ${rewardWorld.outfitLabel}!` : ''} (+${earnedXp} stars)`
      : `Awesome! You earned +${earnedXp} stars exploring ${rewardWorld.n}.`;
    setWinBubble(completeMsg);
    setWinText(flightLine);
    setScreen('win');
    playSfx('win');
    speakAndReact(arrivedNew ? `${completeMsg} ${rewardWorld.n} is now unlocked!` : completeMsg, 'proud', 3600);
  };

  const handleTapDwightHome = () => {
    const worldFact = GROWTH_WORLDS[appState.stage]?.fact || '';
    const langFacts = lang.facts[Math.min(lang.facts.length - 1, appState.stage)] || lang.facts[0];
    const pool = [...langFacts, ...(worldFact ? [worldFact] : [])];
    const fact = p(pool[factIdxRef.current % pool.length]);
    factIdxRef.current++;
    setHomeBubble(fact);
    playSfx('twinkle');
    setAppState((prev) => ({ ...prev, stats: { ...prev.stats, factsHeard: prev.stats.factsHeard + 1 } }));
    speakAndReact(fact, 'wow', 3400);
  };

  const handleDiscoverConstellation = useCallback((id: ConstellationId, isFirstTime: boolean) => {
    if (!isFirstTime) return;
    setAppState((prev) => {
      if (prev.stats.exploredConstellations.includes(id)) return prev;
      return {
        ...prev,
        stats: {
          ...prev.stats,
          starsEarned: prev.stats.starsEarned + 5,
          exploredConstellations: [...prev.stats.exploredConstellations, id],
        },
      };
    });
  }, []);

  const handleBonusStars = useCallback((amount: number) => {
    setAppState((prev) => ({
      ...prev,
      stats: { ...prev.stats, starsEarned: prev.stats.starsEarned + amount },
    }));
  }, []);

  const handleStarFactHeard = useCallback(
    (text: string) => {
      setAppState((prev) => ({ ...prev, stats: { ...prev.stats, factsHeard: prev.stats.factsHeard + 1 } }));
      speakAndReact(text, 'wow', 3600);
    },
    [speakAndReact]
  );

  const handleSaveSteps = (lines: string[]) => {
    setAppState((prev) => ({ ...prev, isCustomSteps: true, customSteps: lines }));
    playSfx('chime');
  };

  const handleEraseAll = () => {
    clearSavedState();
    setAppState(defaultState());
    setSelectedLangDraft(detectDefaultLang());
    setScreen('lang');
    setActiveMission(null);
    setMissionIdx(0);
    setLastUnlockStage(null);
    setOpenWorldIdx(null);
    setParentUnlocked(false);
  };

  const navItems: { id: ScreenId; label: string; Icon: typeof Home }[] = [
    { id: 'home', label: lang.nav[0] || 'Home', Icon: Home },
    { id: 'missions', label: 'Missions', Icon: ListChecks },
    { id: 'journey', label: lang.nav[2] || 'Planets', Icon: Sparkles },
    { id: 'stars', label: NAV_STARS[lang.code] || 'Stars', Icon: Compass },
    { id: 'draw', label: lang.nav[3] || 'Draw', Icon: Pencil },
    { id: 'parent', label: lang.nav[4] || 'Parent', Icon: Settings },
  ];

  const stopSpeaking = useCallback(() => {
    spaceAudio.cancelSpeech();
    setTalkingUntil(0);
  }, []);

  const handleNavClick = (id: ScreenId) => {
    if (id !== screen) {
      stopSpeaking();
    }
    if (id === 'parent' && appState.parentLock.enabled && !parentUnlocked) {
      setScreen('parent');
      return;
    }
    setScreen(id);
  };

  const currentWorld = GROWTH_WORLDS[effectiveStage] || GROWTH_WORLDS[0];
  const isTeensTrack = appState.ageTrack === '9-16';
  const currentStepRaw = steps[missionIdx] || steps[0] || '';
  const currentStep = loc(currentStepRaw);
  const fuelPct = steps.length ? Math.round((missionIdx / steps.length) * 100) : 0;
  const isReady = screen !== 'lang';
  const showCaptions = appState.accessibility.captions || appState.accessibility.visualOnly;

  const stopMotion = appState.accessibility.seizureSafe || appState.accessibility.vestibularSafe;
  const captionSizeClass =
    appState.accessibility.captionSize === 'xlarge'
      ? 'caption-size-xlarge'
      : appState.accessibility.captionSize === 'large'
        ? 'caption-size-large'
        : 'text-[15px]';

  return (
    <div className={`relative min-vh-screen flex flex-col ${visualAlertOn ? 'visual-alert-ring' : ''}`}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {appState.accessibility.warmTint && <div className="warm-tint-overlay" aria-hidden="true" />}
      <AccessibilityFilters />
      <SkyBackground
        enabled={appState.sensory.starsBg}
        animated={appState.sensory.sky && !stopMotion}
      />

      {/* Top Bar */}
      {isReady && (
        <header className="relative z-20 w-full max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 pt-3 pb-2">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-[16px] sm:text-[20px] font-semibold tracking-tight text-[#f4f1ff] whitespace-nowrap truncate min-w-0 cursor-pointer"
          >
            Starlight Routine
          </button>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map(({ id, label }) => {
              const active = screen === id || (screen === 'mission' && id === 'missions') || (screen === 'win' && id === 'missions');
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`relative px-4 py-2 min-h-[42px] rounded-full text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#ffd07d] bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                      : 'text-[#c3caeb] hover:text-[#f5f3ff] hover:bg-white/6'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              aria-label="How to use Starlight Routine"
              title="How it works"
              className="btn-glass w-[42px] h-[42px] lg:w-auto lg:px-3.5 !p-0 lg:!px-3.5 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-[18px] h-[18px] text-[#ffd07d] shrink-0" />
              <span className="hidden lg:inline text-[13px] font-medium">Guide</span>
            </button>

            <PWAInstallButton compact />

            <select
              aria-label="Language"
              value={lang.code}
              onChange={(e) => handleSelectLanguage(e.target.value)}
              className="select-glass min-h-[42px] max-w-[96px] sm:max-w-[138px] px-2 sm:px-3.5 py-1.5 text-[14px] font-medium cursor-pointer"
            >
              {Object.values(I18N).map((pack) => (
                <option key={pack.code} value={pack.code}>
                  {pack.n}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                if (appState.audio.muted) {
                  handleTurnSoundOnNow();
                } else {
                  updateAudio({ muted: true });
                }
              }}
              aria-label={appState.audio.muted ? 'Turn sound on' : 'Turn sound off'}
              className={`min-h-[42px] px-2.5 sm:px-3 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                appState.audio.muted ? 'btn-glass text-[#ffe09a] border-[#ffc060]/45' : 'btn-glass-active'
              }`}
            >
              {appState.audio.muted ? <VolumeX className="w-5 h-5 shrink-0" /> : <Volume2 className="w-5 h-5 shrink-0" />}
              <span className="hidden sm:inline text-[13px] font-medium">
                {appState.audio.muted ? 'Sound Off' : 'Sound On'}
              </span>
            </button>
          </div>
        </header>
      )}

      {/* Mobile Navigation Bar (tucked neatly under header so bottom-right badges never cover buttons) */}
      {isReady && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden sticky top-0 z-30 w-full flex items-center gap-1 px-2 py-1.5 bg-[#090f2b]/88 backdrop-blur-md border-y border-white/10"
        >
          {navItems.map(({ id, label, Icon }) => {
            const active = screen === id || ((screen === 'mission' || screen === 'win') && id === 'missions');
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                className={`flex-1 min-w-0 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 cursor-pointer transition-colors ${
                  active ? 'bg-white/12 text-[#ffd07d] font-semibold' : 'text-[#b9c0e6] hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[11px] leading-none truncate w-full text-center">{label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Gentle top prompt if sound is currently muted (for returning users & sensory clarity) */}
      {isReady && appState.audio.muted && !mutedBannerDismissed && !appState.accessibility.visualOnly && (
        <div
          role="region"
          aria-label="Sound prompt"
          className="relative z-20 w-full max-w-xl mx-auto px-4 pt-3"
        >
          <div className="glass-panel px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 border border-[#ffc060]/35">
            <div className="flex items-center gap-2 text-[14px] text-[#f4f1ff] font-medium">
              <VolumeX className="w-4 h-4 text-[#ffc060] shrink-0" />
              <span>Sound is currently muted</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTurnSoundOnNow}
                className="btn-primary px-3.5 py-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer whitespace-nowrap flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                <span>Turn Sound On</span>
              </button>
              <button
                type="button"
                onClick={handleDismissMutedBanner}
                className="btn-glass px-3 py-1.5 min-h-[36px] text-[13px] font-medium text-[#c3caeb] cursor-pointer whitespace-nowrap"
              >
                Keep Quiet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="relative flex-1 w-full px-3 sm:px-6 pt-4 pb-[max(6.5rem,calc(env(safe-area-inset-bottom)+5.5rem))] md:pb-24 flex flex-col items-center focus:outline-none">
        {/* Language & Sound Welcome Picker */}
        {screen === 'lang' && (
          <div className="w-full max-w-md mx-auto my-auto py-10 flex flex-col items-center gap-5 text-center">
            <div className="w-24 h-24 rounded-full bg-[#1a224e]/75 border border-[#b9c0e6]/30 flex items-center justify-center backdrop-blur-md">
              <PlanetCanvas planet="earth" width={160} height={160} cx={80} cy={80} radius={62} className="w-20 h-20" />
            </div>
            <h1 className="text-4xl font-semibold text-[#f4f1ff]">Starlight Routine</h1>
            <p className="text-[17px] text-[#b9c0e6]">20 Languages · Free Voice Narration · Kid-Safe</p>
            <select
              aria-label="Language"
              value={selectedLangDraft}
              onChange={(e) => setSelectedLangDraft(e.target.value)}
              className="select-glass w-full min-h-[54px] px-5 py-3 text-[20px] cursor-pointer"
            >
              {Object.values(I18N).map((pack) => (
                <option key={pack.code} value={pack.code}>
                  {pack.n}
                </option>
              ))}
            </select>

            <div className="w-full flex flex-col gap-2">
              <span className="text-[14px] text-[#c3caeb] font-medium">How would you like to start sound?</span>
              <div className="grid grid-cols-2 gap-2.5 w-full" role="group" aria-label="Starting sound mode">
                <button
                  type="button"
                  onClick={() => setStartWithSoundDraft(true)}
                  className={`min-h-[52px] px-3 py-2.5 rounded-2xl flex items-center justify-center gap-2 text-[15px] font-semibold cursor-pointer transition-all ${
                    startWithSoundDraft ? 'btn-glass-active' : 'btn-glass text-[#c3caeb]'
                  }`}
                >
                  <Volume2 className="w-5 h-5 shrink-0" />
                  <span>Sound On</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStartWithSoundDraft(false)}
                  className={`min-h-[52px] px-3 py-2.5 rounded-2xl flex items-center justify-center gap-2 text-[15px] font-semibold cursor-pointer transition-all ${
                    !startWithSoundDraft ? 'btn-glass-active' : 'btn-glass text-[#c3caeb]'
                  }`}
                >
                  <VolumeX className="w-5 h-5 shrink-0" />
                  <span>Quiet Mode</span>
                </button>
              </div>
              <span className="text-[12px] text-[#9aa5d4]">
                You can switch sound, volume, and voice anytime from the top corner or Parent Settings.
              </span>
            </div>

            <button
              type="button"
              onClick={handleLanguageContinue}
              className="btn-primary min-h-[56px] w-full max-w-[280px] sm:w-auto sm:min-w-[240px] px-8 py-3.5 text-[20px] sm:text-[21px] cursor-pointer"
            >
              {CONT[selectedLangDraft] || 'Continue'}
            </button>
          </div>
        )}

        {/* Draw Screen */}
        {screen === 'draw' && (
          <DrawScreen
            lang={lang}
            mascotId={mascotId}
            novaColor={appState.novaColor}
            meteorType={appState.meteorType}
            meteorColor={appState.meteorColor}
            crewAccent={appState.crewAccent}
            animate={appState.sensory.dwight && !stopMotion}
            hoverDraw={appState.hoverDraw}
            onToggleHoverDraw={(val) => setAppState((prev) => ({ ...prev, hoverDraw: val }))}
            onChangeMascot={handleChangeMascot}
            onChangeNovaColor={handleChangeNovaColor}
            onChangeMeteorType={handleChangeMeteorType}
            onChangeMeteorColor={handleChangeMeteorColor}
            onChangeCrewAccent={handleChangeCrewAccent}
            onKeep={handleKeepDwight}
            onPreviewCreated={(msg) => {
              playSfx('pop');
              speakAndReact(msg, 'happy', 2600);
            }}
            onSpeak={(msg) => speakAndReact(msg, 'happy', 2600)}
          />
        )}

        {/* Home Screen */}
        {screen === 'home' && (
          <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-4 text-center pt-2">
            {/* Quick Dual-Track Switcher on Home */}
            <div
              role="group"
              aria-label="Choose app age portion"
              className="segmented-track inline-flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => handleChangeTrack('3-8')}
                className={`min-h-[40px] px-5 py-1.5 rounded-full text-[14px] font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  appState.ageTrack === '3-8'
                    ? 'btn-primary'
                    : 'text-[#c3caeb] hover:text-[#f5f3ff]'
                }`}
              >
                Ages 3–8 · Explorers
              </button>
              <button
                type="button"
                onClick={() => handleChangeTrack('9-16')}
                className={`min-h-[40px] px-5 py-1.5 rounded-full text-[14px] font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  appState.ageTrack === '9-16'
                    ? 'btn-mint'
                    : 'text-[#c3caeb] hover:text-[#f5f3ff]'
                }`}
              >
                Ages 9–16 · Cosmic Crew
              </button>
            </div>

            <button
              type="button"
              onClick={() => speakAndReact(homeBubble, 'happy', 3000)}
              className="dwight-bubble dwight-bubble-tail pop-in max-w-md w-full"
              role="status"
            >
              {homeBubble}
            </button>

            <div className="relative w-full max-w-[440px] h-[290px] sm:h-[310px]">
              <PlanetCanvas
                planet={currentWorld.k}
                width={520}
                height={200}
                cx={260}
                cy={480}
                radius={420}
                className="absolute left-0 bottom-0 w-full h-auto pointer-events-none"
              />
              <DwightCanvas
                points={dwightPoints}
                outfit={appState.outfit}
                mascotId={mascotId}
                novaColor={appState.novaColor}
                meteorType={appState.meteorType}
                meteorColor={appState.meteorColor}
                crewAccent={appState.crewAccent}
                mood={mood}
                talkingUntil={talkingUntil}
                animate={appState.sensory.dwight && !stopMotion}
                ariaLabel={mascotTitle}
                onClick={handleTapDwightHome}
                className="absolute left-1/2 bottom-9 -translate-x-1/2 w-[235px] h-[235px] sm:w-[260px] sm:h-[260px] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl font-semibold text-[#f4f1ff]">Hi, I’m {mascotTitle}</h1>
              <p className="text-[17px] text-[#b9c0e6] max-w-md">
                {currentWorld.n} · {isTeensTrack ? currentWorld.themeTeens : currentWorld.theme}
              </p>
              <p className="text-[14px] text-[#b9c0e6]/80">{p(tr(lang, 'tap_hint'))}</p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setScreen('missions')}
                className="btn-primary min-h-[56px] w-full max-w-[300px] sm:w-auto sm:min-w-[235px] px-6 sm:px-8 py-3.5 text-[18px] sm:text-[20px] cursor-pointer flex items-center justify-center gap-2.5 whitespace-nowrap"
              >
                <Rocket className="w-5 h-5 shrink-0" />
                <span>{isTeensTrack ? 'Crew Missions (9–16)' : 'Explore Missions (3–8)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen('stars')}
                className="btn-glass min-h-[56px] px-7 py-3.5 text-[18px] font-medium cursor-pointer flex items-center gap-2.5 whitespace-nowrap"
              >
                <Compass className="w-5 h-5 text-[#ffd07d]" />
                <span>{NAV_STARS[lang.code] || 'Stars'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="text-[14px] text-[#ffd07d] hover:underline font-medium inline-flex items-center gap-1.5 cursor-pointer pt-1"
            >
              <HelpCircle className="w-4 h-4" />
              <span>New here? How Starlight works</span>
            </button>
          </div>
        )}

        {/* Age & Progression Mission Library */}
        {screen === 'missions' && (
          <MissionLibrary
            ageTrack={appState.ageTrack}
            onChangeTrack={handleChangeTrack}
            selectedAge={appState.selectedAgeGroup}
            onChangeAge={(age: AgeGroup) =>
              setAppState((prev) => ({ ...prev, selectedAgeGroup: age, ageTrack: getTrackForAge(age) }))
            }
            customMissions={appState.customMissions}
            completedIds={appState.stats.completedMissionIds}
            missionsCompleted={effectiveMissionsDone}
            starsEarned={appState.stats.starsEarned}
            stage={effectiveStage}
            mascotName={mascotName}
            langCode={lang.code}
            onLaunchMission={(m) => startMissionPack(m)}
            onOpenJourney={() => setScreen('journey')}
          />
        )}

        {/* Active Mission Runner (playful, spam-proof, stress-free) */}
        {screen === 'mission' && (
          <MissionRunner
            missionTitle={activeMission ? loc(activeMission.title) : tr(lang, 'mname')}
            missionIdx={missionIdx}
            totalSteps={steps.length}
            currentStep={currentStep}
            stepEmoji={stepPic(currentStep)}
            missionBubble={missionBubble}
            isTeensTrack={isTeensTrack}
            mascotId={mascotId}
            mascotTitle={mascotTitle}
            dwightPoints={dwightPoints}
            outfit={appState.outfit}
            novaColor={appState.novaColor}
            meteorType={appState.meteorType}
            meteorColor={appState.meteorColor}
            crewAccent={appState.crewAccent}
            mood={mood}
            talkingUntil={talkingUntil}
            animateDwight={appState.sensory.dwight && !stopMotion}
            reduceMotion={stopMotion || !appState.sensory.flash}
            noHoldMode={appState.accessibility.noHoldMode}
            tapGuard={appState.accessibility.tapGuard}
            readingFocus={appState.accessibility.readingFocus}
            lowClutter={appState.accessibility.lowClutter}
            autoReadSteps={appState.accessibility.autoReadSteps}
            pictureFirst={appState.accessibility.pictureFirst}
            manualNext={appState.accessibility.manualNext}
            vestibularSafe={appState.accessibility.vestibularSafe}
            onSpeakText={speakAndReact}
            onStopSpeaking={stopSpeaking}
            onPlaySfx={playSfx}
            onBackToList={() => {
              stopSpeaking();
              setScreen('missions');
            }}
            onPrevStep={() => {
              const prev = Math.max(0, missionIdx - 1);
              setMissionIdx(prev);
              const stepText = loc(steps[prev] || '');
              setMissionBubble(p(fmt(tr(lang, 'next'), lc(lang, stepText))));
              playSfx('pop');
            }}
            onJumpToStep={(idx) => {
              const target = Math.max(0, Math.min(steps.length - 1, idx));
              setMissionIdx(target);
              const stepText = loc(steps[target] || '');
              setMissionBubble(p(fmt(tr(lang, 'next'), lc(lang, stepText))));
              playSfx('pop');
            }}
            onCompleteStep={handleMissionDone}
            onOpenGuide={() => setShowGuide(true)}
          />
        )}

        {/* Mission Complete */}
        {screen === 'win' && (
          <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-4 text-center pt-4">
            <button
              type="button"
              onClick={() => speakAndReact(winBubble, 'proud', 3000)}
              className="dwight-bubble dwight-bubble-tail pop-in max-w-md w-full"
              role="status"
            >
              {winBubble}
            </button>
            <DwightCanvas
              points={dwightPoints}
              outfit={appState.outfit}
              mascotId={mascotId}
              novaColor={appState.novaColor}
              meteorType={appState.meteorType}
              meteorColor={appState.meteorColor}
              crewAccent={appState.crewAccent}
              mood="proud"
              talkingUntil={talkingUntil}
              animate={appState.sensory.dwight && !stopMotion}
              ariaLabel={mascotTitle}
              className="w-[230px] h-[230px] pop-in"
            />
            <h1 className="text-3xl font-semibold text-[#f4f1ff]">{tr(lang, 'win_h')}</h1>
            <p className="text-[18px] text-[#b9c0e6] max-w-md">{winText}</p>
            {lastUnlockStage !== null && GROWTH_WORLDS[lastUnlockStage] && (
              <div className="glass-card w-full max-w-sm p-4 flex items-center gap-3.5 border border-[#6ff0b4]/45 text-start pop-in">
                <PlanetCanvas
                  planet={GROWTH_WORLDS[lastUnlockStage].k}
                  width={120}
                  height={120}
                  cx={60}
                  cy={60}
                  radius={GROWTH_WORLDS[lastUnlockStage].k === 'saturn' || GROWTH_WORLDS[lastUnlockStage].k === 'uranus' ? 28 : 42}
                  className="w-[62px] h-[62px] shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[12px] font-semibold text-[#6ff0b4] uppercase tracking-wide">
                    New World Unlocked!
                  </div>
                  <div className="text-[18px] font-semibold text-[#f5f3ff] leading-tight">
                    {GROWTH_WORLDS[lastUnlockStage].n}
                  </div>
                  {GROWTH_WORLDS[lastUnlockStage].outfitLabel && (
                    <div className="text-[13px] text-[#ffd07d]">
                      + Gear: {GROWTH_WORLDS[lastUnlockStage].outfitEmoji}{' '}
                      {GROWTH_WORLDS[lastUnlockStage].outfitLabel}
                    </div>
                  )}
                </div>
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (lastUnlockStage !== null) {
                    setOpenWorldIdx(lastUnlockStage);
                  }
                  setScreen('journey');
                }}
                className="btn-primary min-h-[54px] px-7 py-3 text-[19px] cursor-pointer whitespace-nowrap"
              >
                {lastUnlockStage !== null && GROWTH_WORLDS[lastUnlockStage]
                  ? `Explore ${GROWTH_WORLDS[lastUnlockStage].n}`
                  : 'See Growth Planets'}
              </button>
              <button
                type="button"
                onClick={() => setScreen('missions')}
                className="btn-glass min-h-[54px] px-7 py-3 text-[18px] font-medium cursor-pointer whitespace-nowrap"
              >
                More Missions
              </button>
            </div>
          </div>
        )}

        {/* 16 Interactive Growth Planets & Gear */}
        {screen === 'journey' && (
          <JourneyScreen
            mascotName={mascotName}
            langCode={lang.code}
            stage={effectiveStage}
            missionsCompleted={effectiveMissionsDone}
            outfit={appState.outfit}
            unlockedOutfits={unlockedOutfits}
            isTeensTrack={isTeensTrack}
            initialOpenWorldIndex={openWorldIdx}
            onClearInitialOpen={() => setOpenWorldIdx(null)}
            onChangeTrack={handleChangeTrack}
            onEquipOutfit={(nextOutfit) => {
              setAppState((prev) => ({ ...prev, outfit: nextOutfit }));
              playSfx('outfit');
            }}
            onGoToMissions={() => {
              stopSpeaking();
              setScreen('missions');
            }}
            onSpeakFacts={(text) => speakAndReact(text, 'wow', 4200)}
            onStopSpeaking={stopSpeaking}
          />
        )}

        {/* Night Sky Finder + AR Observatory */}
        {screen === 'stars' && (
          <StarExplorer
            lang={lang}
            mascotId={mascotId}
            constAnim={appState.sensory.constAnim}
            seizureSafe={appState.accessibility.seizureSafe}
            vestibularSafe={appState.accessibility.vestibularSafe}
            leftHanded={appState.accessibility.leftHanded}
            hoverPan={appState.hoverPanSky}
            onToggleHoverPan={(val) => setAppState((prev) => ({ ...prev, hoverPanSky: val }))}
            explored={appState.stats.exploredConstellations}
            onDiscover={handleDiscoverConstellation}
            onBonusStars={handleBonusStars}
            onFactHeard={handleStarFactHeard}
            onSpeak={(txt) => speakAndReact(txt, 'wow', 3400)}
            onPlaySfx={(k) => playSfx(k)}
          />
        )}

        {/* Parent Settings (with Lock, Auth, Accessibility, Custom Missions & Voices) */}
        {screen === 'parent' && (
          <ParentSettings
            state={appState}
            lang={lang}
            stepsText={(appState.isCustomSteps && appState.customSteps?.length ? appState.customSteps : lang.steps).join('\n')}
            user={user}
            isUnlocked={parentUnlocked || !appState.parentLock.enabled || !appState.parentLock.hashHex}
            onUnlock={() => setParentUnlocked(true)}
            onLockNow={() => setParentUnlocked(false)}
            onUpdateLock={updateLock}
            onSyncCloud={handleSyncCloud}
            onChangeMascot={handleChangeMascot}
            onChangeNovaColor={handleChangeNovaColor}
            onChangeMeteorType={handleChangeMeteorType}
            onChangeMeteorColor={handleChangeMeteorColor}
            onChangeCrewAccent={handleChangeCrewAccent}
            onChangeTrack={handleChangeTrack}
            onToggleHoverDraw={(val) => setAppState((prev) => ({ ...prev, hoverDraw: val }))}
            onToggleHoverPan={(val) => setAppState((prev) => ({ ...prev, hoverPanSky: val }))}
            onUpdateSensory={updateSensory}
            onUpdateAccessibility={updateAccessibility}
            onUpdateAudio={updateAudio}
            onSaveSteps={handleSaveSteps}
            onAddCustomMission={handleAddCustomMission}
            onDeleteCustomMission={handleDeleteCustomMission}
            onRedraw={() => setScreen('draw')}
            onEraseAll={handleEraseAll}
            onTestSfx={() => {
              const kind = SFX_CYCLE[sfxPreviewIdxRef.current % SFX_CYCLE.length];
              sfxPreviewIdxRef.current++;
              playSfx(kind);
            }}
            onTestVoice={() => {
              speakAndReact(p(tr(lang, 'v_sample') || tr(lang, 'hi')), 'happy', 2800);
            }}
          />
        )}
      </main>

      {/* Hearing-Accessibility Live Sound & Speech Caption Bar */}
      {showCaptions && liveCaption && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-40 max-w-xl w-[calc(100%-24px-env(safe-area-inset-left)-env(safe-area-inset-right))] bg-[#070b1c]/94 border-2 border-[#6ff0b4] text-[#f4f1ff] px-4 py-2.5 rounded-2xl text-center shadow-lg inline-flex items-center justify-center gap-2 ${captionSizeClass} ${
            appState.accessibility.captionPos === 'top'
              ? 'top-[max(4.5rem,calc(env(safe-area-inset-top)+4rem))]'
              : 'bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+1rem))]'
          }`}
        >
          <Volume2 className="w-4 h-4 text-[#6ff0b4] shrink-0" aria-hidden="true" />
          <span className="leading-snug">{liveCaption}</span>
        </div>
      )}

      <OfflineIndicator />
      <HelpGuideModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        onNavigate={(target) => handleNavClick(target)}
        mascotName={mascotName}
      />
    </div>
  );
}
