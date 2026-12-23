import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Compass,
  Grid,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Clock,
  Check,
  Navigation,
  Eye,
  MousePointer2,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { ArFilterMode, ConstellationId, LangPack, MascotId, SkyOverlayMode, SkyTimeMode } from '../types';
import {
  BG_STARS,
  CONSTS,
  DEEP_SKY,
  DEG2RAD,
  ECLIPTIC_ARC,
  MILKY_WAY_ARC,
  RAD2DEG,
  compassDir,
  eqToHoriz,
  getVisiblePlanets,
  lstDegFor,
  moonEqPhase,
  projectPoint,
  sunEq,
} from '../data/stars';
import { CONST_ART_URL } from '../data/constArt';
import { fmt, personalizeText, tr } from '../data/i18n';
import { rng } from '../utils/dwightMath';

interface StarExplorerProps {
  lang: LangPack;
  mascotId: MascotId;
  constAnim: boolean;
  seizureSafe: boolean;
  vestibularSafe?: boolean;
  leftHanded?: boolean;
  hoverPan: boolean;
  onToggleHoverPan: (val: boolean) => void;
  explored: ConstellationId[];
  onDiscover: (id: ConstellationId, isFirstTime: boolean) => void;
  onBonusStars?: (amount: number) => void;
  onFactHeard: (text: string) => void;
  onSpeak: (text: string) => void;
  onPlaySfx: (kind: 'chime' | 'twinkle' | 'comet' | 'celesta') => void;
}

interface HitBox {
  kind: 'const' | 'dso' | 'star' | 'moon' | 'planet';
  id: string;
  x: number;
  y: number;
  label?: string;
  fact?: string;
}

interface DomeStar {
  ra: number;
  dec: number;
  size: number;
  color: string;
  phase: number;
  speed: number;
}

interface ShootingStar {
  startAz: number;
  startAlt: number;
  dAz: number;
  dAlt: number;
  born: number;
  life: number;
}

interface SkyRuntime {
  lat: number;
  lon: number;
  az: number;
  alt: number;
  targetAz: number;
  targetAlt: number;
  animPan: boolean;
  fov: number;
  timeMode: SkyTimeMode;
  sliderHours: number;
  customHourOffset: number | null;
  overlayMode: SkyOverlayMode;
  showGrid: boolean;
  camOn: boolean;
  sensOn: boolean;
  sensGotData: boolean;
  sensMode: 'none' | 'absolute' | 'webkit' | 'relative';
  sensRawVec: [number, number, number] | null;
  sensSmoothVec: [number, number, number] | null;
  sensAzHold: number;
  sensLastStatus: string;
  selId: ConstellationId;
  hitBoxes: HitBox[];
  dragging: boolean;
  dragMoved: boolean;
  dragX: number;
  dragY: number;
  // PC Hover-to-Pan cursor velocity (-1..1 around canvas center)
  hoverPanOn: boolean;
  hoverInside: boolean;
  hoverVx: number;
  hoverVy: number;
  meteor: ShootingStar | null;
  nextMeteorAt: number;
  arFilter: ArFilterMode;
  spotActive: boolean;
}

const DOME_STARS: DomeStar[] = (() => {
  const q = rng(1337);
  const palette = ['#ffffff', '#cfe4ff', '#ffe2b0', '#ffd0e6', '#c2fff0', '#fff7d6'];
  const list: DomeStar[] = [];
  for (let i = 0; i < 240; i++) {
    const u = q() * 2 - 1;
    list.push({
      ra: q() * 24,
      dec: Math.asin(u) * RAD2DEG,
      size: 0.65 + Math.pow(q(), 2.2) * 2.2,
      color: palette[(q() * palette.length) | 0],
      phase: q() * 6.28,
      speed: 0.0014 + q() * 0.003,
    });
  }
  return list;
})();

const STAR_FUN_FACTS: Record<string, string> = {
  Polaris: 'Polaris stays almost still right above Earth’s North Pole, helping travelers find North!',
  Sirius: 'Sirius is the very brightest star in our whole night sky—it shines like a sparkling diamond!',
  Arcturus: 'Arcturus is a giant golden-orange star glowing much brighter than our Sun!',
  Vega: 'Vega shines pure icy-blue and spins so fast that one day there is only 12 hours long!',
  Capella: 'Capella looks like one golden star, but it is actually two giant golden stars dancing together!',
  Altair: 'Altair spins super fast in the summer sky and glows crisp bright white!',
  Aldebaran: 'Aldebaran looks like a glowing orange eye watching over the night sky!',
  Procyon: 'Procyon is one of our nearest neighbor stars in the Milky Way galaxy!',
  Spica: 'Spica is a dazzling blue-white pair of stars orbiting very close together!',
  Antares: 'Antares is a huge red supergiant star so big it could swallow hundreds of Suns!',
  Pollux: 'Pollux is a warm amber star that even has its own giant planet orbiting it!',
  Fomalhaut: 'Fomalhaut shines alone in the southern sky surrounded by a sparkling ring of cosmic dust!',
};

const AR_FILTERS: { id: ArFilterMode; label: string }[] = [
  { id: 'classic', label: 'AR Classic' },
  { id: 'aurora', label: 'Aurora Lens' },
  { id: 'nightred', label: 'Night Vision' },
  { id: 'contrast', label: 'Sharp Sky' },
];

function formatOffsetLabel(hours: number): string {
  if (Math.abs(hours) < 0.25) return 'Now';
  const rounded = Math.round(hours);
  return rounded > 0 ? `+${rounded}h` : `${rounded}h`;
}

