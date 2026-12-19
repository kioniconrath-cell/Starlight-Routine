import { useRef, useState } from 'react';
import { MousePointer2, Sparkles } from 'lucide-react';
import { CrewAccentKey, LangPack, MascotId, MeteorColorKey, MeteorTypeKey, NovaColorKey, Point2D } from '../types';
import { personalizeText, tr } from '../data/i18n';
import { getCrewAccent, getMeteorPalette, getNovaPalette } from '../data/mascotStyles';
import { getMascotTitle } from '../utils/storage';
import { makeSafeRockFromStroke, randomBlob } from '../utils/dwightMath';
import { DwightCanvas } from './DwightCanvas';
import { MascotStylePicker } from './MascotStylePicker';

interface DrawScreenProps {
  lang: LangPack;
  mascotId: MascotId;
  novaColor: NovaColorKey;
  meteorType: MeteorTypeKey;
  meteorColor: MeteorColorKey;
  crewAccent: CrewAccentKey;
  animate: boolean;
  hoverDraw: boolean;
  onToggleHoverDraw: (val: boolean) => void;
  onChangeMascot: (id: MascotId) => void;
  onChangeNovaColor: (c: NovaColorKey) => void;
  onChangeMeteorType: (t: MeteorTypeKey) => void;
  onChangeMeteorColor: (c: MeteorColorKey) => void;
  onChangeCrewAccent: (c: CrewAccentKey) => void;
  onKeep: (points: Point2D[]) => void;
  onPreviewCreated: (message: string) => void;
  onSpeak: (text: string) => void;
}

