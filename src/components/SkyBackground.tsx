import { useEffect, useRef, useState } from 'react';
import { rng } from '../utils/dwightMath';

const NEBULA_BG_URL = '/src/assets/images/cosmos_nebula_3d_1797643156045.jpg';

interface StarNode {
  x: number;
  y: number;
  depth: number; // 0.25 (far) .. 1.0 (near)
  s: number;
  c: number;
  ph: number;
  sp: number;
  spike: boolean;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface SkyField {
  stars: StarNode[];
  motes: DustMote[];
  gal: { x: number; y: number; s: number; sp: HTMLCanvasElement; tilt: number; spd: number; depth: number }[];
  halos: HTMLCanvasElement[];
  pal: string[];
}

interface SkyBackgroundProps {
  enabled: boolean;
  animated: boolean;
}

export function SkyBackground({ enabled, animated }: SkyBackgroundProps) {
  const nebulaRef = useRef<HTMLDivElement | null>(null);
  const fxRef = useRef<HTMLCanvasElement | null>(null);
  const fieldRef = useRef<SkyField | null>(null);
  const animRef = useRef(animated);
  const enabledRef = useRef(enabled);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  animRef.current = animated;
  enabledRef.current = enabled;

  // Track gentle pointer parallax (normalized -1..1) only when animations are allowed
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!animRef.current || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    const onLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const build = () => {
      const fx = fxRef.current;
      if (!fx) return;

      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      fx.width = Math.round(w * dpr);
      fx.height = Math.round(h * dpr);

      const q = rng(41);
      const u = Math.min(w, h);
      const pal = [
        '255,255,255',
        '194,224,255',
        '255,226,188',
        '226,196,255',
        '174,244,230',
      ];

      // Pre-render ultra-soft radial halo sprites for smooth GPU-friendly glow
      const halos = pal.map((col) => {
        const hc = document.createElement('canvas');
        hc.width = 64;
        hc.height = 64;
        const x = hc.getContext('2d')!;
        const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${col},0.55)`);
        g.addColorStop(0.45, `rgba(${col},0.16)`);
        g.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
        return hc;
      });

      // 3-tier depth starfield (far pinpoints, mid stars, near featured stars)
      const stars: StarNode[] = [];
      for (let i = 0; i < 165; i++) {
        const rDepth = q();
        const depth = rDepth < 0.55 ? 0.25 + q() * 0.2 : rDepth < 0.85 ? 0.5 + q() * 0.22 : 0.78 + q() * 0.24;
        const isNear = depth > 0.78;
        stars.push({
          x: q() * w,
          y: q() * h,
          depth,
          s: isNear ? 1.55 + q() * 1.15 : 0.45 + depth * 1.15,
          c: (q() * pal.length) | 0,
          ph: q() * 6.28,
          // Gentle, low-frequency shimmer (safe, calming — never rapid flashing)
          sp: 0.00035 + q() * 0.0006,
          spike: isNear && q() < 0.52,
        });
      }

      // Soft out-of-focus foreground dust motes for tangible 3D depth-of-field
      const moteColors = ['140,210,255', '210,175,255', '255,215,175', '150,240,220'];
      const motes: DustMote[] = [];
      for (let i = 0; i < 20; i++) {
        motes.push({
          x: q() * w,
          y: q() * h,
          r: 18 + q() * 44,
          vx: (q() - 0.5) * 0.06,
          vy: -0.02 - q() * 0.045,
          alpha: 0.025 + q() * 0.04,
          color: moteColors[(q() * moteColors.length) | 0],
        });
      }

      // Two subtle distant tilted spiral galaxies for layered cosmic depth
      const gal = [
        { gx: 0.82, gy: 0.17, gs: 0.16, col: '215,185,255', tilt: -0.45, depth: 0.35 },
        { gx: 0.14, gy: 0.72, gs: 0.13, col: '150,215,245', tilt: 0.38, depth: 0.45 },
      ].map(({ gx, gy, gs, col, tilt, depth }, j) => {
        const s = Math.max(48, Math.round(u * gs));
        const sp = document.createElement('canvas');
        sp.width = s * 2;
        sp.height = s * 2;
        const x = sp.getContext('2d')!;
        const core = x.createRadialGradient(s, s, 0, s, s, s * 0.55);
        core.addColorStop(0, 'rgba(255,248,236,0.58)');
        core.addColorStop(0.45, `rgba(${col},0.22)`);
        core.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = core;
        x.beginPath();
        x.arc(s, s, s * 0.55, 0, 6.3);
        x.fill();
        for (let k = 0; k < 520; k++) {
          const d = Math.pow(q(), 0.75) * s * 0.94;
          const a = (q() < 0.5 ? 0 : Math.PI) + (d / s) * 4.4 + (q() - 0.5) * 0.75;
          x.fillStyle = `rgba(${col},${0.38 * (1 - d / s) + 0.05})`;
          x.fillRect(s + Math.cos(a) * d, s + Math.sin(a) * d, 1.6, 1.6);
        }
        return {
          x: w * gx,
          y: h * gy,
          s,
          sp,
          tilt,
          spd: (j % 2 ? -1 : 1) * 0.000018,
          depth,
        };
      });

      fieldRef.current = { stars, motes, gal, halos, pal };
    };

    const drawFrame = (t: number, isAnimated: boolean) => {
      const fx = fxRef.current;
      const st = fieldRef.current;
      if (!fx || !st || !enabledRef.current) return;
      const c = fx.getContext('2d');
      if (!c) return;

      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      const w = fx.width / dpr;
      const h = fx.height / dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);

      // Calm smooth lerp toward pointer position (zero jitter)
      const pt = pointerTargetRef.current;
      const ps = pointerSmoothRef.current;
      if (isAnimated) {
        ps.x += (pt.x - ps.x) * 0.035;
        ps.y += (pt.y - ps.y) * 0.035;
      } else {
        ps.x = 0;
        ps.y = 0;
      }

      // Gently shift distant 3D nebula layer via compositor-only transform
      if (nebulaRef.current) {
        const nx = -ps.x * 11;
        const ny = -ps.y * 8;
        nebulaRef.current.style.transform = isAnimated
          ? `scale(1.07) translate3d(${nx.toFixed(2)}px, ${ny.toFixed(2)}px, 0)`
          : 'scale(1.02)';
      }

      // 1) Soft out-of-focus cosmic depth dust motes
      st.motes.forEach((m) => {
        if (isAnimated) {
          m.x = (m.x + m.vx + w + m.r * 2) % (w + m.r * 2) - m.r;
          m.y = (m.y + m.vy + h + m.r * 2) % (h + m.r * 2) - m.r;
        }
        const ox = m.x - ps.x * 26;
        const oy = m.y - ps.y * 20;
        const mg = c.createRadialGradient(ox, oy, 0, ox, oy, m.r);
        mg.addColorStop(0, `rgba(${m.color},${m.alpha})`);
        mg.addColorStop(1, `rgba(${m.color},0)`);
        c.fillStyle = mg;
        c.beginPath();
        c.arc(ox, oy, m.r, 0, 6.3);
        c.fill();
      });

      // 2) Subtle tilted spiral galaxies floating in the mid-ground
      st.gal.forEach((g) => {
        const ox = g.x - ps.x * (18 * g.depth);
        const oy = g.y - ps.y * (14 * g.depth);
        c.save();
        c.translate(ox, oy);
        c.rotate(g.tilt);
        c.scale(1, 0.42);
        if (isAnimated) c.rotate(t * g.spd);
        c.globalAlpha = 0.62;
        c.drawImage(g.sp, -g.s, -g.s, g.s * 2, g.s * 2);
        c.restore();
      });

      // 3) Multi-plane parallax starfield (calm ultra-slow shimmer, never strobing)
      st.stars.forEach((s) => {
        const ox = ((s.x - ps.x * (30 * s.depth)) % w + w) % w;
        const oy = ((s.y - ps.y * (22 * s.depth)) % h + h) % h;
        const a = isAnimated ? 0.72 + 0.24 * Math.sin(t * s.sp + s.ph) : 0.85;
        c.globalAlpha = a;

        if (s.depth > 0.68) {
          const r = s.s * 6.5;
          c.drawImage(st.halos[s.c], ox - r, oy - r, r * 2, r * 2);
        }

        if (s.spike) {
          const len = s.s * 3.9;
          c.strokeStyle = `rgba(${st.pal[s.c]},0.42)`;
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(ox - len, oy);
          c.lineTo(ox + len, oy);
          c.moveTo(ox, oy - len);
          c.lineTo(ox, oy + len);
          c.stroke();
        }

        c.fillStyle = `rgb(${st.pal[s.c]})`;
        c.beginPath();
        c.arc(ox, oy, s.s, 0, 6.3);
        c.fill();
      });
      c.globalAlpha = 1;
    };

    build();
    drawFrame(0, false);

    let raf = 0;
    const onResize = () => {
      build();
      drawFrame(animRef.current ? performance.now() : 0, animRef.current);
    };
    window.addEventListener('resize', onResize);

    const tick = (t: number) => {
      if (enabledRef.current && animRef.current) {
        drawFrame(t, true);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Re-render static clean frame immediately when animations are turned off (seizure-safe / sensory toggle)
  useEffect(() => {
    if (!animated && enabled && nebulaRef.current) {
      nebulaRef.current.style.transform = 'scale(1.02)';
      const fx = fxRef.current;
      const st = fieldRef.current;
      if (!fx || !st) return;
      const c = fx.getContext('2d');
      if (!c) return;
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      const w = fx.width / dpr;
      const h = fx.height / dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);

      st.gal.forEach((g) => {
        c.save();
        c.translate(g.x, g.y);
        c.rotate(g.tilt);
        c.scale(1, 0.42);
        c.globalAlpha = 0.6;
        c.drawImage(g.sp, -g.s, -g.s, g.s * 2, g.s * 2);
        c.restore();
      });
      st.stars.forEach((s) => {
        c.globalAlpha = 0.84;
        if (s.depth > 0.68) {
          const r = s.s * 6.5;
          c.drawImage(st.halos[s.c], s.x - r, s.y - r, r * 2, r * 2);
        }
        c.fillStyle = `rgb(${st.pal[s.c]})`;
        c.beginPath();
        c.arc(s.x, s.y, s.s, 0, 6.3);
        c.fill();
      });
      c.globalAlpha = 1;
    }
  }, [animated, enabled]);

  if (!enabled) return null;

  return (
    <div className="sky-bg-root fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Deep Volumetric 3D Nebula Layer */}
      <div
        ref={nebulaRef}
        className="sky-canvas absolute inset-0 will-change-transform transition-transform duration-300 ease-out"
        style={{
          background:
            'radial-gradient(ellipse at 20% 20%, rgba(44, 118, 152, 0.35), transparent 55%), radial-gradient(ellipse at 82% 28%, rgba(108, 72, 168, 0.35), transparent 58%), radial-gradient(ellipse at 52% 95%, rgba(186, 128, 92, 0.18), transparent 50%), linear-gradient(180deg, #05091a 0%, #0b1130 55%, #120f35 100%)',
        }}
      >
        {!imgFailed && (
          <img
            src={NEBULA_BG_URL}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover opacity-82"
          />
        )}
      </div>

      {/* Multi-Plane 3D Parallax Stars, Galaxies & Soft Depth Dust */}
      <canvas
        ref={fxRef}
        className="fx-canvas absolute inset-0 w-full h-full"
      />

      {/* Atmospheric Depth Vignette & Soft Horizon Glow (improves foreground legibility & 3D framing) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(8, 13, 36, 0.12) 0%, rgba(5, 8, 24, 0.56) 72%, rgba(3, 5, 16, 0.86) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[36vh]"
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 10, 28, 0) 0%, rgba(6, 10, 28, 0.42) 100%)',
        }}
      />
    </div>
  );
}
