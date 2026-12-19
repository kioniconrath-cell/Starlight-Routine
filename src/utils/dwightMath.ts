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

function rotateToPCA(pts: Point2D[]): { rot: Point2D[]; len: number; wid: number; aspect: number; angle: number } {
  const n = pts.length || 1;
  let mx = 0;
  let my = 0;
  for (const [x, y] of pts) {
    mx += x;
    my += y;
  }
  mx /= n;
  my /= n;

  let cxx = 0;
  let cyy = 0;
  let cxy = 0;
  for (const [x, y] of pts) {
    const dx = x - mx;
    const dy = y - my;
    cxx += dx * dx;
    cyy += dy * dy;
    cxy += dx * dy;
  }
  cxx /= n;
  cyy /= n;
  cxy /= n;

  const angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
  const ca = Math.cos(-angle);
  const sa = Math.sin(-angle);
  const rot: Point2D[] = pts.map(([x, y]) => {
    const dx = x - mx;
    const dy = y - my;
    return [dx * ca - dy * sa, dx * sa + dy * ca];
  });

  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [x, y] of rot) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const len = Math.max(x1 - x0, 1e-4);
  const wid = Math.max(y1 - y0, 1e-4);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const centered: Point2D[] = rot.map(([x, y]) => [x - cx, y - cy]);
  return {
    rot: centered,
    len,
    wid,
    aspect: len / wid,
    angle,
  };
}

function sliceBounds(pts: Point2D[], axis: 'x' | 'y', bins: number): { span: number[]; lo: number[]; hi: number[]; minA: number; maxA: number; maxCross: number } {
  const valsA = pts.map((p) => (axis === 'x' ? p[0] : p[1]));
  const valsB = pts.map((p) => (axis === 'x' ? p[1] : p[0]));
  const minA = Math.min(...valsA);
  const maxA = Math.max(...valsA);
  const minB = Math.min(...valsB);
  const maxB = Math.max(...valsB);
  const sizeA = Math.max(maxA - minA, 1e-4);
  const lo = new Array(bins).fill(Infinity);
  const hi = new Array(bins).fill(-Infinity);

  // Sample polygon edges densely so sparse regions never leave empty slices
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const steps = 6;
    for (let s = 0; s < steps; s++) {
      const f = s / steps;
      const pa = (axis === 'x' ? a[0] : a[1]) * (1 - f) + (axis === 'x' ? b[0] : b[1]) * f;
      const pb = (axis === 'x' ? a[1] : a[0]) * (1 - f) + (axis === 'x' ? b[1] : b[0]) * f;
      const idx = Math.min(bins - 1, Math.max(0, Math.floor(((pa - minA) / sizeA) * bins)));
      if (pb < lo[idx]) lo[idx] = pb;
      if (pb > hi[idx]) hi[idx] = pb;
    }
  }

  const span = lo.map((l, i) => (isFinite(l) && isFinite(hi[i]) ? Math.max(0, hi[i] - l) : 0));
  return { span, lo, hi, minA, maxA, maxCross: Math.max(maxB - minB, 1e-4) };
}