export function DrawScreen({
  lang,
  mascotId,
  novaColor,
  meteorType,
  meteorColor,
  crewAccent,
  animate,
  hoverDraw,
  onToggleHoverDraw,
  onChangeMascot,
  onChangeNovaColor,
  onChangeMeteorType,
  onChangeMeteorColor,
  onChangeCrewAccent,
  onKeep,
  onPreviewCreated,
  onSpeak,
}: DrawScreenProps) {
  const padRef = useRef<HTMLCanvasElement | null>(null);
  const strokeRef = useRef<Point2D[]>([]);
  const drawingRef = useRef(false);
  const hoverActiveRef = useRef(false);
  const [previewPts, setPreviewPts] = useState<Point2D[] | null>(null);
  const [softenedNotice, setSoftenedNotice] = useState(false);
  const [hasHoverStroke, setHasHoverStroke] = useState(false);
  const [talkingUntil, setTalkingUntil] = useState(0);

  const p = (s: string) => personalizeText(s, mascotId);
  const mascotTitle = getMascotTitle(mascotId);
  const strokeTint =
    mascotId === 'nova'
      ? getNovaPalette(novaColor).mid
      : mascotId === 'dwight'
        ? getMeteorPalette(meteorColor).accent
        : getCrewAccent(crewAccent).mid;

  const clearPad = () => {
    strokeRef.current = [];
    drawingRef.current = false;
    hoverActiveRef.current = false;
    setHasHoverStroke(false);
    setPreviewPts(null);
    setSoftenedNotice(false);
    const cv = padRef.current;
    if (cv) {
      const c = cv.getContext('2d');
      if (c) c.clearRect(0, 0, cv.width, cv.height);
    }
  };

  const showPreview = (pts: Point2D[], softened = false) => {
    setPreviewPts(pts);
    setSoftenedNotice(softened);
    setHasHoverStroke(false);
    setTalkingUntil(Date.now() + 2600);
    onPreviewCreated(p(tr(lang, 'hi')));
  };

  const finishStroke = () => {
    drawingRef.current = false;
    hoverActiveRef.current = false;
    if (strokeRef.current.length < 4) return;
    const { points, softened } = makeSafeRockFromStroke(strokeRef.current);
    showPreview(points, softened);
  };

  const getPadCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point2D | null => {
    const cv = padRef.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height];
  };

  const startPath = (pt: Point2D) => {
    strokeRef.current = [pt];
    const c = padRef.current?.getContext('2d');
    if (c) {
      c.clearRect(0, 0, 520, 520);
      c.strokeStyle = strokeTint;
      c.lineWidth = 10;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(pt[0], pt[1]);
    }
  };

  const appendPath = (pt: Point2D) => {
    const prev = strokeRef.current[strokeRef.current.length - 1];
    if (prev && Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 4) return;
    strokeRef.current.push(pt);
    if (strokeRef.current.length > 6 && !hasHoverStroke) {
      setHasHoverStroke(true);
    }
    const c = padRef.current?.getContext('2d');
    if (c) {
      c.strokeStyle = strokeTint;
      c.lineTo(pt[0], pt[1]);
      c.stroke();
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (hoverDraw && e.pointerType === 'mouse' && hoverActiveRef.current && strokeRef.current.length > 8) {
      finishStroke();
      return;
    }
    const pt = getPadCoords(e);
    if (!pt) return;
    drawingRef.current = true;
    hoverActiveRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    startPath(pt);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getPadCoords(e);
    if (!pt) return;

    if (drawingRef.current) {
      appendPath(pt);
      return;
    }

    if (hoverDraw && e.pointerType === 'mouse' && !previewPts) {
      if (!hoverActiveRef.current) {
        hoverActiveRef.current = true;
        startPath(pt);
      } else {
        appendPath(pt);
      }
    }
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    finishStroke();
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (hoverDraw && e.pointerType === 'mouse' && hoverActiveRef.current && strokeRef.current.length > 10) {
      finishStroke();
    }
  };

  const handleRandom = () => {
    showPreview(randomBlob(), false);
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-4 text-center">
      <h1 className="text-3xl font-semibold text-[#f4f1ff]">{p(tr(lang, 'draw_h'))}</h1>

      {/* 5-Character Buddy Roster & Live Style Customization */}
      <MascotStylePicker
        mascotId={mascotId}
        novaColor={novaColor}
        meteorType={meteorType}
        meteorColor={meteorColor}
        crewAccent={crewAccent}
        onChangeMascot={onChangeMascot}
        onChangeNovaColor={onChangeNovaColor}
        onChangeMeteorType={onChangeMeteorType}
        onChangeMeteorColor={onChangeMeteorColor}
        onChangeCrewAccent={onChangeCrewAccent}
      />

      {/* Hover Draw Mode Toggle */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onToggleHoverDraw(!hoverDraw)}
          className={`flex items-center gap-2 px-4 py-2 min-h-[42px] text-[14px] font-medium cursor-pointer whitespace-nowrap ${
            hoverDraw ? 'btn-glass-active' : 'btn-glass text-[#c3caeb]'
          }`}
        >
          <MousePointer2 className="w-4 h-4" />
          <span>{hoverDraw ? 'PC Hover Draw: On (just glide!)' : 'Click & Drag Draw'}</span>
        </button>
      </div>

      <p className="text-[15px] text-[#b9c0e6] max-w-md leading-snug">
        {hoverDraw
          ? `On PC, glide your mouse inside the box—no click needed! Move off the edge or tap once to bring ${mascotTitle} to life.`
          : p(tr(lang, 'hint'))}
      </p>

      {previewPts && (
        <button
          type="button"
          onClick={() => onSpeak(p(tr(lang, 'hi')))}
          className="dwight-bubble dwight-bubble-tail pop-in max-w-md"
        >
          {p(tr(lang, 'hi'))}
        </button>
      )}

      {!previewPts ? (
        <div className="relative">
          <canvas
            ref={padRef}
            width={520}
            height={520}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerLeave}
            onPointerCancel={onPointerUp}
            aria-label="Drawing area"
            className="w-[min(270px,calc(100vw-2rem))] h-[min(270px,calc(100vw-2rem))] sm:w-[300px] sm:h-[300px] rounded-[24px] bg-[#1a224e]/72 border-[3px] border-dashed border-[#b9c0e6]/75 hover:border-[#ffc060] touch-none cursor-crosshair backdrop-blur-md"
          />
          {!hasHoverStroke && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-[#b9c0e6]/65 px-6">
              <Sparkles className="w-7 h-7" />
              <span className="text-[15px] font-medium">
                {hoverDraw ? 'Move cursor or finger here' : 'Click & drag or draw here'}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <DwightCanvas
            points={previewPts}
            outfit="none"
            mascotId={mascotId}
            novaColor={novaColor}
            meteorType={meteorType}
            meteorColor={meteorColor}
            crewAccent={crewAccent}
            mood="happy"
            talkingUntil={talkingUntil}
            animate={animate}
            ariaLabel={mascotTitle}
            className="w-[min(270px,calc(100vw-2rem))] h-[min(270px,calc(100vw-2rem))] sm:w-[300px] sm:h-[300px] pop-in cursor-pointer"
            onClick={() => {
              setTalkingUntil(Date.now() + 2400);
              onSpeak(p(tr(lang, 'hi')));
            }}
          />
          {softenedNotice && (
            <p className="text-[14px] text-[#ffe09a] max-w-sm leading-snug">
              Cosmic puff! We smoothed your buddy extra round for space.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 w-full pt-1">
        {!previewPts && hasHoverStroke && (
          <button
            type="button"
            onClick={finishStroke}
            className="btn-mint min-h-[48px] px-6 py-2.5 text-[17px] cursor-pointer whitespace-nowrap"
          >
            Finish Shape
          </button>
        )}
        <button
          type="button"
          onClick={clearPad}
          className="btn-glass min-h-[48px] px-6 py-2.5 text-[17px] font-medium cursor-pointer whitespace-nowrap"
        >
          {tr(lang, 'again')}
        </button>
        <button
          type="button"
          onClick={handleRandom}
          className="btn-glass min-h-[48px] px-6 py-2.5 text-[17px] font-medium cursor-pointer whitespace-nowrap"
        >
          {tr(lang, 'rnd')}
        </button>
        {previewPts && (
          <button
            type="button"
            onClick={() => onKeep(previewPts)}
            className="btn-primary min-h-[56px] min-w-[235px] px-8 py-3.5 text-[20px] cursor-pointer whitespace-nowrap"
          >
            {p(tr(lang, 'keep'))}
          </button>
        )}
      </div>
    </div>
  );
}
