import {
  ConstellationId,
  CrewAccentKey,
  DwightMood,
  MascotGender,
  MascotId,
  MeteorColorKey,
  MeteorTypeKey,
  NovaColorKey,
  OutfitKey,
  PlanetKey,
  Point2D,
} from '../types';
import { getCrewAccent, getMeteorPalette, getNovaPalette } from '../data/mascotStyles';
import { rng } from './dwightMath';

export interface MascotStyle {
  mascotId?: MascotId;
  novaColor?: NovaColorKey;
  meteorType?: MeteorTypeKey;
  meteorColor?: MeteorColorKey;
  crewAccent?: CrewAccentKey;
}

export interface DwightLook {
  blink: number;
  mood: DwightMood;
  talk: number;
  dy: number;
  rot: number;
}

const bodyCache = new Map<string, HTMLCanvasElement>();

export function drawPlanet(
  cv: HTMLCanvasElement,
  k: PlanetKey,
  cx: number,
  cy: number,
  r: number
) {
  const c = cv.getContext('2d');
  if (!c) return;
  const q = rng(k.charCodeAt(0) * 37 + k.length * 31 + 5);

  const ring = (front: boolean, col: string, rx: number, ry: number, rot: number, lw: number) => {
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI);
    c.stroke();
    c.restore();
  };

  const sat = k === 'saturn' && r < 140;
  const uran = k === 'uranus' && r < 140;
  if (sat) ring(false, 'rgba(222,200,150,.82)', r * 1.72, r * 0.45, -0.3, r * 0.28);
  if (uran) ring(false, 'rgba(180,245,255,.55)', r * 1.55, r * 0.22, 1.05, r * 0.1);

  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, 6.2832);
  c.clip();

  const baseMap: Record<PlanetKey, [string, string]> = {
    earth: ['#3d86d6', '#12407e'],
    moon: ['#d0cfcc', '#7d7c7f'],
    mercury: ['#b8a898', '#685f5a'],
    venus: ['#f5cc84', '#b8773c'],
    mars: ['#d8734d', '#8a3a25'],
    ceres: ['#a5b2c4', '#586274'],
    jupiter: ['#e6b685', '#9e6238'],
    europa: ['#e6eff5', '#9eb8cf'],
    saturn: ['#ead2a0', '#b89a66'],
    titan: ['#f0b96b', '#a8642c'],
    uranus: ['#92eef0', '#48a6b8'],
    neptune: ['#5b8ef2', '#1c3e9e'],
    pluto: ['#e0c6cf', '#8c697a'],
    proxima: ['#7ad4b8', '#224f73'],
    starlight: ['#ffe89c', '#7a52cc'],
    nebula: ['#ff9ed2', '#3a2b8f'],
  };
  const base = baseMap[k] || baseMap.earth;
  const g = c.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, base[0]);
  g.addColorStop(1, base[1]);
  c.fillStyle = g;
  c.fillRect(cx - r, cy - r, 2 * r, 2 * r);

  const n = (k === 'saturn' || k === 'jupiter' ? 16 : k === 'earth' ? 10 : 14) * (r > 140 ? 4 : 1);
  for (let i = 0; i < n; i++) {
    const x = cx + (q() * 2 - 1) * r;
    const y = cy + (q() * 2 - 1) * r * 0.9;
    if (k === 'saturn' || k === 'jupiter') {
      c.fillStyle =
        k === 'jupiter'
          ? `rgba(${q() < 0.5 ? '170,95,55' : '255,232,200'},${0.2 + q() * 0.25})`
          : `rgba(${q() < 0.5 ? '150,110,60' : '250,235,200'},${0.15 + q() * 0.2})`;
      c.fillRect(cx - r, y, 2 * r, r * (0.04 + q() * 0.08));
    } else if (k === 'venus' || k === 'neptune' || k === 'uranus' || k === 'titan') {
      c.fillStyle =
        k === 'titan'
          ? `rgba(255,220,145,${0.16 + q() * 0.18})`
          : `rgba(255,255,255,${0.12 + q() * 0.18})`;
      c.beginPath();
      c.ellipse(x, y, r * (0.3 + q() * 0.35), r * (0.05 + q() * 0.07), -0.1, 0, 6.3);
      c.fill();
    } else if (k === 'earth') {
      c.fillStyle = 'rgba(70,138,68,.9)';
      c.beginPath();
      c.ellipse(x, y, r * (0.1 + q() * 0.2), r * (0.07 + q() * 0.12), q() * 3, 0, 6.3);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.ellipse(cx + (q() * 2 - 1) * r, cy + (q() * 2 - 1) * r, r * 0.3, r * 0.05, q(), 0, 6.3);
      c.fill();
    } else if (k === 'europa') {
      c.strokeStyle = `rgba(175,110,92,${0.35 + q() * 0.28})`;
      c.lineWidth = Math.max(1.2, r * 0.025);
      c.beginPath();
      c.moveTo(x - r * 0.35, y - r * 0.22);
      c.quadraticCurveTo(x, y + (q() - 0.5) * r * 0.3, x + r * 0.35, y + r * 0.2);
      c.stroke();
    } else if (k === 'proxima') {
      c.fillStyle = q() < 0.55 ? 'rgba(65,165,130,0.65)' : 'rgba(255,220,190,0.28)';
      c.beginPath();
      c.ellipse(x, y, r * (0.14 + q() * 0.2), r * (0.08 + q() * 0.1), q() * 2, 0, 6.3);
      c.fill();
    } else if (k === 'nebula') {
      const ng = c.createRadialGradient(x, y, 2, x, y, r * (0.28 + q() * 0.28));
      ng.addColorStop(0, q() < 0.5 ? 'rgba(130,240,255,0.45)' : 'rgba(255,155,220,0.52)');
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = ng;
      c.beginPath();
      c.arc(x, y, r * 0.55, 0, 6.3);
      c.fill();
    } else if (k === 'starlight') {
      c.fillStyle = `rgba(255,248,200,${0.25 + q() * 0.4})`;
      c.beginPath();
      c.arc(x, y, r * (0.03 + q() * 0.05), 0, 6.3);
      c.fill();
    } else {
      const cr = r * (0.03 + q() * (k === 'moon' || k === 'mercury' ? 0.09 : 0.06));
      c.fillStyle = 'rgba(30,20,25,.28)';
      c.beginPath();
      c.arc(x, y, cr, 0, 6.3);
      c.fill();
      c.strokeStyle = 'rgba(255,240,220,.25)';
      c.lineWidth = Math.max(1, r * 0.01);
      c.beginPath();
      c.arc(x, y, cr, 0.3, 1.5);
      c.stroke();
    }
  }

  // Signature planet features
  if (k === 'jupiter') {
    c.fillStyle = 'rgba(205,92,62,0.8)';
    c.beginPath();
    c.ellipse(cx + r * 0.24, cy + r * 0.24, r * 0.22, r * 0.12, -0.1, 0, 6.3);
    c.fill();
  } else if (k === 'pluto') {
    c.fillStyle = 'rgba(255,242,235,0.72)';
    c.beginPath();
    c.arc(cx - r * 0.14, cy - r * 0.02, r * 0.2, 0, 6.3);
    c.arc(cx + r * 0.14, cy - r * 0.02, r * 0.2, 0, 6.3);
    c.moveTo(cx - r * 0.32, cy + r * 0.06);
    c.lineTo(cx, cy + r * 0.42);
    c.lineTo(cx + r * 0.32, cy + r * 0.06);
    c.fill();
  } else if (k === 'nebula') {
    c.fillStyle = '#fff9d6';
    [
      [-0.22, -0.15, 0.05],
      [0.2, 0.12, 0.04],
      [0.04, -0.04, 0.07],
      [-0.08, 0.26, 0.035],
    ].forEach(([dx, dy, sr]) => {
      c.beginPath();
      c.arc(cx + dx * r, cy + dy * r, sr * r, 0, 6.3);
      c.fill();
    });
  } else if (k === 'mars' && r < 140) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    c.ellipse(cx, cy - r, r * 0.45, r * 0.14, 0, 0, 6.3);
    c.fill();
  }

  const s = c.createRadialGradient(cx - r * 0.45, cy - r * 0.45, r * 0.1, cx, cy, r * 1.15);
  s.addColorStop(0, 'rgba(255,255,255,.16)');
  s.addColorStop(0.5, 'rgba(0,0,0,0)');
  s.addColorStop(1, k === 'nebula' ? 'rgba(20,8,48,.52)' : 'rgba(0,0,5,.72)');
  c.fillStyle = s;
  c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  c.restore();

  const rimColorMap: Partial<Record<PlanetKey, string>> = {
    earth: 'rgba(120,190,255,.6)',
    venus: 'rgba(255,220,150,.55)',
    mars: 'rgba(255,170,120,.45)',
    europa: 'rgba(210,240,255,.65)',
    titan: 'rgba(255,205,120,.7)',
    uranus: 'rgba(160,250,255,.55)',
    neptune: 'rgba(130,180,255,.6)',
    proxima: 'rgba(120,240,200,.65)',
    starlight: 'rgba(255,232,140,.8)',
    nebula: 'rgba(255,175,230,.85)',
  };
  const rim = rimColorMap[k];
  if (rim) {
    c.strokeStyle = rim;
    c.lineWidth = Math.max(2, r * 0.03);
    c.beginPath();
    c.arc(cx, cy, r, 0, 6.2832);
    c.stroke();
  }
  if (sat) ring(true, 'rgba(222,200,150,.82)', r * 1.72, r * 0.45, -0.3, r * 0.28);
  if (uran) ring(true, 'rgba(180,245,255,.55)', r * 1.55, r * 0.22, 1.05, r * 0.1);
}

