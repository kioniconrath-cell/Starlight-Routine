import { useEffect, useRef } from 'react';
import {
  CrewAccentKey,
  DwightMood,
  MascotGender,
  MascotId,
  MeteorColorKey,
  MeteorTypeKey,
  NovaColorKey,
  OutfitKey,
  Point2D,
} from '../types';
import { drawDwight } from '../utils/drawers';

interface DwightCanvasProps {
  points: Point2D[];
  outfit: OutfitKey;
  gender?: MascotGender;
  mascotId?: MascotId;
  novaColor?: NovaColorKey;
  meteorType?: MeteorTypeKey;
  meteorColor?: MeteorColorKey;
  crewAccent?: CrewAccentKey;
  mood: DwightMood;
  talkingUntil: number;
  animate: boolean;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export function DwightCanvas({
  points,
  outfit,
  gender,
  mascotId,
  novaColor = 'rose',
  meteorType = 'stony',
  meteorColor = 'sand',
  crewAccent = 'cyan',
  mood,
  talkingUntil,
  animate,
  className,
  onClick,
  ariaLabel,
}: DwightCanvasProps) {
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    points,
    outfit,
    gender,
    mascotId,
    novaColor,
    meteorType,
    meteorColor,
    crewAccent,
    mood,
    talkingUntil,
    animate,
  });
  propsRef.current = {
    points,
    outfit,
    gender,
    mascotId,
    novaColor,
    meteorType,
    meteorColor,
    crewAccent,
    mood,
    talkingUntil,
    animate,
  };

  useEffect(() => {
    let raf = 0;
    let blinkStart = -1e4;
    let nextBlink = performance.now() + 2000;

    const loop = (t: number) => {
      const cv = cvRef.current;
      const p = propsRef.current;
      if (cv && p.points.length) {
        let blink = 0;
        let dy = 0;
        let rot = 0;
        let talk = 0;

        if (p.animate) {
          if (t > nextBlink) {
            blinkStart = t;
            nextBlink = t + 2400 + Math.random() * 2800;
          }
          const bAge = t - blinkStart;
          blink = bAge < 220 ? Math.sin((bAge / 220) * Math.PI) : 0;
          dy = Math.sin(t * 0.0022) * 8;
          rot = Math.sin(t * 0.0014) * 0.045;
          if (Date.now() < p.talkingUntil) {
            talk = 0.2 + Math.abs(Math.sin(t * 0.015)) * 0.8;
          }
        } else {
          if (Date.now() < p.talkingUntil) talk = 0.55;
        }

        drawDwight(
          cv,
          p.points,
          p.outfit,
          {
            blink,
            mood: p.mood,
            talk,
            dy,
            rot,
          },
          p.gender ?? (p.mascotId === 'nova' || p.mascotId === 'lyra' ? 'girl' : p.mascotId === 'atlas' ? 'nonbinary' : 'boy'),
          {
            mascotId: p.mascotId,
            novaColor: p.novaColor,
            meteorType: p.meteorType,
            meteorColor: p.meteorColor,
            crewAccent: p.crewAccent,
          }
        );
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={cvRef}
      width={520}
      height={520}
      onClick={onClick}
      aria-label={ariaLabel}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={className}
    />
  );
}