export function StarExplorer({
  lang,
  mascotId,
  constAnim,
  seizureSafe,
  vestibularSafe = false,
  leftHanded = false,
  hoverPan,
  onToggleHoverPan,
  explored,
  onDiscover,
  onBonusStars,
  onFactHeard,
  onSpeak,
  onPlaySfx,
}: StarExplorerProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const starCvRef = useRef<HTMLCanvasElement | null>(null);
  const artImgsRef = useRef<Partial<Record<ConstellationId, HTMLImageElement>>>({});
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sensHandlerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);
  const sensAbsHandlerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);
  const sensWatchRef = useRef<number | null>(null);

  const [camOn, setCamOn] = useState(false);
  const [sensOn, setSensOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasGPS, setHasGPS] = useState(false);
  const [timeMode, setTimeMode] = useState<SkyTimeMode>('tonight');
  const [sliderHours, setSliderHours] = useState(0);
  const [overlayMode, setOverlayMode] = useState<SkyOverlayMode>('both');
  const [showGrid, setShowGrid] = useState(false);
  const [arFilter, setArFilter] = useState<ArFilterMode>('classic');
  const [selId, setSelId] = useState<ConstellationId>('ori');
  const [factIdx, setFactIdx] = useState(0);
  const [specialFact, setSpecialFact] = useState<{ title: string; text: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>(() => personalizeText(tr(lang, 'st_m_manual'), mascotId));
  const [hudText, setHudText] = useState('S (180°) · Alt 35° · FOV 62°');
  const [lockedTarget, setLockedTarget] = useState<string | null>(null);
  const [guideText, setGuideText] = useState<string | null>(null);
  const [visText, setVisText] = useState('');
  const [moonSummary, setMoonSummary] = useState('');
  const [skyClockText, setSkyClockText] = useState('');
  const [spotTarget, setSpotTarget] = useState<ConstellationId | null>(null);
  const [spotFeedback, setSpotFeedback] = useState('');

  const skyRef = useRef<SkyRuntime>({
    lat: 40.71,
    lon: -74.01,
    az: 180,
    alt: 35,
    targetAz: 180,
    targetAlt: 35,
    animPan: false,
    fov: 62,
    timeMode: 'tonight',
    sliderHours: 0,
    customHourOffset: null,
    overlayMode: 'both',
    showGrid: false,
    camOn: false,
    sensOn: false,
    sensGotData: false,
    sensMode: 'none',
    sensRawVec: null,
    sensSmoothVec: null,
    sensAzHold: 180,
    sensLastStatus: '',
    selId: 'ori',
    hitBoxes: [],
    dragging: false,
    dragMoved: false,
    dragX: 0,
    dragY: 0,
    hoverPanOn: hoverPan,
    hoverInside: false,
    hoverVx: 0,
    hoverVy: 0,
    meteor: null,
    nextMeteorAt: performance.now() + 5500,
    arFilter: 'classic',
    spotActive: false,
  });

  useEffect(() => {
    skyRef.current.hoverPanOn = hoverPan;
  }, [hoverPan]);

  // Preload polished generated constellation artwork images for live sky blending
  useEffect(() => {
    (Object.keys(CONST_ART_URL) as ConstellationId[]).forEach((id) => {
      if (!artImgsRef.current[id]) {
        const img = new Image();
        img.src = CONST_ART_URL[id];
        artImgsRef.current[id] = img;
      }
    });
  }, []);

  const langRef = useRef(lang);
  langRef.current = lang;
  const constAnimRef = useRef(constAnim && !seizureSafe && !vestibularSafe);
  constAnimRef.current = constAnim && !seizureSafe && !vestibularSafe;

  const getSkyDate = useCallback((): Date => {
    const now = new Date();
    const s = skyRef.current;
    let base: Date;
    if (s.customHourOffset !== null) {
      base = new Date(now.getTime() + s.customHourOffset * 3600000);
    } else if (s.timeMode === 'live') {
      base = now;
    } else {
      base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), s.timeMode === 'day' ? 12 : 21, 0, 0);
    }
    if (s.sliderHours !== 0) {
      return new Date(base.getTime() + s.sliderHours * 3600000);
    }
    return base;
  }, []);

  const getConstTitle = useCallback((id: ConstellationId) => {
    const co = CONSTS.find((x) => x.id === id);
    if (!co) return '';
    return co.names[langRef.current.code] || co.names.en;
  }, []);

  const getConstSub = useCallback((id: ConstellationId) => {
    const co = CONSTS.find((x) => x.id === id);
    if (!co) return '';
    return co.subs[langRef.current.code] || co.subs.en;
  }, []);

  const getConstFacts = useCallback((id: ConstellationId) => {
    const co = CONSTS.find((x) => x.id === id);
    if (!co) return [];
    return co.facts[langRef.current.code] || co.facts.en;
  }, []);

  const updateVisibilityLabel = useCallback(
    (id: ConstellationId) => {
      const co = CONSTS.find((x) => x.id === id);
      if (!co) return;
      const dt = getSkyDate();
      const lst = lstDegFor(dt, skyRef.current.lon);
      const hz = eqToHoriz(co.ra, co.dec, skyRef.current.lat, lst);
      const altDeg = Math.round(hz.alt * RAD2DEG);
      const azDeg = Math.round(hz.az * RAD2DEG);
      setVisText(
        altDeg >= 0
          ? fmt(tr(langRef.current, 'st_vis_now'), altDeg, compassDir(azDeg))
          : tr(langRef.current, 'st_vis_low')
      );
      const mp = moonEqPhase(dt);
      setMoonSummary(`${mp.label} · ${Math.round(mp.phase * 100)}% lit`);
      setSkyClockText(
        dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
    },
    [getSkyDate]
  );

  useEffect(() => {
    updateVisibilityLabel(selId);
    if (!skyRef.current.sensOn) {
      setStatusMsg(
        personalizeText(skyRef.current.timeMode === 'day' ? tr(lang, 'st_m_day') : tr(lang, 'st_m_manual'), mascotId)
      );
    }
  }, [lang, selId, mascotId, updateVisibilityLabel]);

  useEffect(() => {
    skyRef.current.spotActive = spotTarget !== null;
  }, [spotTarget]);

  const stopARCam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tk) => tk.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    skyRef.current.camOn = false;
    setCamOn(false);
  }, []);

  const disableSkySensors = useCallback(() => {
    if (sensAbsHandlerRef.current) {
      window.removeEventListener('deviceorientationabsolute', sensAbsHandlerRef.current as EventListener, true);
      sensAbsHandlerRef.current = null;
    }
    if (sensHandlerRef.current) {
      window.removeEventListener('deviceorientation', sensHandlerRef.current, true);
      sensHandlerRef.current = null;
    }
    if (sensWatchRef.current !== null) {
      window.clearTimeout(sensWatchRef.current);
      sensWatchRef.current = null;
    }
    const s = skyRef.current;
    s.sensOn = false;
    s.sensGotData = false;
    s.sensMode = 'none';
    s.sensRawVec = null;
    s.sensSmoothVec = null;
    s.sensLastStatus = '';
    setSensOn(false);
  }, []);

  useEffect(() => {
    const getFsElement = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      return doc.fullscreenElement || doc.webkitFullscreenElement || null;
    };
    const onFsChange = () => {
      if (!getFsElement()) {
        setIsFullscreen((prev) => (prev ? false : prev));
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    const onOrientationChange = () => {
      // Gently reset smoothing buffer so landscape/portrait rotation aligns cleanly with zero drift
      skyRef.current.sensSmoothVec = null;
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('orientationchange', onOrientationChange);
    window.screen?.orientation?.addEventListener?.('change', onOrientationChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('orientationchange', onOrientationChange);
      window.screen?.orientation?.removeEventListener?.('change', onOrientationChange);
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      const el = wrapRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void }) | null;
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement;
      if (next) {
        if (el && !fsEl) {
          if (typeof el.requestFullscreen === 'function') {
            el.requestFullscreen().catch(() => {});
          } else if (typeof el.webkitRequestFullscreen === 'function') {
            try {
              const maybeP = el.webkitRequestFullscreen();
              if (maybeP && typeof maybeP.catch === 'function') maybeP.catch(() => {});
            } catch {
              // CSS fixed fullscreen overlay still fills the viewport on iPhone Safari
            }
          }
        }
      } else if (fsEl) {
        if (typeof doc.exitFullscreen === 'function') {
          doc.exitFullscreen().catch(() => {});
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          try {
            const maybeP = doc.webkitExitFullscreen();
            if (maybeP && typeof maybeP.catch === 'function') maybeP.catch(() => {});
          } catch {
            // noop
          }
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      stopARCam();
      disableSkySensors();
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      if (doc.fullscreenElement && typeof doc.exitFullscreen === 'function') {
        doc.exitFullscreen().catch(() => {});
      } else if (doc.webkitFullscreenElement && typeof doc.webkitExitFullscreen === 'function') {
        try {
          const maybeP = doc.webkitExitFullscreen();
          if (maybeP && typeof maybeP.catch === 'function') maybeP.catch(() => {});
        } catch {
          // noop
        }
      }
    };
  }, [stopARCam, disableSkySensors]);

  const toggleARCam = async () => {
    if (skyRef.current.camOn) {
      stopARCam();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatusMsg(tr(lang, 'st_m_cam_err'));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      skyRef.current.camOn = true;
      setCamOn(true);
    } catch {
      setStatusMsg(tr(lang, 'st_m_cam_err'));
      skyRef.current.camOn = false;
      setCamOn(false);
    }
  };

  const toggleSkySensors = () => {
    if (skyRef.current.sensOn) {
      disableSkySensors();
      setStatusMsg(tr(lang, 'st_m_manual'));
      return;
    }

    const updateSensorStatus = (nextMsg: string) => {
      if (skyRef.current.sensLastStatus !== nextMsg) {
        skyRef.current.sensLastStatus = nextMsg;
        setStatusMsg(nextMsg);
      }
    };

    const computeLookVec = (
      alphaDeg: number,
      betaDeg: number,
      gammaDeg: number,
      overrideHeadingDeg?: number | null
    ): [number, number, number] => {
      const a = alphaDeg * DEG2RAD;
      const b = betaDeg * DEG2RAD;
      const g = gammaDeg * DEG2RAD;
      const cZ = Math.cos(a);
      const sZ = Math.sin(a);
      const cX = Math.cos(b);
      const sX = Math.sin(b);
      const cY = Math.cos(g);
      const sY = Math.sin(g);

      // Rear-camera forward vector (-Z local) mapped through W3C Z-X'-Y'' rotation matrix
      let east = -(cZ * sY + sZ * sX * cY);
      let north = -(sZ * sY - cZ * sX * cY);
      const up = -(cX * cY);

      // On iOS Safari, override horizontal heading with calibrated webkitCompassHeading adjusted for sideways rotation
      if (typeof overrideHeadingDeg === 'number' && Number.isFinite(overrideHeadingDeg)) {
        const horizLen = Math.hypot(east, north);
        if (horizLen > 0.08) {
          const legacyOrient = (window as unknown as { orientation?: number }).orientation;
          const screenAngle =
            typeof window.screen?.orientation?.angle === 'number'
              ? window.screen.orientation.angle
              : typeof legacyOrient === 'number'
                ? legacyOrient
                : 0;
          const adjustedHeading = ((overrideHeadingDeg + screenAngle) % 360 + 360) % 360;
          const hRad = adjustedHeading * DEG2RAD;
          east = Math.sin(hRad) * horizLen;
          north = Math.cos(hRad) * horizLen;
        }
      }

      const len = Math.hypot(east, north, up) || 1;
      return [east / len, north / len, up / len];
    };

    const feedEvent = (e: DeviceOrientationEvent, source: 'absolute' | 'default') => {
      if (e.beta === null && e.alpha === null) return;
      const s = skyRef.current;
      const evt = e as DeviceOrientationEvent & {
        webkitCompassHeading?: number;
        webkitCompassAccuracy?: number;
      };
      const hasWebkitCompass =
        typeof evt.webkitCompassHeading === 'number' && Number.isFinite(evt.webkitCompassHeading);

      // Lock strictly to ONE sensor stream so Android never ping-pongs between absolute & relative!
      if (source === 'absolute' && e.alpha !== null) {
        if (s.sensMode !== 'absolute') {
          s.sensMode = 'absolute';
          s.sensSmoothVec = null;
          if (sensHandlerRef.current) {
            window.removeEventListener('deviceorientation', sensHandlerRef.current, true);
            sensHandlerRef.current = null;
          }
        }
      } else if (source === 'default') {
        if (s.sensMode === 'absolute') return;
        if (hasWebkitCompass) {
          if (s.sensMode !== 'webkit') {
            s.sensMode = 'webkit';
            s.sensSmoothVec = null;
          }
        } else if (e.absolute === true && e.alpha !== null) {
          s.sensMode = 'absolute';
        } else if (s.sensMode === 'none') {
          s.sensMode = 'relative';
        }
      }

      s.sensGotData = true;
      const alpha = e.alpha ?? 0;
      const beta = e.beta ?? 90;
      const gamma = e.gamma ?? 0;
      const vec = computeLookVec(
        alpha,
        beta,
        gamma,
        hasWebkitCompass ? evt.webkitCompassHeading : null
      );
      s.sensRawVec = vec;
      if (!s.sensSmoothVec) {
        s.sensSmoothVec = [...vec];
        s.sensAzHold = ((Math.atan2(vec[0], vec[1]) * RAD2DEG) + 360) % 360;
      }

      let warn = '';
      if (hasWebkitCompass && typeof evt.webkitCompassAccuracy === 'number') {
        if (evt.webkitCompassAccuracy < 0 || evt.webkitCompassAccuracy > 30) {
          warn = tr(langRef.current, 'st_m_sens_cal');
        }
      } else if (s.sensMode === 'relative') {
        warn = tr(langRef.current, 'st_m_sens_rel');
      }
      if (s.alt < -15) {
        warn = tr(langRef.current, 'st_m_look_down');
      }
      updateSensorStatus(warn || tr(langRef.current, 'st_m_sens_active'));
    };

    const onAbsOrient = (e: Event) => feedEvent(e as DeviceOrientationEvent, 'absolute');
    const onDefOrient = (e: DeviceOrientationEvent) => feedEvent(e, 'default');

    const beginListen = () => {
      const s = skyRef.current;
      s.sensGotData = false;
      s.sensMode = 'none';
      s.sensRawVec = null;
      s.sensSmoothVec = null;
      s.sensLastStatus = '';
      sensAbsHandlerRef.current = onAbsOrient as (e: DeviceOrientationEvent) => void;
      sensHandlerRef.current = onDefOrient;
      window.addEventListener('deviceorientationabsolute', onAbsOrient, true);
      window.addEventListener('deviceorientation', onDefOrient, true);
      s.sensOn = true;
      s.animPan = false;
      setSensOn(true);
      if (sensWatchRef.current !== null) window.clearTimeout(sensWatchRef.current);
      sensWatchRef.current = window.setTimeout(() => {
        if (skyRef.current.sensOn && !skyRef.current.sensGotData) {
          disableSkySensors();
          setStatusMsg(tr(lang, 'st_m_sens_err'));
        }
      }, 1800);
    };

    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DOE.requestPermission === 'function') {
      DOE.requestPermission()
        .then((res) => (res === 'granted' ? beginListen() : setStatusMsg(tr(lang, 'st_m_sens_err'))))
        .catch(() => setStatusMsg(tr(lang, 'st_m_sens_err')));
    } else if ('DeviceOrientationEvent' in window) {
      beginListen();
    } else {
      setStatusMsg(tr(lang, 'st_m_sens_err'));
    }
  };

  const handleToggleLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        skyRef.current.lat = pos.coords.latitude;
        skyRef.current.lon = pos.coords.longitude;
        setHasGPS(true);
        updateVisibilityLabel(skyRef.current.selId);
      },
      () => setHasGPS(false),
      { timeout: 8000 }
    );
  };

  const handleCycleTime = () => {
    const order: SkyTimeMode[] = ['tonight', 'live', 'day'];
    const next = order[(order.indexOf(timeMode) + 1) % order.length];
    skyRef.current.timeMode = next;
    skyRef.current.customHourOffset = null;
    skyRef.current.sliderHours = 0;
    setSliderHours(0);
    setTimeMode(next);
    updateVisibilityLabel(selId);
    if (!skyRef.current.sensOn) {
      setStatusMsg(personalizeText(next === 'day' ? tr(lang, 'st_m_day') : tr(lang, 'st_m_manual'), mascotId));
    }
  };

  const handleCycleOverlay = () => {
    const order: SkyOverlayMode[] = ['both', 'lines', 'art'];
    const next = order[(order.indexOf(overlayMode) + 1) % order.length];
    skyRef.current.overlayMode = next;
    setOverlayMode(next);
  };

  const handleCycleArFilter = () => {
    const idx = AR_FILTERS.findIndex((f) => f.id === arFilter);
    const next = AR_FILTERS[(idx + 1) % AR_FILTERS.length].id;
    skyRef.current.arFilter = next;
    setArFilter(next);
  };

  const selectConstellation = useCallback(
    (id: ConstellationId, speakNow: boolean) => {
      skyRef.current.selId = id;
      setSelId(id);
      setFactIdx(0);
      setSpecialFact(null);
      const isFirst = !explored.includes(id);
      onDiscover(id, isFirst);
      if (isFirst) onPlaySfx('celesta');
      else if (speakNow) onPlaySfx('twinkle');
      updateVisibilityLabel(id);
      const facts = getConstFacts(id);
      if (speakNow && facts[0]) onFactHeard(facts[0]);
    },
    [explored, getConstFacts, onDiscover, onFactHeard, onPlaySfx, updateVisibilityLabel]
  );

  const handleNextFact = () => {
    setSpecialFact(null);
    const facts = getConstFacts(selId);
    if (!facts.length) return;
    const nextIdx = (factIdx + 1) % facts.length;
    setFactIdx(nextIdx);
    onPlaySfx('twinkle');
    onFactHeard(facts[nextIdx]);
  };

  const handleAimSelected = () => {
    const co = CONSTS.find((x) => x.id === selId);
    if (!co) return;
    if (skyRef.current.sensOn) disableSkySensors();

    let dt = getSkyDate();
    let lst = lstDegFor(dt, skyRef.current.lon);
    let hz = eqToHoriz(co.ra, co.dec, skyRef.current.lat, lst);

    if (hz.alt * RAD2DEG < 10) {
      const targetLst = (((co.ra * 15) % 360) + 360) % 360;
      const curLst = lstDegFor(new Date(), skyRef.current.lon);
      let diffDeg = (((targetLst - curLst) % 360) + 360) % 360;
      if (diffDeg > 180) diffDeg -= 360;
      skyRef.current.customHourOffset = diffDeg / 15.041;
      skyRef.current.sliderHours = 0;
      setSliderHours(0);
      dt = getSkyDate();
      lst = lstDegFor(dt, skyRef.current.lon);
      hz = eqToHoriz(co.ra, co.dec, skyRef.current.lat, lst);
      setStatusMsg(`${getConstTitle(selId)} · ${tr(lang, 'st_m_manual')}`);
    }

    skyRef.current.targetAz = (((hz.az * RAD2DEG) % 360) + 360) % 360;
    skyRef.current.targetAlt = Math.max(5, Math.min(82, hz.alt * RAD2DEG));
    skyRef.current.animPan = true;
    onPlaySfx('comet');
    updateVisibilityLabel(selId);
  };

  const handleAimMoon = () => {
    if (skyRef.current.sensOn) disableSkySensors();
    const dt = getSkyDate();
    const lst = lstDegFor(dt, skyRef.current.lon);
    const mp = moonEqPhase(dt);
    const hz = eqToHoriz(mp.ra, mp.dec, skyRef.current.lat, lst);
    skyRef.current.targetAz = (((hz.az * RAD2DEG) % 360) + 360) % 360;
    skyRef.current.targetAlt = Math.max(5, Math.min(82, hz.alt * RAD2DEG));
    skyRef.current.animPan = true;
    onPlaySfx('chime');
    const msg = `The Moon is in its ${mp.label} phase right now (${Math.round(mp.phase * 100)}% lit by the Sun)!`;
    setSpecialFact({ title: mp.label, text: msg });
    onFactHeard(msg);
  };

  const handleTurnTo = (az: number, alt = 32) => {
    if (skyRef.current.sensOn) disableSkySensors();
    skyRef.current.targetAz = ((az % 360) + 360) % 360;
    skyRef.current.targetAlt = alt;
    skyRef.current.animPan = true;
    onPlaySfx('twinkle');
  };

  const handleQuickJump = (value: string) => {
    if (!value) return;
    const [kind, id] = value.split(':');
    if (kind === 'moon') {
      handleAimMoon();
      return;
    }
    if (kind === 'const') {
      const cid = id as ConstellationId;
      selectConstellation(cid, true);
      const co = CONSTS.find((x) => x.id === cid);
      if (co) {
        if (skyRef.current.sensOn) disableSkySensors();
        let dt = getSkyDate();
        let lst = lstDegFor(dt, skyRef.current.lon);
        let hz = eqToHoriz(co.ra, co.dec, skyRef.current.lat, lst);
        if (hz.alt * RAD2DEG < 10) {
          const targetLst = (((co.ra * 15) % 360) + 360) % 360;
          const curLst = lstDegFor(new Date(), skyRef.current.lon);
          let diffDeg = (((targetLst - curLst) % 360) + 360) % 360;
          if (diffDeg > 180) diffDeg -= 360;
          skyRef.current.customHourOffset = diffDeg / 15.041;
          skyRef.current.sliderHours = 0;
          setSliderHours(0);
          dt = getSkyDate();
          lst = lstDegFor(dt, skyRef.current.lon);
          hz = eqToHoriz(co.ra, co.dec, skyRef.current.lat, lst);
        }
        skyRef.current.targetAz = (((hz.az * RAD2DEG) % 360) + 360) % 360;
        skyRef.current.targetAlt = Math.max(8, Math.min(82, hz.alt * RAD2DEG));
        skyRef.current.animPan = true;
        onPlaySfx('comet');
      }
      return;
    }
    if (kind === 'planet') {
      const dt = getSkyDate();
      const lst = lstDegFor(dt, skyRef.current.lon);
      const pl = getVisiblePlanets(dt).find((x) => x.id === id);
      if (pl) {
        if (skyRef.current.sensOn) disableSkySensors();
        const hz = eqToHoriz(pl.ra, pl.dec, skyRef.current.lat, lst);
        skyRef.current.targetAz = (((hz.az * RAD2DEG) % 360) + 360) % 360;
        skyRef.current.targetAlt = Math.max(5, Math.min(82, hz.alt * RAD2DEG));
        skyRef.current.animPan = true;
        setSpecialFact({ title: `Planet ${pl.name}`, text: pl.fact });
        onFactHeard(pl.fact);
        onPlaySfx('chime');
      }
      return;
    }
    if (kind === 'dso') {
      const dso = DEEP_SKY.find((x) => x.id === id);
      if (dso) {
        if (skyRef.current.sensOn) disableSkySensors();
        const dt = getSkyDate();
        const lst = lstDegFor(dt, skyRef.current.lon);
        const hz = eqToHoriz(dso.ra, dso.dec, skyRef.current.lat, lst);
        skyRef.current.targetAz = (((hz.az * RAD2DEG) % 360) + 360) % 360;
        skyRef.current.targetAlt = Math.max(5, Math.min(82, hz.alt * RAD2DEG));
        skyRef.current.animPan = true;
        const fact = dso.facts[langRef.current.code] || dso.facts.en;
        setSpecialFact({ title: dso.names[langRef.current.code] || dso.names.en, text: fact });
        onFactHeard(fact);
        onPlaySfx('celesta');
      }
      return;
    }
    if (kind === 'star') {
      const bs = BG_STARS.find((x) => x[3] === id);
      if (bs) {
        if (skyRef.current.sensOn) disableSkySensors();
        const dt = getSkyDate();
        const lst = lstDegFor(dt, skyRef.current.lon);
        const hz = eqToHoriz(bs[0], bs[1], skyRef.current.lat, lst);
        skyRef.current.targetAz = (((hz.az * RAD2DEG) % 360) + 360) % 360;
        skyRef.current.targetAlt = Math.max(5, Math.min(82, hz.alt * RAD2DEG));
        skyRef.current.animPan = true;
        const fact = STAR_FUN_FACTS[bs[3]] || `${bs[3]} is one of the brightest stars in our sky!`;
        setSpecialFact({ title: bs[3], text: fact });
        onFactHeard(fact);
        onPlaySfx('twinkle');
      }
    }
  };

  const toggleSpotChallenge = () => {
    if (spotTarget) {
      setSpotTarget(null);
      setSpotFeedback('');
      return;
    }
    const pool = CONSTS.map((c) => c.id);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSpotTarget(pick);
    const nm = getConstTitle(pick);
    setSpotFeedback(`Labels hidden! Tap ${nm} in the sky for +5 bonus stars!`);
    onSpeak(`Spot It Challenge! Find ${nm} in the sky with labels hidden for five bonus stars.`);
    onPlaySfx('comet');
  };

  // Main real-time Night Sky + Free AR Observatory HUD renderer
  useEffect(() => {
    let raf = 0;
    let lastHud = '';
    let lastGuide: string | null = null;
    let lastLock: string | null = null;
    let lastHudTick = 0;

    const render = (t: number) => {
      const cv = starCvRef.current;
      const wrap = wrapRef.current;
      const s = skyRef.current;
      const animC = constAnimRef.current;

      if (cv && wrap) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const W = wrap.clientWidth || 340;
        const H = wrap.clientHeight || 340;
        const pw = Math.round(W * dpr);
        const ph = Math.round(H * dpr);
        if (cv.width !== pw || cv.height !== ph) {
          cv.width = pw;
          cv.height = ph;
        }
        const c = cv.getContext('2d');
        if (c) {
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          c.clearRect(0, 0, W, H);

          // 1) PC Hover-to-Pan effortless steering (no click needed!)
          if (s.hoverPanOn && s.hoverInside && !s.dragging && !s.sensOn) {
            if (Math.abs(s.hoverVx) > 0.01 || Math.abs(s.hoverVy) > 0.01) {
              s.animPan = false;
              s.az = (s.az + s.hoverVx * 0.9 + 360) % 360;
              s.alt = Math.max(-15, Math.min(88, s.alt - s.hoverVy * 0.7));
            }
          }

          // 1b) Rock-steady adaptive 3D-vector smoothing for phone sky sensors
          if (s.sensOn && s.sensRawVec && s.sensSmoothVec && !s.dragging) {
            const rv = s.sensRawVec;
            const sv = s.sensSmoothVec;
            const dot = Math.max(-1, Math.min(1, rv[0] * sv[0] + rv[1] * sv[1] + rv[2] * sv[2]));
            const errDeg = Math.acos(dot) * RAD2DEG;

            // Deadzone suppresses micro hand-tremor & magnetometer jitter when holding still
            if (errDeg > 0.35) {
              // Adaptive responsiveness: ultra-steady for small tremor, crisp when panning across sky
              const gain =
                errDeg < 2.5
                  ? 0.045
                  : errDeg < 10
                    ? 0.045 + ((errDeg - 2.5) / 7.5) * 0.135
                    : Math.min(0.32, 0.18 + ((errDeg - 10) / 30) * 0.14);
              const nx = sv[0] + (rv[0] - sv[0]) * gain;
              const ny = sv[1] + (rv[1] - sv[1]) * gain;
              const nz = sv[2] + (rv[2] - sv[2]) * gain;
              const nLen = Math.hypot(nx, ny, nz) || 1;
              sv[0] = nx / nLen;
              sv[1] = ny / nLen;
              sv[2] = nz / nLen;
            }

            const horiz = Math.hypot(sv[0], sv[1]);
            const rawAlt = Math.asin(Math.max(-1, Math.min(1, sv[2]))) * RAD2DEG;
            // Freeze azimuth smoothly near straight-up zenith so compass never spins wildly
            if (horiz > 0.14) {
              const targetAz = ((Math.atan2(sv[0], sv[1]) * RAD2DEG) + 360) % 360;
              const dHold = ((targetAz - s.sensAzHold + 540) % 360) - 180;
              const azBlend = Math.min(1, (horiz - 0.14) / 0.2);
              s.sensAzHold = (s.sensAzHold + dHold * azBlend + 360) % 360;
            }
            s.az = s.sensAzHold;
            s.alt = Math.max(-30, Math.min(89, rawAlt));
          }

          // Smooth auto-pan to target
          if (s.animPan) {
            const daz = ((s.targetAz - s.az + 540) % 360) - 180;
            const dalt = s.targetAlt - s.alt;
            const step = animC ? 0.16 : 1;
            s.az = (s.az + daz * step + 360) % 360;
            s.alt += dalt * step;
            if (Math.abs(daz) < 0.35 && Math.abs(dalt) < 0.35) {
              s.az = s.targetAz;
              s.alt = s.targetAlt;
              s.animPan = false;
            }
          }

          const dt = getSkyDate();
          const lst = lstDegFor(dt, s.lon);
          const sEq = sunEq(dt);
          const sunHz = eqToHoriz(sEq.ra, sEq.dec, s.lat, lst);
          const isDay = sunHz.alt > 0.02;
          const isTwilight = sunHz.alt > -0.18 && sunHz.alt <= 0.02;

          // Atmosphere Gradient
          if (!s.camOn) {
            const g = c.createLinearGradient(0, 0, 0, H);
            if (s.arFilter === 'nightred') {
              g.addColorStop(0, '#120306');
              g.addColorStop(0.6, '#26070d');
              g.addColorStop(1, '#3d0c14');
            } else if (isDay) {
              g.addColorStop(0, '#13448c');
              g.addColorStop(0.55, '#3b82c8');
              g.addColorStop(1, '#96cbf0');
            } else if (isTwilight) {
              g.addColorStop(0, '#091133');
              g.addColorStop(0.5, '#2b245e');
              g.addColorStop(0.82, '#8b4b72');
              g.addColorStop(1, '#f29f6d');
            } else {
              g.addColorStop(0, '#020410');
              g.addColorStop(0.45, '#091030');
              g.addColorStop(0.78, '#13164a');
              g.addColorStop(1, '#1f1e56');
            }
            c.fillStyle = g;
            c.fillRect(0, 0, W, H);
          } else if (s.arFilter === 'nightred') {
            c.fillStyle = 'rgba(110, 12, 18, 0.34)';
            c.fillRect(0, 0, W, H);
          }

          const vAlt = s.alt * DEG2RAD;
          const vAz = s.az * DEG2RAD;
          const focal = H / 2 / Math.tan(s.fov * 0.5 * DEG2RAD);

          // Milky Way arc
          if (!isDay || !s.camOn) {
            const mwAlpha = isDay ? 0.08 : isTwilight ? 0.16 : 0.3;
            c.save();
            c.globalCompositeOperation = 'screen';
            MILKY_WAY_ARC.forEach(([ra, dec], idx) => {
              const hz = eqToHoriz(ra, dec, s.lat, lst);
              if (hz.alt < -0.25) return;
              const p = projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal);
              if (!p || p.x < -140 || p.x > W + 140 || p.y < -140 || p.y > H + 140) return;
              const r = 98 * (focal / 320);
              const mg = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, r);
              const warm = idx % 4 === 0;
              mg.addColorStop(0, warm ? `rgba(180,130,255,${mwAlpha * 0.55})` : `rgba(110,165,255,${mwAlpha * 0.45})`);
              mg.addColorStop(0.55, `rgba(90,120,210,${mwAlpha * 0.18})`);
              mg.addColorStop(1, 'rgba(0,0,0,0)');
              c.fillStyle = mg;
              c.beginPath();
              c.arc(p.x, p.y, r, 0, 6.3);
              c.fill();
            });
            c.restore();
          }

          // Optional Alt/Az Grid
          if (s.showGrid) {
            c.strokeStyle = 'rgba(140,185,255,0.22)';
            c.lineWidth = 1;
            [15, 30, 45, 60, 75].forEach((altDeg) => {
              c.beginPath();
              let started = false;
              for (let a = 0; a <= 360; a += 10) {
                const gp = projectPoint(altDeg * DEG2RAD, a * DEG2RAD, vAlt, vAz, W, H, focal);
                if (gp) {
                  if (!started) {
                    c.moveTo(gp.x, gp.y);
                    started = true;
                  } else c.lineTo(gp.x, gp.y);
                } else started = false;
              }
              c.stroke();
            });
            for (let a = 0; a < 360; a += 45) {
              c.beginPath();
              let started = false;
              for (let altDeg = 0; altDeg <= 85; altDeg += 5) {
                const gp = projectPoint(altDeg * DEG2RAD, a * DEG2RAD, vAlt, vAz, W, H, focal);
                if (gp) {
                  if (!started) {
                    c.moveTo(gp.x, gp.y);
                    started = true;
                  } else c.lineTo(gp.x, gp.y);
                } else started = false;
              }
              c.stroke();
            }

            // Subtle dashed golden Ecliptic Plane arc (Sun, Moon & Planet highway!)
            c.save();
            c.strokeStyle = 'rgba(255,208,110,0.38)';
            c.lineWidth = 1.4;
            c.setLineDash([6, 6]);
            c.beginPath();
            let ecStarted = false;
            ECLIPTIC_ARC.forEach(([ra, dec]) => {
              const hz = eqToHoriz(ra, dec, s.lat, lst);
              const gp = hz.alt > -0.1 ? projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal) : null;
              if (gp) {
                if (!ecStarted) {
                  c.moveTo(gp.x, gp.y);
                  ecStarted = true;
                } else c.lineTo(gp.x, gp.y);
              } else ecStarted = false;
            });
            c.stroke();
            c.restore();
          }

          // Spectral Dome Stars
          const starVis = isDay ? 0.25 : isTwilight ? 0.65 : 1;
          DOME_STARS.forEach((ds) => {
            const hz = eqToHoriz(ds.ra, ds.dec, s.lat, lst);
            if (hz.alt < -0.05) return;
            const p = projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal);
            if (!p || p.x < -8 || p.x > W + 8 || p.y < -8 || p.y > H + 8) return;
            const twinkle = animC ? 0.58 + 0.42 * Math.sin(t * ds.speed + ds.phase) : 0.85;
            c.globalAlpha = twinkle * starVis;
            c.fillStyle = ds.color;
            c.beginPath();
            c.arc(p.x, p.y, ds.size, 0, 6.3);
            c.fill();
          });
          c.globalAlpha = 1;

          // Gentle Shooting Star (skipped in seizure-safe mode!)
          if (animC && !isDay) {
            if (!s.meteor && t > s.nextMeteorAt) {
              s.meteor = {
                startAz: (s.az + (Math.random() - 0.5) * 60 + 360) % 360,
                startAlt: 32 + Math.random() * 35,
                dAz: (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 14),
                dAlt: -10 - Math.random() * 10,
                born: t,
                life: 1150,
              };
            }
            if (s.meteor) {
              const pAge = (t - s.meteor.born) / s.meteor.life;
              if (pAge >= 1) {
                s.meteor = null;
                s.nextMeteorAt = t + 5500 + Math.random() * 7000;
              } else {
                const head = projectPoint(
                  (s.meteor.startAlt + s.meteor.dAlt * pAge) * DEG2RAD,
                  (s.meteor.startAz + s.meteor.dAz * pAge) * DEG2RAD,
                  vAlt, vAz, W, H, focal
                );
                const tail = projectPoint(
                  (s.meteor.startAlt + s.meteor.dAlt * Math.max(0, pAge - 0.22)) * DEG2RAD,
                  (s.meteor.startAz + s.meteor.dAz * Math.max(0, pAge - 0.22)) * DEG2RAD,
                  vAlt, vAz, W, H, focal
                );
                if (head && tail) {
                  const mg = c.createLinearGradient(tail.x, tail.y, head.x, head.y);
                  const a = Math.sin(pAge * Math.PI);
                  mg.addColorStop(0, 'rgba(255,255,255,0)');
                  mg.addColorStop(1, `rgba(255,245,205,${a * 0.95})`);
                  c.strokeStyle = mg;
                  c.lineWidth = 2.4;
                  c.beginPath();
                  c.moveTo(tail.x, tail.y);
                  c.lineTo(head.x, head.y);
                  c.stroke();
                }
              }
            }
          }

          // Sun & Moon
          if (sunHz.alt > -0.08) {
            const sp = projectPoint(sunHz.alt, sunHz.az, vAlt, vAz, W, H, focal);
            if (sp) {
              const sg = c.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, 38);
              sg.addColorStop(0, 'rgba(255,250,210,1)');
              sg.addColorStop(0.45, 'rgba(255,205,95,0.55)');
              sg.addColorStop(1, 'rgba(255,200,80,0)');
              c.fillStyle = sg;
              c.beginPath();
              c.arc(sp.x, sp.y, 38, 0, 6.3);
              c.fill();
            }
          }

          const mp = moonEqPhase(dt);
          const moonHz = eqToHoriz(mp.ra, mp.dec, s.lat, lst);
          s.hitBoxes = [];
          if (moonHz.alt > -0.08) {
            const mpProj = projectPoint(moonHz.alt, moonHz.az, vAlt, vAz, W, H, focal);
            if (mpProj && mpProj.x > -30 && mpProj.x < W + 30 && mpProj.y > -30 && mpProj.y < H + 30) {
              const mr = 15;
              const mg = c.createRadialGradient(mpProj.x, mpProj.y, 2, mpProj.x, mpProj.y, mr * 2.5);
              mg.addColorStop(0, 'rgba(255,250,220,0.45)');
              mg.addColorStop(1, 'rgba(255,250,220,0)');
              c.fillStyle = mg;
              c.beginPath();
              c.arc(mpProj.x, mpProj.y, mr * 2.5, 0, 6.3);
              c.fill();
              c.fillStyle = '#fdf8e2';
              c.beginPath();
              c.arc(mpProj.x, mpProj.y, mr, 0, 6.3);
              c.fill();
              if (mp.phase < 0.92) {
                c.fillStyle = 'rgba(10,16,44,0.8)';
                c.beginPath();
                c.arc(mpProj.x + (1 - mp.phase) * mr * 0.85, mpProj.y, mr * 0.95, 0, 6.3);
                c.fill();
              }
              c.font = '600 12px Fredoka, sans-serif';
              c.textAlign = 'center';
              c.fillStyle = '#fff5cf';
              c.fillText('Moon', mpProj.x, mpProj.y + mr + 14);
              s.hitBoxes.push({
                kind: 'moon',
                id: 'moon',
                x: mpProj.x,
                y: mpProj.y,
                label: mp.label,
                fact: `The Moon is in its ${mp.label} phase right now (${Math.round(mp.phase * 100)}% lit by the Sun)!`,
              });
            }
          }

          // Deep-Sky Objects
          DEEP_SKY.forEach((dso) => {
            const hz = eqToHoriz(dso.ra, dso.dec, s.lat, lst);
            if (hz.alt < -0.05) return;
            const p = projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal);
            if (!p || p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) return;
            c.save();
            c.translate(p.x, p.y);
            if (dso.kind === 'galaxy') {
              c.rotate(-0.4);
              c.scale(1.8, 0.72);
              const gg = c.createRadialGradient(0, 0, 1, 0, 0, 14);
              gg.addColorStop(0, 'rgba(255,244,210,0.92)');
              gg.addColorStop(0.5, 'rgba(255,205,130,0.35)');
              gg.addColorStop(1, 'rgba(0,0,0,0)');
              c.fillStyle = gg;
              c.beginPath();
              c.arc(0, 0, 14, 0, 6.3);
              c.fill();
            } else if (dso.kind === 'nebula') {
              const ng = c.createRadialGradient(0, 0, 1, 0, 0, 20);
              ng.addColorStop(0, dso.color);
              ng.addColorStop(0.55, `${dso.color}44`);
              ng.addColorStop(1, 'rgba(0,0,0,0)');
              c.fillStyle = ng;
              c.globalAlpha = 0.78;
              c.beginPath();
              c.arc(0, 0, 20, 0, 6.3);
              c.fill();
            } else {
              [[-5, -3], [4, -4], [-2, 4], [5, 3], [0, -1]].forEach(([sx, sy]) => {
                c.fillStyle = dso.color;
                c.beginPath();
                c.arc(sx, sy, 2.2, 0, 6.3);
                c.fill();
              });
            }
            c.restore();
            c.font = '500 11px Fredoka, sans-serif';
            c.textAlign = 'center';
            c.fillStyle = dso.color;
            const dsoName = dso.names[langRef.current.code] || dso.names.en;
            c.fillText(dsoName, p.x, p.y + 18);
            s.hitBoxes.push({
              kind: 'dso',
              id: dso.id,
              x: p.x,
              y: p.y,
              label: dsoName,
              fact: dso.facts[langRef.current.code] || dso.facts.en,
            });
          });

          // Live Solar System Planets (Venus, Mars, Jupiter, Saturn with rings!)
          getVisiblePlanets(dt).forEach((pl) => {
            const hz = eqToHoriz(pl.ra, pl.dec, s.lat, lst);
            if (hz.alt < -0.05) return;
            const p = projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal);
            if (!p || p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) return;

            const glow = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, pl.radius * 3.1);
            glow.addColorStop(0, pl.color);
            glow.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = glow;
            c.beginPath();
            c.arc(p.x, p.y, pl.radius * 3.1, 0, 6.3);
            c.fill();

            if (pl.ring) {
              c.save();
              c.translate(p.x, p.y);
              c.rotate(-0.35);
              c.strokeStyle = 'rgba(246,223,157,0.85)';
              c.lineWidth = 2;
              c.beginPath();
              c.ellipse(0, 0, pl.radius * 2.15, pl.radius * 0.65, 0, 0, Math.PI * 2);
              c.stroke();
              c.restore();
            }

            c.fillStyle = pl.color;
            c.beginPath();
            c.arc(p.x, p.y, pl.radius, 0, 6.3);
            c.fill();
            c.font = '600 11px Fredoka, sans-serif';
            c.textAlign = 'center';
            c.fillStyle = pl.color;
            c.fillText(pl.name, p.x, p.y + pl.radius + 13);

            s.hitBoxes.push({
              kind: 'planet',
              id: pl.id,
              x: p.x,
              y: p.y,
              label: pl.name,
              fact: pl.fact,
            });
          });

          // Bright Reference Stars (with crisp 4-point diffraction spikes on mag < 1.0!)
          BG_STARS.forEach((bs) => {
            const hz = eqToHoriz(bs[0], bs[1], s.lat, lst);
            if (hz.alt < -0.1) return;
            const p = projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal);
            if (!p || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) return;
            const col = bs[4] || '#fff8e0';
            const r = Math.max(2.1, 4.4 - bs[2] * 0.72);
            const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.4);
            g.addColorStop(0, col);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g;
            c.beginPath();
            c.arc(p.x, p.y, r * 3.4, 0, 6.3);
            c.fill();

            if (bs[2] < 1.0) {
              const spLen = r * 3.8;
              c.save();
              c.strokeStyle = col;
              c.globalAlpha = 0.58;
              c.lineWidth = 1.1;
              c.beginPath();
              c.moveTo(p.x - spLen, p.y);
              c.lineTo(p.x + spLen, p.y);
              c.moveTo(p.x, p.y - spLen);
              c.lineTo(p.x, p.y + spLen);
              c.stroke();
              c.restore();
            }

            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(p.x, p.y, r * 0.85, 0, 6.3);
            c.fill();
            c.fillStyle = 'rgba(225,236,255,0.86)';
            c.font = '12px Fredoka, sans-serif';
            c.textAlign = 'center';
            c.fillText(bs[3], p.x, p.y - 10);
            s.hitBoxes.push({
              kind: 'star',
              id: bs[3],
              x: p.x,
              y: p.y,
              label: bs[3],
              fact: STAR_FUN_FACTS[bs[3]] || `${bs[3]} is one of the brightest stars visible from Earth!`,
            });
          });

          // Constellations with Polished Storybook Illustration Blending!
          let selCenter: { cp: { x: number; y: number } | null; hz: { alt: number; az: number } } | null = null;
          let selTitle = '';
          const ov = s.overlayMode;

          CONSTS.forEach((co) => {
            const pts = co.stars.map((st) => {
              const hz = eqToHoriz(st[0], st[1], s.lat, lst);
              return { p: projectPoint(hz.alt, hz.az, vAlt, vAz, W, H, focal), mag: st[2], name: st[3], hz };
            });
            const isSel = s.selId === co.id;
            const chz = eqToHoriz(co.ra, co.dec, s.lat, lst);
            const cp = projectPoint(chz.alt, chz.az, vAlt, vAz, W, H, focal);
            if (isSel) {
              selCenter = { cp, hz: chz };
              selTitle = co.names[langRef.current.code] || co.names.en;
            }

            // Screen-blended storybook illustration floating right over the constellation!
            const img = artImgsRef.current[co.id];
            if (cp && img && img.complete && img.naturalWidth > 0 && (ov === 'art' || ov === 'both')) {
              const artSize = isSel
                ? Math.min(250, Math.max(150, 190 * (62 / s.fov)))
                : Math.min(130, Math.max(85, 110 * (62 / s.fov)));
              c.save();
              c.globalCompositeOperation = 'screen';
              c.globalAlpha = isSel ? (ov === 'art' ? 0.96 : 0.72) : ov === 'art' ? 0.45 : 0.24;
              c.drawImage(img, cp.x - artSize / 2, cp.y - artSize / 2, artSize, artSize);
              c.restore();
            }

            if (ov === 'lines' || ov === 'both' || !isSel) {
              c.strokeStyle = isSel ? co.color : 'rgba(185,205,255,0.48)';
              c.lineWidth = isSel ? 3 : 1.5;
              c.beginPath();
              co.lines.forEach(([i, j]) => {
                const a = pts[i].p;
                const b = pts[j].p;
                if (a && b) {
                  c.moveTo(a.x, a.y);
                  c.lineTo(b.x, b.y);
                }
              });
              c.stroke();
            }

            pts.forEach((st, idxS) => {
              if (!st.p) return;
              const pulse = animC ? 0.9 + 0.14 * Math.sin(t * 0.004 + idxS) : 1;
              const r = Math.max(2.3, (4.7 - st.mag * 0.72) * (isSel ? 1.25 : 1)) * pulse;
              const glow = c.createRadialGradient(st.p.x, st.p.y, 0, st.p.x, st.p.y, r * 3.4);
              glow.addColorStop(0, isSel ? co.color : 'rgba(255,255,255,0.85)');
              glow.addColorStop(1, 'rgba(255,255,255,0)');
              c.fillStyle = glow;
              c.beginPath();
              c.arc(st.p.x, st.p.y, r * 3.4, 0, 6.3);
              c.fill();
              c.fillStyle = '#fff';
              c.beginPath();
              c.arc(st.p.x, st.p.y, r, 0, 6.3);
              c.fill();

              if (isSel && s.fov <= 68 && st.mag < 2.6) {
                c.fillStyle = 'rgba(244,241,255,0.9)';
                c.font = '11px Fredoka, sans-serif';
                c.textAlign = 'center';
                c.fillText(st.name, st.p.x, st.p.y - r - 6);
              }
              if (st.p.x > 0 && st.p.x < W && st.p.y > 0 && st.p.y < H) {
                s.hitBoxes.push({ kind: 'const', id: co.id, x: st.p.x, y: st.p.y });
              }
            });

            if (cp && cp.x > -30 && cp.x < W + 30 && cp.y > -10 && cp.y < H + 10) {
              if (!s.spotActive) {
                const nm = co.names[langRef.current.code] || co.names.en;
                c.font = '600 14px Fredoka, sans-serif';
                c.textAlign = 'center';
                const tw = c.measureText(nm).width + 16;
                c.fillStyle = isSel ? 'rgba(255,192,96,0.94)' : 'rgba(12,18,48,0.74)';
                c.beginPath();
                if (c.roundRect) c.roundRect(cp.x - tw / 2, cp.y - 12, tw, 24, 10);
                else c.rect(cp.x - tw / 2, cp.y - 12, tw, 24);
                c.fill();
                c.fillStyle = isSel ? '#2b2140' : '#e8ecff';
                c.fillText(nm, cp.x, cp.y + 5);
              }
              s.hitBoxes.push({ kind: 'const', id: co.id, x: cp.x, y: cp.y });
            }
          });

          // Horizon Silhouette (when camera is off)
          if (!s.camOn) {
            const hpCenter = projectPoint(0, vAz, vAlt, vAz, W, H, focal);
            const hY = hpCenter ? hpCenter.y : H + 60;
            if (hY < H + 20) {
              c.save();
              c.fillStyle = s.arFilter === 'nightred' ? '#1c0508' : isDay ? '#2d5746' : '#060a1e';
              c.beginPath();
              c.moveTo(0, H);
              c.lineTo(0, hY + 12);
              for (let x = 0; x <= W; x += 18) {
                const wave = Math.sin((x + s.az * 6) * 0.012) * 14 + Math.cos((x + s.az * 3) * 0.028) * 6;
                c.lineTo(x, Math.min(H, hY + 10 + wave));
              }
              c.lineTo(W, H);
              c.closePath();
              c.fill();
              c.strokeStyle = isDay ? 'rgba(255,255,255,0.28)' : 'rgba(111,240,180,0.45)';
              c.lineWidth = 1.6;
              c.beginPath();
              for (let a = 0; a <= 360; a += 6) {
                const hp = projectPoint(0, a * DEG2RAD, vAlt, vAz, W, H, focal);
                if (hp) {
                  if (a === 0) c.moveTo(hp.x, hp.y);
                  else c.lineTo(hp.x, hp.y);
                }
              }
              c.stroke();
              c.restore();
            }
          }

          // === COOL FREE AR OBSERVATORY HUD OVERLAY ===
          // Check if center reticle is locked near a star target
          let lockName: string | null = null;
          let lockDist = 66;
          for (const hb of s.hitBoxes) {
            const d = Math.hypot(hb.x - W / 2, hb.y - H / 2);
            if (d < lockDist) {
              lockDist = d;
              if (hb.kind === 'const') {
                const co = CONSTS.find((x) => x.id === hb.id);
                lockName = co ? co.names[langRef.current.code] || co.names.en : null;
              } else {
                lockName = hb.label || null;
              }
            }
          }

          const hudCol = lockName ? '#ffc060' : s.arFilter === 'nightred' ? '#ff7b7b' : '#6ff0b4';

          // Scrolling Compass Tape along the top edge
          const tapeY = 26;
          c.save();
          c.fillStyle = 'rgba(7,11,28,0.52)';
          c.beginPath();
          if (c.roundRect) c.roundRect(W / 2 - 115, 8, 230, 30, 12);
          else c.rect(W / 2 - 115, 8, 230, 30);
          c.fill();
          c.font = '600 11px Fredoka, sans-serif';
          c.textAlign = 'center';
          for (let degOff = -50; degOff <= 50; degOff += 15) {
            const deg = ((Math.round(s.az / 15) * 15 + degOff) % 360 + 360) % 360;
            const dDiff = ((deg - s.az + 540) % 360) - 180;
            if (Math.abs(dDiff) > 52) continue;
            const tx = W / 2 + dDiff * 2.1;
            const isCard = deg % 45 === 0;
            c.fillStyle = deg === 0 ? '#ffc060' : isCard ? '#6ff0b4' : 'rgba(220,230,255,0.55)';
            c.fillRect(tx - 0.5, isCard ? tapeY - 12 : tapeY - 7, 1, isCard ? 8 : 5);
            if (isCard) c.fillText(compassDir(deg), tx, tapeY + 6);
          }
          // Center heading triangle
          c.fillStyle = '#ffc060';
          c.beginPath();
          c.moveTo(W / 2, 12);
          c.lineTo(W / 2 - 4, 6);
          c.lineTo(W / 2 + 4, 6);
          c.closePath();
          c.fill();
          c.restore();

          // Sleek Corner Brackets + Magnetic Center Targeting Reticle
          const cx = W / 2;
          const cy = H / 2;
          c.save();
          c.strokeStyle = hudCol;
          c.globalAlpha = s.camOn ? 0.88 : 0.45;
          c.lineWidth = lockName ? 2.4 : 1.5;

          // Center circle ticks
          const cr = lockName ? 28 : 22;
          c.beginPath();
          c.arc(cx, cy, cr, 0, Math.PI * 0.35);
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, cr, Math.PI * 0.5, Math.PI * 0.85);
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, cr, Math.PI, Math.PI * 1.35);
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, cr, Math.PI * 1.5, Math.PI * 1.85);
          c.stroke();
          c.fillStyle = hudCol;
          c.beginPath();
          c.arc(cx, cy, 2.2, 0, 6.3);
          c.fill();

          // Outer AR frame corners when camera active
          if (s.camOn) {
            const pad = 16;
            const len = 24;
            c.lineWidth = 2.6;
            [
              [pad, pad, 1, 1],
              [W - pad, pad, -1, 1],
              [pad, H - pad, 1, -1],
              [W - pad, H - pad, -1, -1],
            ].forEach(([bx, by, dx, dy]) => {
              c.beginPath();
              c.moveTo(bx + dx * len, by);
              c.lineTo(bx, by);
              c.lineTo(bx, by + dy * len);
              c.stroke();
            });
          }

          // Mini 360° Sky Radar Dome (top-right)
          const rr = 30;
          const rx = W - rr - 14;
          const ry = rr + 14;
          c.globalAlpha = 0.82;
          c.fillStyle = 'rgba(7,11,28,0.68)';
          c.beginPath();
          c.arc(rx, ry, rr, 0, 6.3);
          c.fill();
          c.strokeStyle = 'rgba(185,192,230,0.45)';
          c.lineWidth = 1.2;
          c.stroke();
          c.beginPath();
          c.arc(rx, ry, rr * 0.5, 0, 6.3);
          c.stroke();
          // Radar sweep cone showing current view direction
          const radAng = (s.az - 90) * DEG2RAD;
          c.fillStyle = 'rgba(111,240,180,0.18)';
          c.beginPath();
          c.moveTo(rx, ry);
          c.arc(rx, ry, rr, radAng - 0.35, radAng + 0.35);
          c.closePath();
          c.fill();
          // Dots for all 7 constellations
          CONSTS.forEach((co) => {
            const hz = eqToHoriz(co.ra, co.dec, s.lat, lst);
            if (hz.alt < -0.05) return;
            const dRad = (1 - Math.max(0, Math.min(90, hz.alt * RAD2DEG)) / 90) * (rr - 4);
            const ang = (hz.az * RAD2DEG - 90) * DEG2RAD;
            c.fillStyle = co.id === s.selId ? '#ffc060' : '#7fd4ff';
            c.beginPath();
            c.arc(rx + Math.cos(ang) * dRad, ry + Math.sin(ang) * dRad, co.id === s.selId ? 3.2 : 1.9, 0, 6.3);
            c.fill();
          });
          c.restore();

          // Left-edge Altitude Ladder ticks
          c.save();
          c.globalAlpha = 0.55;
          c.fillStyle = '#e8ecff';
          c.font = '500 10px Fredoka, sans-serif';
          c.textAlign = 'left';
          for (let a = 0; a <= 90; a += 15) {
            const dAlt = a - s.alt;
            if (Math.abs(dAlt) > 30) continue;
            const ly = H / 2 - dAlt * (H / 65);
            c.fillRect(10, ly, a % 30 === 0 ? 12 : 6, 1.5);
            if (a % 30 === 0) c.fillText(`${a}°`, 25, ly + 3);
          }
          c.restore();

          // Throttled React HUD labels
          if (t - lastHudTick > 100) {
            lastHudTick = t;
            const nextHud = `${compassDir(s.az)} (${Math.round(s.az)}°) · Alt ${Math.round(s.alt)}° · FOV ${Math.round(s.fov)}°`;
            if (nextHud !== lastHud) {
              lastHud = nextHud;
              setHudText(nextHud);
            }
            if (lockName !== lastLock) {
              lastLock = lockName;
              setLockedTarget(s.spotActive ? null : lockName);
            }
            let nextGuide: string | null = null;
            if (selCenter) {
              const { cp, hz } = selCenter as {
                cp: { x: number; y: number } | null;
                hz: { alt: number; az: number };
              };
              const inBox = cp && cp.x > 20 && cp.x < W - 20 && cp.y > 20 && cp.y < H - 20;
              if (!inBox) {
                const tAz = hz.az * RAD2DEG;
                const tAlt = hz.alt * RAD2DEG;
                const dAz = ((tAz - s.az + 540) % 360) - 180;
                const dAlt = tAlt - s.alt;
                const arrow = (dAz > 12 ? ' →' : dAz < -12 ? ' ←' : '') + (dAlt > 10 ? ' ↑' : dAlt < -10 ? ' ↓' : '');
                nextGuide = tAlt < 0 ? `${selTitle} (${Math.round(tAlt)}°)` : `${selTitle}${arrow}`;
              }
            }
            if (nextGuide !== lastGuide) {
              lastGuide = nextGuide;
              setGuideText(nextGuide);
            }
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [getSkyDate]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = skyRef.current;
    s.dragging = true;
    s.dragMoved = false;
    s.dragX = e.clientX;
    s.dragY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = skyRef.current;
    const W = wrapRef.current?.clientWidth || 340;
    const H = wrapRef.current?.clientHeight || 340;

    // Classic drag on touch or mouse-down
    if (s.dragging) {
      const dx = e.clientX - s.dragX;
      const dy = e.clientY - s.dragY;
      if (Math.hypot(dx, dy) > 5) s.dragMoved = true;
      if (!s.dragMoved) return;
      if (s.sensOn) {
        disableSkySensors();
        setStatusMsg(tr(lang, 'st_m_manual'));
      }
      s.animPan = false;
      s.az = (s.az - dx * (s.fov / W) + 360) % 360;
      s.alt = Math.max(-15, Math.min(88, s.alt + dy * (s.fov / H)));
      s.dragX = e.clientX;
      s.dragY = e.clientY;
      return;
    }

    // Effortless PC Hover-to-Pan: moving cursor away from center gently glides the sky!
    if (s.hoverPanOn && e.pointerType === 'mouse' && starCvRef.current) {
      const r = starCvRef.current.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      s.hoverInside = true;
      // Calm dead-zone in the middle so clicking stars stays rock-steady
      s.hoverVx = Math.abs(nx) < 0.14 ? 0 : (nx - Math.sign(nx) * 0.14) * 2.1;
      s.hoverVy = Math.abs(ny) < 0.14 ? 0 : (ny - Math.sign(ny) * 0.14) * 2.1;
    }
  };

  const onPointerLeave = () => {
    const s = skyRef.current;
    s.hoverInside = false;
    s.hoverVx = 0;
    s.hoverVy = 0;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = skyRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (!s.dragMoved && starCvRef.current) {
      const r = starCvRef.current.getBoundingClientRect();
      const tx = e.clientX - r.left;
      const ty = e.clientY - r.top;
      let best: HitBox | null = null;
      let bestD = 48;
      for (const hb of s.hitBoxes) {
        const d = Math.hypot(hb.x - tx, hb.y - ty);
        if (d < bestD) {
          bestD = d;
          best = hb;
        }
      }
      if (best) {
        if (best.kind === 'const') {
          const cid = best.id as ConstellationId;
          if (spotTarget) {
            if (cid === spotTarget) {
              const nm = getConstTitle(cid);
              onBonusStars?.(5);
              onPlaySfx('celesta');
              setSpotFeedback(`You found ${nm}! +5 bonus stars earned!`);
              onSpeak(`Awesome! You spotted ${nm} and earned five bonus stars!`);
              setSpotTarget(null);
              selectConstellation(cid, false);
            } else {
              const picked = getConstTitle(cid);
              const want = getConstTitle(spotTarget);
              setSpotFeedback(`That’s ${picked} — keep looking for ${want}!`);
              onPlaySfx('chime');
            }
          } else {
            selectConstellation(cid, true);
          }
        } else if (best.fact) {
          onPlaySfx('twinkle');
          setSpecialFact({ title: best.label || best.id, text: best.fact });
          onFactHeard(best.fact);
        }
      }
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    skyRef.current.fov = Math.max(28, Math.min(92, skyRef.current.fov + Math.sign(e.deltaY) * 4));
  };

  const facts = getConstFacts(selId);
  const bubbleTitle = specialFact ? specialFact.title : getConstTitle(selId);
  const bubbleText = specialFact ? specialFact.text : facts[factIdx % Math.max(1, facts.length)] || '';
  const timeLabel =
    timeMode === 'live' ? tr(lang, 'st_t_live') : timeMode === 'day' ? tr(lang, 'st_t_day') : tr(lang, 'st_t_tonight');
  const overlayLabel = overlayMode === 'both' ? 'Art + Lines' : overlayMode === 'art' ? 'Art Only' : 'Lines Only';
  const arFilterLabel = AR_FILTERS.find((f) => f.id === arFilter)?.label || 'AR Classic';
  const TimeIcon = timeMode === 'live' ? Clock : timeMode === 'day' ? Sun : Moon;
  const videoFilterClass =
    arFilter === 'aurora'
      ? 'ar-filter-aurora'
      : arFilter === 'nightred'
        ? 'ar-filter-nightred'
        : arFilter === 'contrast'
          ? 'ar-filter-contrast'
          : '';

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-4">
      <div className="text-center max-w-2xl space-y-1">
        <h1 className="text-3xl font-semibold text-[#f4f1ff] tracking-tight">{tr(lang, 'st_h')}</h1>
        <p className="text-[16px] text-[#b9c0e6] leading-snug">{tr(lang, 'st_sub')}</p>
      </div>

      {/* Clean 2-Row Grouped Controls Toolbar */}
      <div className="flex flex-col items-center gap-2.5 w-full">
        {/* Row 1: Camera, Sensors, Controls */}
        <div className="flex flex-wrap justify-center gap-2 w-full">
          <button
            type="button"
            onClick={toggleARCam}
            className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer ${
              camOn ? 'btn-glass-active' : 'btn-glass'
            }`}
          >
            {camOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
            <span>{camOn ? tr(lang, 'st_cam_on') : tr(lang, 'st_cam_off')}</span>
          </button>

          <button
            type="button"
            onClick={toggleSkySensors}
            className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer ${
              sensOn ? 'btn-glass-active' : 'btn-glass'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>{sensOn ? tr(lang, 'st_sens_on') : tr(lang, 'st_sens_off')}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleHoverPan(!hoverPan)}
            className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer ${
              hoverPan ? 'btn-glass-active' : 'btn-glass'
            }`}
          >
            <MousePointer2 className="w-4 h-4" />
            <span>{hoverPan ? 'Hover Pan: On' : 'Drag Pan'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLocation}
            className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer ${
              hasGPS ? 'btn-glass-active' : 'btn-glass'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>{hasGPS ? tr(lang, 'st_loc_gps') : tr(lang, 'st_loc_def')}</span>
          </button>

          <button
            type="button"
            onClick={handleCycleArFilter}
            className="btn-glass flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#ffd07d]" />
            <span>{arFilterLabel}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="btn-glass-amber flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-semibold whitespace-nowrap cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Full Screen</span>
          </button>
        </div>

        {/* Row 2: Sky Layers, Time, Jump To, Challenge */}
        <div className="flex flex-wrap justify-center gap-2 w-full">
          <button
            type="button"
            onClick={handleCycleTime}
            className="btn-glass flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer"
          >
            <TimeIcon className="w-4 h-4 text-[#ffd07d]" />
            <span>{timeLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleCycleOverlay}
            className="btn-glass flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#ffd07d]" />
            <span>{overlayLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !showGrid;
              skyRef.current.showGrid = next;
              setShowGrid(next);
            }}
            className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium whitespace-nowrap cursor-pointer ${
              showGrid ? 'btn-glass-active' : 'btn-glass'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Grid + Ecliptic</span>
          </button>

          <select
            aria-label="Jump to sky target"
            defaultValue=""
            onChange={(e) => {
              handleQuickJump(e.target.value);
              e.currentTarget.value = '';
            }}
            className="select-glass min-h-[42px] px-4 py-1.5 text-[14px] font-medium cursor-pointer"
          >
            <option value="">Jump to target…</option>
            <optgroup label="Solar System">
              <option value="moon:moon">Moon</option>
              <option value="planet:venus">Venus</option>
              <option value="planet:mars">Mars</option>
              <option value="planet:jupiter">Jupiter</option>
              <option value="planet:saturn">Saturn (Rings!)</option>
            </optgroup>
            <optgroup label="Constellations">
              {CONSTS.map((co) => (
                <option key={co.id} value={`const:${co.id}`}>
                  {co.names[lang.code] || co.names.en}
                </option>
              ))}
            </optgroup>
            <optgroup label="Deep-Sky Objects">
              {DEEP_SKY.map((d) => (
                <option key={d.id} value={`dso:${d.id}`}>
                  {d.names[lang.code] || d.names.en}
                </option>
              ))}
            </optgroup>
            <optgroup label="Bright Stars">
              {BG_STARS.slice(0, 8).map((bs) => (
                <option key={bs[3]} value={`star:${bs[3]}`}>
                  {bs[3]}
                </option>
              ))}
            </optgroup>
          </select>

          <button
            type="button"
            onClick={toggleSpotChallenge}
            className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-semibold whitespace-nowrap cursor-pointer ${
              spotTarget ? 'btn-primary' : 'btn-glass-amber'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>{spotTarget ? 'Stop Challenge' : 'Spot It (+5)'}</span>
          </button>
        </div>
      </div>

      {spotFeedback && (
        <div
          role="status"
          className="w-full max-w-3xl text-center text-[15px] font-semibold text-[#ffd07d] bg-[#ffc060]/12 border border-[#ffc060]/45 rounded-full px-5 py-2.5 backdrop-blur-md shadow-[0_8px_24px_-10px_rgba(255,192,96,0.35)]"
        >
          {spotFeedback}
        </div>
      )}

      <div className="w-full max-w-3xl text-center text-[14px] text-[#c8cfee] bg-[#141d46]/55 border border-white/10 rounded-full px-5 py-2 backdrop-blur-md">
        {hoverPan
          ? 'PC Tip: Glide your cursor toward any edge to look around — no click needed! Scroll to zoom.'
          : statusMsg}
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div
            ref={wrapRef}
            className={
              isFullscreen
                ? 'fixed inset-0 z-[100] w-screen vh-full rounded-none border-0 overflow-hidden bg-[#040717] touch-none select-none'
                : 'relative w-full h-[380px] sm:h-[430px] lg:h-[480px] landscape-max-vh-72 rounded-[28px] overflow-hidden border border-white/15 bg-[#040717] touch-none select-none shadow-[0_24px_60px_-20px_rgba(2,5,20,0.85)]'
            }
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover ${videoFilterClass} ${camOn ? 'block' : 'hidden'}`}
            />
            <canvas
              ref={starCvRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerLeave={onPointerLeave}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={onWheel}
              aria-label="Interactive star sky observatory"
              className={`absolute inset-0 w-full h-full block ${hoverPan ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
            />

            {/* Top Overlay Controls (safe-area aware for portrait & sideways landscape phones) */}
            {isFullscreen ? (
              <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="pointer-events-auto btn-glass-amber flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Exit Full Screen</span>
                </button>
                <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
                  <button
                    type="button"
                    onClick={toggleSkySensors}
                    aria-label={sensOn ? tr(lang, 'st_sens_on') : tr(lang, 'st_sens_off')}
                    className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-[13px] font-medium cursor-pointer whitespace-nowrap ${
                      sensOn ? 'btn-glass-active' : 'btn-glass'
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    <span className="hidden sm:inline">{sensOn ? 'Sensors On' : 'Sensors'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleARCam}
                    aria-label={camOn ? tr(lang, 'st_cam_on') : tr(lang, 'st_cam_off')}
                    className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-[13px] font-medium cursor-pointer whitespace-nowrap ${
                      camOn ? 'btn-glass-active' : 'btn-glass'
                    }`}
                  >
                    {camOn ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                    <span className="hidden sm:inline">{camOn ? 'Camera Off' : 'Camera'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showGrid;
                      skyRef.current.showGrid = next;
                      setShowGrid(next);
                    }}
                    aria-label="Toggle sky grid"
                    className={`w-10 h-10 !p-0 rounded-full flex items-center justify-center cursor-pointer ${
                      showGrid ? 'btn-glass-active' : 'btn-glass'
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Expand star finder to full screen"
                title="Full Screen"
                className="btn-glass absolute right-3 top-3 z-10 w-10 h-10 !p-0 rounded-full flex items-center justify-center cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 text-[#ffd07d]" />
              </button>
            )}

            <div
              className={`absolute ${
                leftHanded
                  ? 'right-[max(0.75rem,env(safe-area-inset-right))]'
                  : 'left-[max(0.75rem,env(safe-area-inset-left))]'
              } max-w-[calc(100%-5.25rem)] truncate bg-[#070b1c]/72 text-[#f4f1ff] px-3 py-1 rounded-full text-[12px] tabular-nums pointer-events-none border border-white/12 backdrop-blur-md ${
                isFullscreen
                  ? 'bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:bottom-[max(0.75rem,env(safe-area-inset-bottom))]'
                  : 'bottom-3'
              }`}
            >
              {hudText}
            </div>
            {lockedTarget && (
              <div
                className={`absolute left-1/2 -translate-x-1/2 max-w-[calc(100%-2rem)] truncate bg-[#070b1c]/78 text-[#ffd07d] px-3.5 py-1 rounded-full text-[12px] font-semibold pointer-events-none border border-[#ffc060]/65 backdrop-blur-md whitespace-nowrap ${
                  isFullscreen ? 'top-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))]' : 'top-12'
                }`}
              >
                ◎ Target Locked: {lockedTarget}
              </div>
            )}
            {guideText && (
              <div
                className={`absolute left-1/2 -translate-x-1/2 max-w-[calc(100%-2rem)] truncate bg-[#070b1c]/80 text-[#ffd07d] px-4 py-1.5 rounded-full text-[13px] font-semibold pointer-events-none border border-[#ffc060]/70 backdrop-blur-md whitespace-nowrap ${
                  isFullscreen
                    ? 'bottom-[max(7rem,calc(env(safe-area-inset-bottom)+6.25rem))] sm:bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))]'
                    : 'bottom-12'
                }`}
              >
                {guideText}
              </div>
            )}
            <div
              className={`absolute ${
                leftHanded
                  ? 'left-[max(0.75rem,env(safe-area-inset-left))]'
                  : 'right-[max(0.75rem,env(safe-area-inset-right))]'
              } top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10`}
            >
              <button
                type="button"
                onClick={() => {
                  skyRef.current.fov = Math.max(28, skyRef.current.fov - 10);
                }}
                aria-label="Zoom in"
                className="btn-glass w-10 h-10 !p-0 rounded-full flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  skyRef.current.fov = Math.min(92, skyRef.current.fov + 10);
                }}
                aria-label="Zoom out"
                className="btn-glass w-10 h-10 !p-0 rounded-full flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Cardinal Quick-Turn Strip */}
          <div className="glass-card flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 !rounded-full">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: 'N', az: 0, alt: 30 },
                { label: 'E', az: 90, alt: 30 },
                { label: 'S', az: 180, alt: 30 },
                { label: 'W', az: 270, alt: 30 },
                { label: 'Zenith', az: skyRef.current.az, alt: 86 },
              ].map((dir) => (
                <button
                  key={dir.label}
                  type="button"
                  onClick={() => handleTurnTo(dir.az, dir.alt)}
                  className="btn-glass min-h-[34px] px-3.5 py-1 text-[13px] font-semibold cursor-pointer"
                >
                  {dir.label}
                </button>
              ))}
            </div>
            {skyClockText && (
              <span className="text-[12px] text-[#7cf5be] font-medium tabular-nums pr-1">
                Sky Clock: {skyClockText}
              </span>
            )}
          </div>

          <div className="glass-card flex items-center gap-3 px-4 py-2.5 !rounded-full">
            <span className="text-[13px] text-[#b9c0e6] whitespace-nowrap">Sky Time</span>
            <input
              type="range"
              min={-12}
              max={12}
              step={0.5}
              value={sliderHours}
              onChange={(e) => {
                const v = Number(e.target.value);
                skyRef.current.sliderHours = v;
                setSliderHours(v);
                updateVisibilityLabel(selId);
              }}
              aria-label="Adjust sky time offset"
              className="flex-1 accent-[#ffc060] cursor-pointer"
            />
            <span className="text-[13px] font-semibold text-[#ffc060] tabular-nums w-11 text-end">
              {formatOffsetLabel(sliderHours)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[13px] text-[#b9c0e6] px-1">
            <span>Found {explored.length} / {CONSTS.length} constellations</span>
            {moonSummary && <span className="tabular-nums">{moonSummary}</span>}
          </div>
            <div className="flex flex-wrap justify-center gap-2 w-full">
              {CONSTS.map((co) => {
                const isFound = explored.includes(co.id);
                const isSelected = selId === co.id && !specialFact;
                return (
                  <button
                    key={co.id}
                    type="button"
                    onClick={() => selectConstellation(co.id, true)}
                    className={`flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-[15px] whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'btn-glass-amber font-semibold'
                        : isFound
                          ? 'btn-glass-active font-medium'
                          : 'btn-glass text-[#c3caeb]'
                    }`}
                  >
                    {isFound && <Check className="w-4 h-4 text-[#6ff0b4] shrink-0" />}
                    <span>{co.names[lang.code] || co.names.en}</span>
                  </button>
                );
              })}
            </div>
        </div>

        {/* Polished Storybook Constellation Card */}
        <div className="lg:col-span-5 glass-card p-5 flex flex-col gap-4 text-start">
          <div className="relative w-full aspect-square max-h-[260px] mx-auto rounded-[22px] overflow-hidden bg-[#040716] border border-white/15">
            <img
              src={CONST_ART_URL[selId]}
              alt={bubbleTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-[#ffd07d] leading-tight">{bubbleTitle}</h2>
            <p className="text-[16px] text-[#f5f3ff]">
              {specialFact ? 'Sky discovery' : getConstSub(selId)}
            </p>
            <p className="text-[14px] text-[#c3caeb] tabular-nums">{visText}</p>
          </div>

          <button
            type="button"
            onClick={() => onSpeak(bubbleText)}
            className="dwight-bubble text-start w-full"
          >
            {bubbleText}
          </button>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleNextFact}
              className="btn-glass flex-1 flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 text-[16px] font-medium cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-[#ffd07d]" />
              <span>{tr(lang, 'st_next_fact')}</span>
            </button>
            <button
              type="button"
              onClick={handleAimSelected}
              className="btn-primary flex-1 flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 text-[16px] cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-4 h-4" />
              <span>{tr(lang, 'st_show')}</span>
            </button>
          </div>
          <p className="text-[13px] text-[#c3caeb]/80">
            Tip: Tap Venus, Mars, Jupiter, Saturn, the Moon, glowing nebulae, or bright stars for bonus facts!
          </p>
        </div>
      </div>
    </div>
  );
}