function drawDwightBody(
  cv: HTMLCanvasElement,
  p: Point2D[],
  o: OutfitKey,
  gender: MascotGender,
  style: MascotStyle = {}
) {
  const c = cv.getContext('2d');
  if (!c || !p.length) return;
  const W = cv.width;
  const resolvedId: MascotId = style.mascotId || (gender === 'girl' ? 'nova' : 'dwight');
  const isNova = resolvedId === 'nova';
  const isVega = resolvedId === 'vega';
  const isLyra = resolvedId === 'lyra';
  const isAtlas = resolvedId === 'atlas';
  const R = W * (isNova ? 0.305 : isVega ? 0.3 : isLyra ? 0.285 : isAtlas ? 0.335 : 0.38);
  const m = W / 2;
  const r = rng(7);
  c.clearRect(0, 0, W, W);

  const tracePath = () => {
    c.beginPath();
    p.forEach((q, i) => {
      const a = p[(i + 1) % p.length];
      const mx = (q[0] + a[0]) / 2;
      const my = (q[1] + a[1]) / 2;
      if (i === 0) {
        const last = p[p.length - 1];
        c.moveTo(m + ((q[0] + last[0]) / 2) * R, m + ((q[1] + last[1]) / 2) * R);
      }
      c.quadraticCurveTo(m + q[0] * R, m + q[1] * R, m + mx * R, m + my * R);
    });
    c.closePath();
  };

  const novaPal = getNovaPalette(style.novaColor || 'rose');
  const metType: MeteorTypeKey = style.meteorType || 'stony';
  const metPal = getMeteorPalette(style.meteorColor || 'sand');
  const crewPal = getCrewAccent(style.crewAccent || 'cyan');

  // === VEGA THE PULSAR: BACK BEAMS & GYRO RINGS ===
  if (isVega) {
    const halo = c.createRadialGradient(m, m, R * 0.2, m, m, W * 0.45);
    halo.addColorStop(0, `${crewPal.mid}99`);
    halo.addColorStop(0.5, `${crewPal.dark}55`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(m, m, W * 0.45, 0, 6.2832);
    c.fill();

    // Twin tilted pulsar energy jets
    c.save();
    c.translate(m, m);
    c.rotate(-0.58);
    const beam = c.createLinearGradient(0, -W * 0.47, 0, W * 0.47);
    beam.addColorStop(0, 'rgba(255,255,255,0)');
    beam.addColorStop(0.28, `${crewPal.glow}bb`);
    beam.addColorStop(0.5, '#ffffff');
    beam.addColorStop(0.72, `${crewPal.glow}bb`);
    beam.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-26, -W * 0.47);
    c.lineTo(26, -W * 0.47);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-26, W * 0.47);
    c.lineTo(26, W * 0.47);
    c.closePath();
    c.fill();
    c.restore();

    // Back gyro orbital rings
    c.save();
    c.translate(m, m);
    c.rotate(0.45);
    c.strokeStyle = `${crewPal.glow}aa`;
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(0, 0, R * 1.48, R * 0.44, 0, Math.PI, Math.PI * 2);
    c.stroke();
    c.rotate(-0.9);
    c.strokeStyle = `${crewPal.mid}88`;
    c.lineWidth = 5;
    c.beginPath();
    c.ellipse(0, 0, R * 1.38, R * 0.36, 0, Math.PI, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // === LYRA THE COMET: SWEPT TWIN AURORA ION TAILS ===
  if (isLyra) {
    c.save();
    c.translate(m, m);
    c.rotate(-0.36);
    const tail1 = c.createLinearGradient(0, 0, -W * 0.48, 0);
    tail1.addColorStop(0, crewPal.core);
    tail1.addColorStop(0.32, `${crewPal.mid}cc`);
    tail1.addColorStop(1, `${crewPal.dark}00`);
    c.fillStyle = tail1;
    c.beginPath();
    c.moveTo(R * 0.15, -R * 0.72);
    c.quadraticCurveTo(-R * 1.25, -R * 0.85, -W * 0.48, -R * 0.18);
    c.quadraticCurveTo(-R * 1.1, R * 0.12, R * 0.15, R * 0.72);
    c.closePath();
    c.fill();

    // Secondary soft dust tail
    const tail2 = c.createLinearGradient(0, 0, -W * 0.44, R * 0.9);
    tail2.addColorStop(0, `${crewPal.glow}99`);
    tail2.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = tail2;
    c.beginPath();
    c.moveTo(0, -R * 0.45);
    c.quadraticCurveTo(-R * 1.15, R * 0.1, -W * 0.42, R * 0.76);
    c.lineTo(-R * 0.25, R * 0.3);
    c.closePath();
    c.fill();
    c.restore();
  }

  // === ATLAS THE STAR-BOT: HOVER THRUSTERS & ANTENNA ===
  if (isAtlas) {
    const glow = c.createRadialGradient(m, m + R * 0.98, 6, m, m + R * 0.98, R * 0.65);
    glow.addColorStop(0, `${crewPal.glow}cc`);
    glow.addColorStop(0.5, `${crewPal.mid}44`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(m, m + R * 0.98, R * 0.65, 0, 6.2832);
    c.fill();
    // Sleek antenna beacon
    c.strokeStyle = '#9db2cc';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(m, m - R * 0.86);
    c.lineTo(m, m - R * 1.24);
    c.stroke();
    c.fillStyle = crewPal.mid;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(m, m - R * 1.27, 13, 0, 6.2832);
    c.fill();
    c.stroke();
  }

  // === NOVA'S SUPER-RADIANT BACK CORONA & STAR FLARE RAYS ===
  if (isNova) {
    // Wide soft nebula halo
    const halo = c.createRadialGradient(m, m, R * 0.25, m, m, W * 0.49);
    halo.addColorStop(0, novaPal.mid);
    halo.addColorStop(0.45, `${novaPal.outer}99`);
    halo.addColorStop(0.75, `${novaPal.outer}2a`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(m, m, W * 0.49, 0, 6.2832);
    c.fill();

    // Soft outer tilted supernova shock ring (delicate expanding shell)
    c.save();
    c.translate(m, m);
    c.rotate(-0.28);
    c.strokeStyle = `${novaPal.flare}55`;
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(0, 0, R * 1.48, R * 0.56, 0, 0, 6.2832);
    c.stroke();
    c.restore();

    // Radiating luminous star-burst rays (alternating long & short points)
    const rayCount = 12;
    for (let i = 0; i < rayCount; i++) {
      const ang = (i / rayCount) * Math.PI * 2 - Math.PI / 2;
      const isLong = i % 2 === 0;
      const tipR = isLong ? W * 0.475 : W * 0.37;
      const baseSpread = isLong ? 0.14 : 0.12;
      const rayGrad = c.createLinearGradient(
        m + Math.cos(ang) * R * 0.45,
        m + Math.sin(ang) * R * 0.45,
        m + Math.cos(ang) * tipR,
        m + Math.sin(ang) * tipR
      );
      rayGrad.addColorStop(0, novaPal.core);
      rayGrad.addColorStop(0.45, novaPal.mid);
      rayGrad.addColorStop(1, `${novaPal.outer}00`);
      c.fillStyle = rayGrad;
      c.beginPath();
      c.moveTo(m + Math.cos(ang - baseSpread) * R * 0.65, m + Math.sin(ang - baseSpread) * R * 0.65);
      c.quadraticCurveTo(
        m + Math.cos(ang - baseSpread * 0.28) * (tipR * 0.72),
        m + Math.sin(ang - baseSpread * 0.28) * (tipR * 0.72),
        m + Math.cos(ang) * tipR,
        m + Math.sin(ang) * tipR
      );
      c.quadraticCurveTo(
        m + Math.cos(ang + baseSpread * 0.28) * (tipR * 0.72),
        m + Math.sin(ang + baseSpread * 0.28) * (tipR * 0.72),
        m + Math.cos(ang + baseSpread) * R * 0.65,
        m + Math.sin(ang + baseSpread) * R * 0.65
      );
      c.closePath();
      c.fill();
    }
  }

  // Back outfits: Cape & Galaxy Wings
  if (o === 'cape') {
    c.save();
    c.fillStyle = isNova ? novaPal.outer : '#e76f51';
    c.strokeStyle = '#2b2140';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(m - R * 0.65, m - R * 0.1);
    c.quadraticCurveTo(m - R * 1.25, m + R * 0.75, m - R * 0.75, m + R * 1.05);
    c.lineTo(m + R * 0.75, m + R * 1.05);
    c.quadraticCurveTo(m + R * 1.25, m + R * 0.75, m + R * 0.65, m - R * 0.1);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  if (o === 'wings') {
    [-1, 1].forEach((side) => {
      c.save();
      c.translate(m + side * R * 0.72, m);
      c.fillStyle = 'rgba(150,210,255,0.78)';
      c.strokeStyle = '#fff5cf';
      c.lineWidth = 4;
      c.beginPath();
      c.ellipse(side * R * 0.36, -R * 0.25, R * 0.42, R * 0.22, side * -0.45, 0, 6.3);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(255,175,220,0.72)';
      c.beginPath();
      c.ellipse(side * R * 0.28, R * 0.16, R * 0.28, R * 0.16, side * 0.35, 0, 6.3);
      c.fill();
      c.stroke();
      c.restore();
    });
  }

  if (o === 'ring') {
    c.strokeStyle = '#e9c46a';
    c.lineWidth = 14;
    c.beginPath();
    c.ellipse(m, m - R * 0.05, R * 1.25, R * 0.3, -0.25, 3.14, 6.28);
    c.stroke();
  }

  if (isNova) {
    // === NOVA CORE BODY (glowing starlight plasma — NO rock craters!) ===
    tracePath();
    const ng = c.createRadialGradient(m - R * 0.2, m - R * 0.22, R * 0.08, m, m, R * 1.18);
    ng.addColorStop(0, novaPal.core);
    ng.addColorStop(0.42, novaPal.flare);
    ng.addColorStop(0.76, novaPal.mid);
    ng.addColorStop(1, novaPal.outer);
    c.fillStyle = ng;
    c.fill();

    c.save();
    tracePath();
    c.clip();

    // Wispy glowing nebula ribbons inside Nova
    for (let i = 0; i < 6; i++) {
      c.strokeStyle = i % 2 === 0 ? `${novaPal.core}88` : `${novaPal.outer}44`;
      c.lineWidth = 8 + (i % 3) * 5;
      c.lineCap = 'round';
      c.beginPath();
      const ry = m + (r() * 1.5 - 0.75) * R;
      c.moveTo(m - R * 1.1, ry - 18);
      c.bezierCurveTo(m - R * 0.35, ry - 48 + r() * 80, m + R * 0.35, ry + 48 - r() * 80, m + R * 1.1, ry + 12);
      c.stroke();
    }

    // Tiny soft inner starlight sparkles
    for (let i = 0; i < 28; i++) {
      const sx = m + (r() * 2 - 1) * R * 0.85;
      const sy = m + (r() * 2 - 1) * R * 0.85;
      c.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.55})`;
      c.beginPath();
      c.arc(sx, sy, 1.8 + r() * 3.4, 0, 6.2832);
      c.fill();
    }

    // Luminous inner rim glow
    tracePath();
    c.lineWidth = R * 0.14;
    c.strokeStyle = `${novaPal.core}66`;
    c.stroke();
    c.restore();

    // Delicate glowing star outline
    tracePath();
    c.lineWidth = 4.5;
    c.strokeStyle = novaPal.core;
    c.stroke();

    // Cute orbiting diamond sparkles around Nova
    [
      [-1.08, -0.78, 12],
      [1.12, -0.68, 10],
      [1.18, 0.58, 9],
      [-1.15, 0.64, 8],
    ].forEach(([dx, dy, sr]) => {
      const sx = m + dx * R;
      const sy = m + dy * R;
      c.fillStyle = novaPal.core;
      c.beginPath();
      c.moveTo(sx, sy - sr);
      c.quadraticCurveTo(sx, sy, sx + sr, sy);
      c.quadraticCurveTo(sx, sy, sx, sy + sr);
      c.quadraticCurveTo(sx, sy, sx - sr, sy);
      c.quadraticCurveTo(sx, sy, sx, sy - sr);
      c.closePath();
      c.fill();
    });
  } else if (!isVega && !isLyra && !isAtlas) {
    // === DWIGHT THE METEORITE (4 real meteorite types + 5 color tones!) ===
    tracePath();
    const g = c.createRadialGradient(m - R * 0.4, m - R * 0.45, R * 0.05, m, m, R * 1.2);
    if (metType === 'icy') {
      g.addColorStop(0, '#eefaff');
      g.addColorStop(0.45, metPal.light);
      g.addColorStop(1, '#3b6d94');
    } else if (metType === 'iron') {
      g.addColorStop(0, metPal.accent);
      g.addColorStop(0.35, metPal.light);
      g.addColorStop(0.65, metPal.mid);
      g.addColorStop(1, metPal.dark);
    } else {
      g.addColorStop(0, metPal.light);
      g.addColorStop(0.55, metPal.mid);
      g.addColorStop(1, metPal.dark);
    }
    c.fillStyle = g;
    c.fill();

    c.save();
    tracePath();
    c.clip();

    if (metType === 'stony') {
      // Dusty rocky grain & classic craters
      for (let i = 0; i < 850; i++) {
        c.fillStyle =
          r() < 0.5
            ? `rgba(20,12,24,${0.05 + r() * 0.12})`
            : `rgba(255,240,225,${0.04 + r() * 0.1})`;
        c.fillRect(m + (r() * 2 - 1) * R * 1.1, m + (r() * 2 - 1) * R * 1.1, 2 + r() * 3, 2 + r() * 3);
      }
      [
        [-0.4, -0.35, 0.16],
        [0.35, 0.3, 0.2],
        [0.4, -0.45, 0.11],
        [-0.45, 0.4, 0.12],
        [0.05, 0.65, 0.09],
      ].forEach((k) => {
        const x = m + k[0] * R;
        const y = m + k[1] * R;
        const rr = k[2] * R;
        c.fillStyle = 'rgba(35,25,38,.42)';
        c.beginPath();
        c.arc(x, y, rr, 0, 6.3);
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = 'rgba(255,235,215,.4)';
        c.beginPath();
        c.arc(x, y, rr, 0.2, 1.6);
        c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.4)';
        c.beginPath();
        c.arc(x, y, rr, 3.3, 4.8);
        c.stroke();
      });
    } else if (metType === 'iron') {
      // Widmanstätten criss-cross iron-nickel metallic crystal shimmer & sleek sheen
      c.save();
      c.globalAlpha = 0.26;
      for (let i = -8; i <= 8; i++) {
        c.strokeStyle = i % 2 === 0 ? '#ffffff' : '#1b1a2e';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(m - R * 1.2, m + i * 26);
        c.lineTo(m + R * 1.2, m + i * 26 - 90);
        c.stroke();
        c.beginPath();
        c.moveTo(m - R * 1.2, m + i * 28 - 80);
        c.lineTo(m + R * 1.2, m + i * 28 + 30);
        c.stroke();
      }
      c.restore();
      // Diagonal metallic gleam band
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath();
      c.moveTo(m - R * 0.9, m - R * 0.6);
      c.lineTo(m - R * 0.2, m - R * 1.0);
      c.lineTo(m + R * 0.6, m + R * 0.9);
      c.lineTo(m - R * 0.1, m + R * 1.1);
      c.closePath();
      c.fill();
      // Shallow smooth metal dimples
      [
        [-0.42, -0.3, 0.11],
        [0.44, 0.26, 0.14],
        [0.36, -0.42, 0.08],
      ].forEach(([dx, dy, rr]) => {
        c.fillStyle = 'rgba(15,18,32,0.34)';
        c.beginPath();
        c.arc(m + dx * R, m + dy * R, rr * R, 0, 6.3);
        c.fill();
      });
    } else if (metType === 'stonyIron') {
      // Pallasite gem-iron: dark matrix studded with glowing golden-green olivine crystals!
      for (let i = 0; i < 420; i++) {
        c.fillStyle = `rgba(18,12,24,${0.08 + r() * 0.14})`;
        c.fillRect(m + (r() * 2 - 1) * R * 1.1, m + (r() * 2 - 1) * R * 1.1, 3, 3);
      }
      [
        [-0.44, -0.32, 0.16],
        [0.46, 0.34, 0.17],
        [0.38, -0.44, 0.13],
        [-0.46, 0.4, 0.14],
        [0.05, 0.66, 0.12],
        [-0.1, -0.64, 0.1],
        [0.64, -0.02, 0.1],
      ].forEach(([dx, dy, rr]) => {
        const x = m + dx * R;
        const y = m + dy * R;
        const cr = rr * R;
        const gem = c.createRadialGradient(x - cr * 0.25, y - cr * 0.25, 2, x, y, cr);
        gem.addColorStop(0, '#fff3a8');
        gem.addColorStop(0.55, '#9be06c');
        gem.addColorStop(1, '#3b6e35');
        c.fillStyle = gem;
        c.strokeStyle = 'rgba(255,245,200,0.75)';
        c.lineWidth = 2.5;
        c.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * 6.2832 + dx * 3;
          const vx = x + Math.cos(a) * cr * (s % 2 === 0 ? 1 : 0.85);
          const vy = y + Math.sin(a) * cr * (s % 2 === 0 ? 1 : 0.85);
          if (s === 0) c.moveTo(vx, vy);
          else c.lineTo(vx, vy);
        }
        c.closePath();
        c.fill();
        c.stroke();
      });
    } else {
      // Icy Comet: bright crystalline frost cracks & sparkling snow flecks
      c.strokeStyle = 'rgba(230,250,255,0.68)';
      c.lineWidth = 4;
      [
        [-0.6, -0.3, -0.1, -0.25, -0.45, 0.2],
        [0.45, -0.55, 0.22, -0.1, 0.55, 0.45],
        [-0.25, 0.4, 0.1, 0.55, 0.35, 0.35],
      ].forEach(([x1, y1, x2, y2, x3, y3]) => {
        c.beginPath();
        c.moveTo(m + x1 * R, m + y1 * R);
        c.lineTo(m + x2 * R, m + y2 * R);
        c.lineTo(m + x3 * R, m + y3 * R);
        c.stroke();
      });
      for (let i = 0; i < 45; i++) {
        c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.55})`;
        c.beginPath();
        c.arc(m + (r() * 2 - 1) * R * 0.95, m + (r() * 2 - 1) * R * 0.95, 2 + r() * 4.5, 0, 6.3);
        c.fill();
      }
      // Subtle icy craters
      [
        [-0.38, -0.35, 0.13],
        [0.36, 0.28, 0.16],
      ].forEach(([dx, dy, rr]) => {
        c.fillStyle = 'rgba(40,85,120,0.28)';
        c.beginPath();
        c.arc(m + dx * R, m + dy * R, rr * R, 0, 6.3);
        c.fill();
      });
    }

    tracePath();
    c.lineWidth = R * 0.25;
    c.strokeStyle = metType === 'icy' ? 'rgba(180,240,255,.35)' : 'rgba(10,5,20,.4)';
    c.stroke();
    c.restore();

    tracePath();
    c.lineWidth = 5;
    c.strokeStyle = metType === 'icy' ? '#2c4c70' : '#2b2140';
    c.stroke();
  }

  // Draw Cosmic Crew body cleanly right on top of back beams / tails / hover glow
  if (isVega || isLyra || isAtlas) {
    tracePath();
    if (isVega) {
      const vg = c.createRadialGradient(m - R * 0.22, m - R * 0.22, R * 0.08, m, m, R * 1.1);
      vg.addColorStop(0, crewPal.core);
      vg.addColorStop(0.45, crewPal.mid);
      vg.addColorStop(1, crewPal.dark);
      c.fillStyle = vg;
      c.fill();
      c.strokeStyle = crewPal.core;
      c.lineWidth = 4;
      c.stroke();

      // Front gyro orbital rings
      c.save();
      c.translate(m, m);
      c.rotate(0.45);
      c.strokeStyle = crewPal.glow;
      c.lineWidth = 7;
      c.beginPath();
      c.ellipse(0, 0, R * 1.48, R * 0.44, 0, 0, Math.PI);
      c.stroke();
      c.restore();
    } else if (isLyra) {
      const lg = c.createLinearGradient(m - R, m - R, m + R, m + R);
      lg.addColorStop(0, crewPal.core);
      lg.addColorStop(0.48, crewPal.mid);
      lg.addColorStop(1, crewPal.dark);
      c.fillStyle = lg;
      c.fill();

      c.save();
      tracePath();
      c.clip();
      // Crystalline icy facets
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath();
      c.moveTo(m - R, m - R * 0.4);
      c.lineTo(m + R * 0.2, m - R);
      c.lineTo(m + R * 0.4, m);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.14)';
      c.beginPath();
      c.moveTo(m + R, m - R * 0.1);
      c.lineTo(m + R * 0.2, m + R);
      c.lineTo(m - R * 0.2, m + R * 0.2);
      c.closePath();
      c.fill();
      c.restore();

      tracePath();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 4.5;
      c.stroke();
    } else if (isAtlas) {
      // Sleek matte titanium Star-Bot shell
      const ag = c.createLinearGradient(m - R, m - R, m + R, m + R);
      ag.addColorStop(0, '#eef3f9');
      ag.addColorStop(0.5, '#b6c4d8');
      ag.addColorStop(1, '#586985');
      c.fillStyle = ag;
      c.fill();

      c.save();
      tracePath();
      c.clip();
      // Subtle metallic panel accent stripe
      c.fillStyle = `${crewPal.mid}44`;
      c.fillRect(m - R, m + R * 0.36, R * 2, R * 0.18);
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.beginPath();
      c.ellipse(m - R * 0.35, m - R * 0.55, R * 0.55, R * 0.18, -0.35, 0, 6.2832);
      c.fill();
      c.restore();

      tracePath();
      c.strokeStyle = '#24304a';
      c.lineWidth = 6;
      c.stroke();

      // Side audio/sensor ear pods
      [-1, 1].forEach((side) => {
        c.fillStyle = crewPal.mid;
        c.strokeStyle = '#24304a';
        c.lineWidth = 4;
        c.beginPath();
        if (c.roundRect) c.roundRect(m + side * R * 0.88 - 10, m - 28, 20, 56, 8);
        else c.rect(m + side * R * 0.88 - 10, m - 28, 20, 56);
        c.fill();
        c.stroke();
      });

      // Wide glowing LED visor screen on front
      c.fillStyle = '#0d152b';
      c.strokeStyle = crewPal.mid;
      c.lineWidth = 4.5;
      c.beginPath();
      if (c.roundRect) c.roundRect(m - R * 0.62, m - R * 0.3, R * 1.24, R * 0.56, 26);
      else c.rect(m - R * 0.62, m - R * 0.3, R * 1.24, R * 0.56);
      c.fill();
      c.stroke();
    }
  }

  const top = Math.min(...p.map((q) => q[1])) * R;

  if (o === 'helmet') {
    c.strokeStyle = 'rgba(200,235,255,.9)';
    c.lineWidth = 8;
    c.fillStyle = 'rgba(200,235,255,.18)';
    c.beginPath();
    c.arc(m, m, R * 0.58, 0, 6.3);
    c.fill();
    c.stroke();
  }
  if (o === 'visor') {
    c.fillStyle = 'rgba(111,240,180,0.45)';
    c.strokeStyle = '#2b2140';
    c.lineWidth = 4;
    c.beginPath();
    if (c.roundRect) c.roundRect(m - R * 0.42, m - R * 0.19, R * 0.84, R * 0.24, 14);
    else c.rect(m - R * 0.42, m - R * 0.19, R * 0.84, R * 0.24);
    c.fill();
    c.stroke();
  }
  if (o === 'scarf') {
    c.fillStyle = '#ffc060';
    c.strokeStyle = '#2b2140';
    c.lineWidth = 4;
    c.beginPath();
    if (c.roundRect) c.roundRect(m - R * 0.58, m + R * 0.42, R * 1.16, R * 0.18, 12);
    else c.rect(m - R * 0.58, m + R * 0.42, R * 1.16, R * 0.18);
    c.fill();
    c.stroke();
    c.fillStyle = '#f28482';
    c.fillRect(m + R * 0.2, m + R * 0.56, R * 0.18, R * 0.34);
  }
  if (o === 'magnifier') {
    c.save();
    c.translate(m + R * 0.62, m + R * 0.22);
    c.rotate(-0.4);
    c.strokeStyle = '#2b2140';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(0, R * 0.18);
    c.lineTo(0, R * 0.48);
    c.stroke();
    c.fillStyle = 'rgba(180,240,255,0.45)';
    c.strokeStyle = '#ffc060';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, 0, R * 0.22, 0, 6.3);
    c.fill();
    c.stroke();
    c.restore();
  }
  if (o === 'cap') {
    c.fillStyle = isNova ? novaPal.outer : '#e76f51';
    c.beginPath();
    c.ellipse(m, m + top + 8, R * 0.4, R * 0.2, 0, 3.14, 6.28);
    c.fill();
    c.fillRect(m - R * 0.55, m + top + 4, R * 0.75, 10);
  }
  if (o === 'crown') {
    c.save();
    c.translate(m, m + top + 4);
    c.fillStyle = '#7fd4ff';
    c.strokeStyle = '#ffc060';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-R * 0.34, 8);
    c.lineTo(-R * 0.38, -R * 0.28);
    c.lineTo(-R * 0.14, -R * 0.08);
    c.lineTo(0, -R * 0.38);
    c.lineTo(R * 0.14, -R * 0.08);
    c.lineTo(R * 0.38, -R * 0.28);
    c.lineTo(R * 0.34, 8);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  // Cute starry bow accent for Nova when not wearing cap/crown
  if (isNova && o !== 'cap' && o !== 'crown') {
    c.save();
    c.translate(m + R * 0.34, m + top + R * 0.12);
    c.rotate(0.28);
    c.fillStyle = novaPal.core;
    c.strokeStyle = novaPal.outer;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-R * 0.24, -R * 0.18, -R * 0.26, R * 0.04);
    c.quadraticCurveTo(-R * 0.18, R * 0.16, 0, 0);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(R * 0.24, -R * 0.18, R * 0.26, R * 0.04);
    c.quadraticCurveTo(R * 0.18, R * 0.16, 0, 0);
    c.fill();
    c.stroke();
    c.fillStyle = '#ffc060';
    c.beginPath();
    c.arc(0, 0, R * 0.075, 0, 6.3);
    c.fill();
    c.stroke();
    c.restore();
  }
}