function median(arr: number[]): number {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function countEdgePeaks(vals: number[], minProminence: number): number {
  let peaks = 0;
  const n = vals.length;
  for (let i = 1; i < n - 1; i++) {
    if (vals[i] >= vals[i - 1] && vals[i] > vals[i + 1]) {
      let leftMin = vals[i];
      for (let l = i - 1; l >= 0 && vals[l] <= vals[i]; l--) leftMin = Math.min(leftMin, vals[l]);
      let rightMin = vals[i];
      for (let r = i + 1; r < n && vals[r] <= vals[i]; r++) rightMin = Math.min(rightMin, vals[r]);
      if (vals[i] - Math.max(leftMin, rightMin) >= minProminence) peaks++;
    }
  }
  return peaks;
}

function checkPhallicAlongDirection(
  span: number[],
  len: number,
  wid: number,
  baseLeft: boolean,
  rotPts: Point2D[]
): boolean {
  const s = baseLeft ? span : [...span].reverse();
  const bins = s.length;
  const baseSlice = s.slice(1, Math.floor(bins * 0.38));
  const shaftSlice = s.slice(Math.floor(bins * 0.5), Math.floor(bins * 0.84)).filter((v) => v > 0);
  const tipNear = s[Math.floor(bins * 0.88)] || 0;
  const baseMax = Math.max(...baseSlice, 0);
  const shaftMed = median(shaftSlice);
  const shaftMax = Math.max(...shaftSlice, 0);
  const shaftMin = Math.min(...shaftSlice, shaftMed);

  if (shaftMed < 1e-4 || shaftSlice.length < 5) return false;

  const aspect = len / wid;
  const flareRatio = baseMax / shaftMed;
  const shaftNarrow = shaftMax <= baseMax * 0.72;
  const shaftSteady = (shaftMax - shaftMin) / shaftMed <= 0.65;
  const tipRounded = tipNear >= shaftMed * 0.35; // excludes sharp pointed hearts / triangles
  // Exclude steadily tapering cones/triangles (width keeps shrinking toward tip)
  const midShaft = s[Math.floor(bins * 0.52)] || shaftMed;
  const farShaft = s[Math.floor(bins * 0.8)] || 0;
  const notCone = farShaft >= midShaft * 0.65;

  // Ensure the wide base drops into the narrow shaft relatively sharply (not a smooth cone)
  const dropBinA = s[Math.floor(bins * 0.25)] || 0;
  const dropBinB = s[Math.floor(bins * 0.5)] || 0;
  const sharpDrop = dropBinA >= baseMax * 0.72 && dropBinB <= baseMax * 0.62;

  // Check for a notch/cleft between two base lobes near y = 0 on the base end
  const dir = baseLeft ? -1 : 1;
  let extremeBaseX = 0;
  const centerBandXs: number[] = [];
  for (const [x, y] of rotPts) {
    const px = x * dir;
    if (px > extremeBaseX) extremeBaseX = px;
    if (px > 0 && Math.abs(y) < wid * 0.14) {
      centerBandXs.push(px);
    }
  }
  const maxCenterX = centerBandXs.length ? Math.max(...centerBandXs) : extremeBaseX;
  const baseCleftDepth = (extremeBaseX - maxCenterX) / len;

  // 1. Distinct wide base + steady narrow rounded shaft (catches upright, sideways, diagonal, and chubby silhouettes)
  if (flareRatio >= 1.85 && shaftNarrow && shaftSteady && tipRounded && sharpDrop && notCone) {
    return true;
  }

  // 2. Classic elongated shaft + dual base
  if (aspect >= 1.48 && flareRatio >= 1.52 && shaftNarrow && tipRounded && notCone) {
    return true;
  }

  // 3. Notched dual base + rounded protruding shaft
  if (aspect >= 1.0 && baseCleftDepth >= 0.07 && flareRatio >= 1.4 && tipRounded && shaftNarrow && notCone) {
    return true;
  }

  return false;
}

function checkTwinLobeAlongAxis(pts: Point2D[], axis: 'x' | 'y'): boolean {
  const bins = 24;
  const { span, lo, hi, maxCross } = sliceBounds(pts, axis, bins);
  const maxSpan = Math.max(...span, 1e-4);

  // Guard: ignore super-flat slivers
  if (maxCross / Math.max(Math.abs(pts[0]?.[0] ?? 0) + maxSpan, 1e-4) < 0.05) return false;

  const hiSafe = hi.map((v) => (isFinite(v) ? v : 0));
  const loInv = lo.map((v) => (isFinite(v) ? -v : 0));

  // 1. Symmetric double-circle / figure-8 / hourglass pinch (side-by-side lobes touching)
  const leftMax = Math.max(...span.slice(2, 10), 0);
  const rightMax = Math.max(...span.slice(14, 22), 0);
  const midMin = Math.min(...span.slice(9, 15).filter((v) => v > 0), maxSpan);
  if (leftMax > 0 && rightMax > 0) {
    const smallerLobe = Math.min(leftMax, rightMax);
    const lobeSym = smallerLobe / Math.max(leftMax, rightMax);
    const pinchRatio = midMin / smallerLobe;
    // Avoid flagging a 5-point star or fluffy 3+ lobe cloud
    const hiPeaks = countEdgePeaks(hiSafe.slice(1, -1), maxCross * 0.07);
    const loPeaks = countEdgePeaks(loInv.slice(1, -1), maxCross * 0.07);
    // Avoid hollow U/crescent moon (mid thickness near zero)
    const isHollowCrescent = pinchRatio < 0.1;

    // Strong pinch OR clear bilateral symmetric dip on both top and bottom
    const hiDip = (Math.min(Math.max(...hiSafe.slice(2, 10)), Math.max(...hiSafe.slice(14, 22))) - Math.min(...hiSafe.slice(9, 15))) / maxCross;
    const loDip = (Math.min(Math.max(...loInv.slice(2, 10)), Math.max(...loInv.slice(14, 22))) - Math.min(...loInv.slice(9, 15))) / maxCross;
    const bothDipped = hiDip >= 0.095 && loDip >= 0.095;

    if (!isHollowCrescent && lobeSym >= 0.72 && hiPeaks <= 2 && loPeaks <= 2) {
      if (pinchRatio <= 0.72 || bothDipped) {
        return true;
      }
    }
  }

  // 2. Twin prominent rounded domes on one edge (e.g. "ω" / "W" / "3" / "B" shape)
  const checkEdgeDomes = (edge: number[], oppositeSpanEnd: number, oppEdge: number[]) => {
    const finiteEdge = edge.map((v, i) => (isFinite(v) ? v : i > 0 ? edge[i - 1] : 0));
    const peakCount = countEdgePeaks(finiteEdge, maxCross * 0.1);
    if (peakCount !== 2) return false; // 3+ bumps = fluffy cloud / star, allow!

    const lPeak = Math.max(...finiteEdge.slice(2, 10));
    const rPeak = Math.max(...finiteEdge.slice(14, 22));
    const cDip = Math.min(...finiteEdge.slice(9, 15));
    const cleftDepth = (Math.min(lPeak, rPeak) - cDip) / maxCross;
    const lobeSym = Math.min(lPeak - cDip, rPeak - cDip) / Math.max(lPeak - cDip, rPeak - cDip, 1e-4);

    if (cleftDepth < 0.15 || lobeSym < 0.52) return false;

    // Distinguish from a heart: a heart tapers to a sharp point on the opposite side.
    const finiteOpp = oppEdge.map((v) => (isFinite(v) ? v : 0));
    const oppMin = Math.min(...finiteOpp);
    const oppRange = Math.max(...finiteOpp) - oppMin;
    if (oppRange > maxCross * 0.5) {
      const narrowThreshold = oppositeSpanEnd * 0.34;
      const wideOppositeSlices = span.slice(7, 17).filter((v) => v >= narrowThreshold).length;
      if (wideOppositeSlices < 7) return false;
    }
    return true;
  };

  // Check bottom-width-style guard for hearts by checking outer bins on the perpendicular axis
  const perpBins = 16;
  const perpHi = sliceBounds(pts, axis === 'x' ? 'y' : 'x', perpBins);
  const topWidth = perpHi.span[Math.floor(perpBins * 0.85)] || 0;
  const botWidth = perpHi.span[Math.floor(perpBins * 0.15)] || 0;
  const oppWideForHi = botWidth >= perpHi.maxCross * 0.42;
  const oppWideForLo = topWidth >= perpHi.maxCross * 0.42;

  if (oppWideForHi && checkEdgeDomes(hiSafe, maxCross, lo)) return true;
  if (oppWideForLo && checkEdgeDomes(loInv, maxCross, hi)) return true;

  return false;
}

/**
 * Checks a normalized closed buddy outline for common inappropriate silhouettes
 * (elongated shaft + dual lobes, extreme narrow sticks, or symmetric twin round lobes)
 * while preserving stars, hearts, clouds, moons, triangles, potatoes, and goofy blobs.
 */
export function needsFriendlyRounding(points: Point2D[]): boolean {
  if (points.length < 12) return false;
  const dense = resamplePoints(points, 64);
  const { rot, len, wid, aspect } = rotateToPCA(dense);

  // 1. Extremely narrow stick / noodle shape (also catches simple thin shaft outlines)
  if (aspect >= 2.85) return true;

  // 2. Shaft with two wide base lobes (checked in both PCA orientations, including chubby silhouettes)
  if (aspect >= 0.98) {
    const { span } = sliceBounds(rot, 'x', 24);
    if (
      checkPhallicAlongDirection(span, len, wid, true, rot) ||
      checkPhallicAlongDirection(span, len, wid, false, rot)
    ) {
      return true;
    }
  }

  // 3. Twin symmetric round lobes / figure-8 (screen horizontal, screen vertical, and PCA axes)
  if (checkTwinLobeAlongAxis(dense, 'x') || checkTwinLobeAlongAxis(dense, 'y')) {
    return true;
  }
  if (checkTwinLobeAlongAxis(rot, 'x') || checkTwinLobeAlongAxis(rot, 'y')) {
    return true;
  }

  return false;
}

/**
 * Gently rounds an outline into a soft, friendly puffy meteorite shape
 * so kids still get a custom buddy without any inappropriate silhouettes.
 */
export function softenToFriendlyRock(points: Point2D[]): Point2D[] {
  const { angle } = rotateToPCA(points);
  const ca = Math.cos(angle * 0.25);
  const sa = Math.sin(angle * 0.25);
  for (let i = 0; i < 6; i++) {
    const base = randomBlob();
    const tilted: Point2D[] = base.map(([x, y]) => [x * ca - y * sa, x * sa + y * ca]);
    const out = normPoints(smoothPoints(tilted));
    if (!needsFriendlyRounding(out)) return out;
  }
  // Safe fallback: gently puffed smooth oval-rock
  const safe: Point2D[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const r = 0.92 + 0.06 * Math.sin(3 * t + 0.7) + 0.04 * Math.cos(2 * t);
    safe.push([Math.cos(t) * r, Math.sin(t) * r * 0.88]);
  }
  return normPoints(safe);
}

export function makeSafeRockFromStroke(raw: Point2D[]): { points: Point2D[]; softened: boolean } {
  const pts = makeRockFromStroke(raw);
  if (needsFriendlyRounding(pts)) {
    return { points: softenToFriendlyRock(pts), softened: true };
  }
  return { points: pts, softened: false };
}

