import { Point2D } from '../types';

export function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function normPoints(p: Point2D[]): Point2D[] {
  let x0 = 1e9;
  let x1 = -1e9;
  let y0 = 1e9;
  let y1 = -1e9;
  for (const q of p) {
    x0 = Math.min(x0, q[0]);
    x1 = Math.max(x1, q[0]);
    y0 = Math.min(y0, q[1]);
    y1 = Math.max(y1, q[1]);
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const s = Math.max(x1 - x0, y1 - y0) / 2 || 1;
  return p.map((q) => [Number(((q[0] - cx) / s).toFixed(4)), Number(((q[1] - cy) / s).toFixed(4))]);
}

export function randomBlob(): Point2D[] {
  const h: [number, number, number][] = [];
  const n = 3 + ((Math.random() * 3) | 0);
  const sx = 0.55 + Math.random() * 0.45;
  const sy = 0.55 + Math.random() * 0.45;
  const rot = Math.random() * 6.28;
  const a: Point2D[] = [];
  for (let k = 0; k < n; k++) {
    h.push([2 + ((Math.random() * 5) | 0), 0.04 + Math.random() * 0.13, Math.random() * 6.28]);
  }
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * 6.2832;
    let r = 1;
    for (const q of h) {
      r += q[1] * Math.sin(q[0] * t + q[2]);
    }
    const x = Math.cos(t) * r * sx;
    const y = Math.sin(t) * r * sy;
    a.push([x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return normPoints(a);
}

export function resamplePoints(p: Point2D[], n: number): Point2D[] {
  const L: number[] = [0];
  for (let i = 1; i < p.length; i++) {
    L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  }
  L.push(L[L.length - 1] + Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]));
  const q = p.concat([p[0]]);
  const tot = L[L.length - 1];
  const out: Point2D[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const d = (tot * k) / n;
    while (j < L.length - 2 && L[j + 1] < d) j++;
    const f = (d - L[j]) / (L[j + 1] - L[j] || 1);
    out.push([q[j][0] + (q[j + 1][0] - q[j][0]) * f, q[j][1] + (q[j + 1][1] - q[j][1]) * f]);
  }
  return out;
}

export function smoothPoints(p: Point2D[]): Point2D[] {
  let out = p;
  for (let r = 0; r < 3; r++) {
    out = out.map((q, i) => {
      const a = out[(i + out.length - 1) % out.length];
      const b = out[(i + 1) % out.length];
      return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4];
    });
  }
  return out;
}

export function makeRockFromStroke(raw: Point2D[]): Point2D[] {
  if (raw.length < 8) return randomBlob();
  const xs = raw.map((q) => q[0]);
  const ys = raw.map((q) => q[1]);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  if (Math.max(w, h) < 40) return randomBlob();
  return normPoints(smoothPoints(resamplePoints(raw, 40)));
}