function getBodyCanvas(
  p: Point2D[],
  o: OutfitKey,
  gender: MascotGender,
  style: MascotStyle = {}
): HTMLCanvasElement {
  const sig = `${style.mascotId || gender}_${style.crewAccent || 'cyan'}_${style.novaColor || 'rose'}_${style.meteorType || 'stony'}_${style.meteorColor || 'sand'}_${o}_${p.length}_${p[0]?.[0] ?? 0}_${p[0]?.[1] ?? 0}_${p[10]?.[0] ?? 0}_${p[20]?.[1] ?? 0}`;
  let oc = bodyCache.get(sig);
  if (!oc) {
    if (bodyCache.size > 48) bodyCache.clear();
    oc = document.createElement('canvas');
    oc.width = 520;
    oc.height = 520;
    drawDwightBody(oc, p, o, gender, style);
    bodyCache.set(sig, oc);
  }
  return oc;
}

function drawFace(c: CanvasRenderingContext2D, m: number, R: number, L: DwightLook, gender: MascotGender) {
  const md = L.mood;
  const lid = Math.max(L.blink, md === 'sleepy' ? 0.55 : 0);
  const eh = Math.max(0.08, 1 - lid);
  const eo = md === 'wow' ? 1.2 : 1;
  const D = '#2b2140';
  c.lineCap = 'round';

  if (md === 'proud' || md === 'happy' || gender === 'girl' || gender === 'nonbinary') {
    const blush = md === 'proud' ? 0.45 : gender === 'girl' ? 0.34 : gender === 'nonbinary' ? 0.26 : 0.2;
    c.fillStyle = `rgba(255,120,150,${blush})`;
    [-0.4, 0.4].forEach((x) => {
      c.beginPath();
      c.arc(m + x * R, m + 0.14 * R, R * 0.085, 0, 6.3);
      c.fill();
    });
  }

  [-0.22, 0.22].forEach((x) => {
    const ex = m + x * R;
    const ey = m - 0.05 * R;
    const erx = R * 0.11 * eo;
    const ery = R * 0.11 * eo * eh;

    // Gentle eyelashes for Nova
    if (gender === 'girl' && eh > 0.3) {
      const side = x < 0 ? -1 : 1;
      c.strokeStyle = D;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(ex + side * erx * 0.65, ey - ery * 0.55);
      c.lineTo(ex + side * (erx * 0.65 + R * 0.055), ey - ery * 0.55 - R * 0.045);
      c.moveTo(ex + side * erx * 0.9, ey - ery * 0.18);
      c.lineTo(ex + side * (erx * 0.9 + R * 0.06), ey - ery * 0.18 - R * 0.02);
      c.stroke();
    }

    c.fillStyle = '#fff';
    c.strokeStyle = D;
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(ex, ey, erx, ery, 0, 0, 6.3);
    c.fill();
    c.stroke();

    c.fillStyle = D;
    c.beginPath();
    c.ellipse(ex, m - 0.04 * R, R * 0.06, R * 0.06 * eh, 0, 0, 6.3);
    c.fill();

    if (eh > 0.5) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(ex + R * 0.02, m - 0.07 * R, R * 0.02, 0, 6.3);
      c.fill();
    }

    const by = { happy: 0.2, proud: 0.24, sleepy: 0.14, wow: 0.3 }[md] || 0.2;
    c.strokeStyle = D;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(ex, m - by * R + R * 0.12, R * 0.12, 3.6, 5.8);
    c.stroke();
  });

  c.strokeStyle = D;
  c.lineWidth = 6;
  c.fillStyle = D;
  if (L.talk > 0) {
    c.beginPath();
    c.ellipse(m, m + 0.17 * R, R * 0.1, R * (0.025 + 0.09 * L.talk), 0, 0, 6.3);
    c.fill();
  } else if (md === 'wow') {
    c.beginPath();
    c.arc(m, m + 0.17 * R, R * 0.06, 0, 6.3);
    c.fill();
  } else if (md === 'sleepy') {
    c.beginPath();
    c.arc(m, m + 0.1 * R, R * 0.1, 0.3, 2.8);
    c.stroke();
  } else if (md === 'proud') {
    c.beginPath();
    c.arc(m, m + 0.05 * R, R * 0.26, 0.2, 2.95);
    c.stroke();
  } else {
    c.beginPath();
    c.arc(m, m + 0.08 * R, R * 0.2, 0.25, 2.9);
    c.stroke();
  }
}

