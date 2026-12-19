import { useEffect, useRef } from 'react';
import { PlanetKey } from '../types';
import { drawPlanet } from '../utils/drawers';

interface PlanetCanvasProps {
  planet: PlanetKey;
  width: number;
  height: number;
  cx: number;
  cy: number;
  radius: number;
  className?: string;
}

export function PlanetCanvas({
  planet,
  width,
  height,
  cx,
  cy,
  radius,
  className,
}: PlanetCanvasProps) {
  const cvRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const c = cv.getContext('2d');
    if (c) c.clearRect(0, 0, width, height);
    drawPlanet(cv, planet, cx, cy, radius);
  }, [planet, width, height, cx, cy, radius]);

  return <canvas ref={cvRef} width={width} height={height} className={className} aria-hidden="true" />;
}