export function drawDwight(
  cv: HTMLCanvasElement,
  p: Point2D[],
  o: OutfitKey,
  look: DwightLook,
  gender: MascotGender = 'boy',
  style: MascotStyle = {}
) {
  const c = cv.getContext('2d');
  if (!c || !p.length) return;
  const W = cv.width;
  const resolvedId: MascotId = style.mascotId || (gender === 'girl' ? 'nova' : 'dwight');
  const R = W * (resolvedId === 'nova' ? 0.305 : resolvedId === 'vega' ? 0.3 : resolvedId === 'lyra' ? 0.285 : resolvedId === 'atlas' ? 0.335 : 0.38);
  const m = W / 2;
  c.clearRect(0, 0, W, W);
  c.save();
  c.translate(m, m + look.dy);
  c.rotate(look.rot);
  c.translate(-m, -m);
  c.drawImage(getBodyCanvas(p, o, gender, style), 0, 0, W, W);

  if (resolvedId === 'atlas') {
    // Sleek glowing LED visor eyes for Atlas the Star-Bot
    const crewPal = getCrewAccent(style.crewAccent || 'cyan');
    const eh = Math.max(0.12, 1 - Math.max(look.blink, look.mood === 'sleepy' ? 0.55 : 0));
    c.fillStyle = crewPal.glow;
    [-0.26, 0.26].forEach((ox) => {
      c.beginPath();
      if (c.roundRect) {
        c.roundRect(m + ox * R - R * 0.14, m - R * 0.12 * eh, R * 0.28, Math.max(8, R * 0.2 * eh), 12);
      } else {
        c.rect(m + ox * R - R * 0.14, m - R * 0.12 * eh, R * 0.28, Math.max(8, R * 0.2 * eh));
      }
      c.fill();
    });
    if (look.talk > 0) {
      c.fillStyle = crewPal.core;
      c.fillRect(m - R * 0.12, m + R * 0.13, R * 0.24, Math.max(4, R * 0.08 * look.talk));
    } else if (look.mood === 'proud') {
      c.strokeStyle = crewPal.core;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(m, m + R * 0.08, R * 0.12, 0.25, Math.PI - 0.25);
      c.stroke();
    }
  } else {
    drawFace(c, m, R, look, gender);
  }
  c.restore();
}

export function drawConstCartoon(
  cv: HTMLCanvasElement,
  id: ConstellationId,
  t: number,
  animOn: boolean,
  transparentBg = false
) {
  const c = cv.getContext('2d');
  if (!c) return;
  const W = cv.width;
  const H = cv.height;
  const cx = W / 2;
  const cy = H / 2;
  const tm = animOn ? t * 0.003 : 0;
  const bob = animOn ? Math.sin(tm) * 5 : 0;
  c.clearRect(0, 0, W, H);

  if (!transparentBg) {
    const bg = c.createRadialGradient(cx, cy, 10, cx, cy, W * 0.5);
    bg.addColorStop(0, 'rgba(80,115,210,0.28)');
    bg.addColorStop(1, 'rgba(7,11,28,0)');
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,245,195,0.75)';
    [
      [28, 34, 2],
      [184, 40, 2.5],
      [40, 180, 2],
      [186, 174, 2],
    ].forEach((s, i) => {
      const r = s[2] * (animOn ? 0.8 + 0.4 * Math.sin(tm * 1.5 + i) : 1);
      c.beginPath();
      c.arc(s[0], s[1], r, 0, 6.3);
      c.fill();
    });
  }

  c.save();
  c.translate(cx, cy + bob);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  if (id === 'ori') {
    c.fillStyle = '#5c7cfa';
    c.beginPath();
    c.moveTo(-42, 20);
    c.quadraticCurveTo(0, -20, 42, 20);
    c.lineTo(48, 68);
    c.lineTo(-48, 68);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffc060';
    c.fillRect(-34, 36, 68, 12);
    [-16, 0, 16].forEach((bx) => {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(bx, 42, 4, 0, 6.3);
      c.fill();
    });
    c.fillStyle = '#ffd8b8';
    c.beginPath();
    c.arc(0, -14, 28, 0, 6.3);
    c.fill();
    c.fillStyle = '#3b2d54';
    c.beginPath();
    c.arc(0, -22, 28, Math.PI, 2 * Math.PI);
    c.fill();
    [-10, 10].forEach((ex) => {
      c.fillStyle = '#2b2140';
      c.beginPath();
      c.arc(ex, -14, 4, 0, 6.3);
      c.fill();
    });
    c.strokeStyle = '#2b2140';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(0, -6, 8, 0.2, 2.9);
    c.stroke();

    const wAng = animOn ? Math.sin(tm * 1.4) * 0.16 : 0;
    c.save();
    c.translate(42, 14);
    c.rotate(wAng);
    c.strokeStyle = '#e9c46a';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 18);
    c.lineTo(12, -28);
    c.stroke();
    c.fillStyle = '#7fd4ff';
    c.beginPath();
    c.arc(14, -34, 11, 0, 6.3);
    c.fill();
    c.restore();
  } else if (id === 'leo') {
    const wag = animOn ? Math.sin(tm * 1.8) * 0.22 : 0;
    c.save();
    c.translate(-44, 32);
    c.rotate(wag);
    c.strokeStyle = '#f4a261';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-24, -10, -20, -34);
    c.stroke();
    c.fillStyle = '#e76f51';
    c.beginPath();
    c.arc(-20, -36, 9, 0, 6.3);
    c.fill();
    c.restore();

    c.fillStyle = '#f4a261';
    c.beginPath();
    c.ellipse(-6, 28, 36, 26, 0, 0, 6.3);
    c.fill();
    c.fillStyle = '#e76f51';
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * 6.283;
      c.beginPath();
      c.arc(18 + Math.cos(ang) * 26, -10 + Math.sin(ang) * 26, 13, 0, 6.3);
      c.fill();
    }
    c.fillStyle = '#ffd166';
    c.beginPath();
    c.arc(18, -10, 25, 0, 6.3);
    c.fill();
    [10, 26].forEach((ex) => {
      c.fillStyle = '#2b2140';
      c.beginPath();
      c.arc(ex, -14, 4, 0, 6.3);
      c.fill();
    });
    c.fillStyle = '#d65a31';
    c.beginPath();
    c.arc(18, -4, 4.5, 0, 6.3);
    c.fill();
    c.strokeStyle = '#2b2140';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(18, -1, 8, 0.2, 2.9);
    c.stroke();
  } else if (id === 'uma') {
    [-22, 22].forEach((ex) => {
      c.fillStyle = '#90b8e8';
      c.beginPath();
      c.arc(ex, -42, 12, 0, 6.3);
      c.fill();
      c.fillStyle = '#c9e2ff';
      c.beginPath();
      c.arc(ex, -42, 6, 0, 6.3);
      c.fill();
    });
    c.fillStyle = '#90b8e8';
    c.beginPath();
    c.ellipse(0, 26, 42, 36, 0, 0, 6.3);
    c.fill();
    c.beginPath();
    c.arc(0, -18, 30, 0, 6.3);
    c.fill();
    c.fillStyle = '#d8ebff';
    c.beginPath();
    c.ellipse(0, -10, 14, 10, 0, 0, 6.3);
    c.fill();
    [-11, 11].forEach((ex) => {
      c.fillStyle = '#2b2140';
      c.beginPath();
      c.arc(ex, -22, 4, 0, 6.3);
      c.fill();
    });
    c.fillStyle = '#2b2140';
    c.beginPath();
    c.arc(0, -14, 4.5, 0, 6.3);
    c.fill();
    c.strokeStyle = '#2b2140';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, -10, 6, 0.2, 2.9);
    c.stroke();

    const pw = animOn ? Math.sin(tm * 1.5) * 0.25 : 0;
    c.save();
    c.translate(38, 14);
    c.rotate(pw);
    c.fillStyle = '#90b8e8';
    c.beginPath();
    c.ellipse(12, -10, 11, 16, 0.4, 0, 6.3);
    c.fill();
    c.restore();
  } else if (id === 'peg') {
    const flap = animOn ? Math.sin(tm * 2) * 0.22 : 0;
    c.save();
    c.translate(-6, -4);
    c.rotate(-0.3 + flap);
    c.fillStyle = '#eef5ff';
    c.beginPath();
    c.ellipse(-24, -18, 30, 15, -0.5, 0, 6.3);
    c.fill();
    c.restore();
    c.fillStyle = '#b8d8ff';
    c.beginPath();
    c.ellipse(-4, 24, 36, 22, 0, 0, 6.3);
    c.fill();
    c.beginPath();
    c.moveTo(14, 14);
    c.lineTo(26, -26);
    c.lineTo(44, -14);
    c.lineTo(28, 22);
    c.closePath();
    c.fill();
    c.beginPath();
    c.ellipse(32, -20, 20, 14, 0.3, 0, 6.3);
    c.fill();
    c.fillStyle = '#ffd470';
    [-6, 6, 18].forEach((m, i) => {
      c.beginPath();
      c.arc(16 - i * 4, -28 + i * 10, 7, 0, 6.3);
      c.fill();
    });
    c.fillStyle = '#2b2140';
    c.beginPath();
    c.arc(34, -23, 3.5, 0, 6.3);
    c.fill();
  } else if (id === 'dra') {
    const df = animOn ? Math.sin(tm * 2) * 0.2 : 0;
    c.save();
    c.translate(-10, -6);
    c.rotate(df);
    c.fillStyle = '#48bfe3';
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-48, -40, -42, 8);
    c.closePath();
    c.fill();
    c.restore();
    c.fillStyle = '#56cfe1';
    c.beginPath();
    c.ellipse(-8, 28, 36, 24, 0, 0, 6.3);
    c.fill();
    c.beginPath();
    c.arc(20, -12, 24, 0, 6.3);
    c.fill();
    c.fillStyle = '#ffd470';
    [-4, 8].forEach((hx) => {
      c.beginPath();
      c.arc(20 + hx, -36, 6, 0, 6.3);
      c.fill();
    });
    c.fillStyle = '#2b2140';
    c.beginPath();
    c.arc(26, -16, 4, 0, 6.3);
    c.fill();
    c.strokeStyle = '#2b2140';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(26, -8, 8, 0.2, 2.8);
    c.stroke();
    [0, 1].forEach((i) => {
      const bx = 52 + i * 16 + (animOn ? Math.sin(tm + i) * 4 : 0);
      const by = -14 - i * 12;
      c.fillStyle = 'rgba(255,220,130,0.85)';
      c.beginPath();
      c.arc(bx, by, 5 - i * 1.2, 0, 6.3);
      c.fill();
    });
  } else if (id === 'cas') {
    c.fillStyle = '#ff99c8';
    c.beginPath();
    c.moveTo(-46, 28);
    c.lineTo(-40, -24);
    c.lineTo(-16, 6);
    c.lineTo(0, -32);
    c.lineTo(16, 6);
    c.lineTo(40, -24);
    c.lineTo(46, 28);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffd470';
    c.fillRect(-46, 22, 92, 14);
    [
      [-40, -24],
      [0, -32],
      [40, -24],
      [-16, 6],
      [16, 6],
    ].forEach((p) => {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(p[0], p[1], 6, 0, 6.3);
      c.fill();
    });
  } else {
    const sf = animOn ? Math.sin(tm * 1.7) * 0.18 : 0;
    c.save();
    c.translate(-8, 6);
    c.rotate(sf);
    c.fillStyle = '#e6f4ff';
    c.beginPath();
    c.ellipse(-18, -18, 34, 16, -0.5, 0, 6.3);
    c.fill();
    c.restore();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(-4, 22, 36, 20, 0, 0, 6.3);
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 14;
    c.beginPath();
    c.moveTo(22, 16);
    c.quadraticCurveTo(36, -10, 22, -28);
    c.stroke();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(24, -28, 11, 0, 6.3);
    c.fill();
    c.fillStyle = '#ffc060';
    c.beginPath();
    c.moveTo(32, -30);
    c.lineTo(48, -24);
    c.lineTo(32, -20);
    c.closePath();
    c.fill();
    c.fillStyle = '#2b2140';
    c.beginPath();
    c.arc(26, -30, 2.8, 0, 6.3);
    c.fill();
  }

  c.restore();
}
