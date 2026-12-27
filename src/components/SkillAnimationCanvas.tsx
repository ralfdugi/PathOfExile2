import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ASSET_IMAGES } from '../data/poe2Data';

export type SkillAnimId =
  | 'spark'
  | 'orb-of-storms'
  | 'ember-fusillade'
  | 'frost-bomb'
  | 'flame-wall'
  | 'firestorm'
  | 'comet'
  | 'mana-tempest'
  | 'elemental-weakness'
  | 'mana-remnants'
  | 'sigil-of-power';

const SKILL_BACKDROP: Record<string, string> = {
  spark: ASSET_IMAGES.sceneLightning,
  'orb-of-storms': ASSET_IMAGES.sceneLightning,
  'mana-tempest': ASSET_IMAGES.sceneLightning,
  'mana-remnants': ASSET_IMAGES.sceneLightning,
  'frost-bomb': ASSET_IMAGES.sceneCold,
  comet: ASSET_IMAGES.sceneCold,
  'elemental-weakness': ASSET_IMAGES.frostSigil,
  'ember-fusillade': ASSET_IMAGES.sceneFire,
  'flame-wall': ASSET_IMAGES.sceneFire,
  firestorm: ASSET_IMAGES.sceneFire,
  'sigil-of-power': ASSET_IMAGES.arenaFloor,
};

const SKILL_CAPTION: Record<string, string> = {
  spark: 'Odbijające się pociski Spark · zyskują łańcuchy przy Branching Bolts',
  'orb-of-storms': 'Kula wyzwala pioruny za każde szybkie zaklęcie rzucone obok',
  'ember-fusillade': 'Szybka salwa żarów (0.40 s) — triggeruje Orb of Storms',
  'frost-bomb': 'Pulsujące odliczanie (0.80 s) → eksplozja i Exposure (-20–50%)',
  'flame-wall': 'Pociski przelatujące przez ścianę zyskują dodatkowe obrażenia ognia',
  firestorm: 'Deszcz meteorów zadający ciągłe obrażenia na obszarze bossa',
  comet: 'Potężny pocisk mrozu wyzwalany przez Cast on Elemental Ailment',
  'mana-tempest': 'Krąg burzy zwiększa moc zaklęć kosztem wysokiego zużycia many',
  'elemental-weakness': 'Klątwa obniża odporności żywiołów bossów w trudnych starciach',
  'mana-remnants': 'Zbieranie pozostałości many podtrzymuje długie rotacje',
  'sigil-of-power': 'Krąg Weapon Set II wzmacnia obrażenia zaklęć w 4 stadiach',
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export const SkillAnimationCanvas: React.FC<{
  skillId: string;
  height?: number;
  showCaption?: boolean;
  defaultPaused?: boolean;
}> = ({ skillId, height = 160, showCaption = true, defaultPaused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState<boolean>(() => {
    if (defaultPaused) return true;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const backdrop = SKILL_BACKDROP[skillId] ?? ASSET_IMAGES.sceneLightning;
  const caption = SKILL_CAPTION[skillId] ?? 'Interaktywny podgląd efektów zaklęcia';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;
    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(240, Math.floor(rect.width * dpr));
      canvas.height = Math.max(120, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const drawLightningBolt = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      segs = 6,
      spread = 14
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        const bx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * spread;
        const by = y1 + (y2 - y1) * t + (Math.random() - 0.5) * spread;
        ctx.lineTo(bx, by);
      }
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.1;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.8;
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
    };

    const renderFrame = (dt: number) => {
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || height;
      time += dt;
      ctx.clearRect(0, 0, w, h);

      // Subtle dark vignette overlay to pop spell VFX over backdrop art
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.15, w * 0.5, h * 0.5, w * 0.65);
      vig.addColorStop(0, 'rgba(9,13,22,0.12)');
      vig.addColorStop(1, 'rgba(9,13,22,0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      if (skillId === 'spark' || skillId === 'mana-remnants') {
        if (Math.random() < 0.45 && particles.length < 34) {
          const ang = (Math.random() - 0.5) * 2.2;
          const speed = 110 + Math.random() * 90;
          particles.push({
            x: w * 0.12,
            y: h * 0.5,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed * 0.75,
            life: 0,
            maxLife: 1.8 + Math.random() * 0.8,
            size: 2.5 + Math.random() * 2,
            color: skillId === 'mana-remnants' ? '#6ec4f2' : '#e8d474',
          });
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < 10 || p.y > h - 10) p.vy *= -0.96;
          if (p.x > w - 12 || p.x < 8) p.vx *= -0.9;
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          if (skillId === 'spark' && i > 0 && Math.hypot(p.x - particles[i - 1].x, p.y - particles[i - 1].y) < 58) {
            ctx.strokeStyle = 'rgba(232,212,116,0.45)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[i - 1].x, particles[i - 1].y);
            ctx.stroke();
          }
          ctx.restore();
          if (p.life >= p.maxLife) particles.splice(i, 1);
        }
      } else if (skillId === 'orb-of-storms' || skillId === 'mana-tempest') {
        const cx = w * 0.5;
        const cy = h * 0.48;
        const pulse = 18 + Math.sin(time * 5) * 4;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse * 2.4);
        grad.addColorStop(0, '#eef8ff');
        grad.addColorStop(0.28, '#6ec4f2');
        grad.addColorStop(0.65, 'rgba(110,196,242,0.18)');
        grad.addColorStop(1, 'rgba(9,13,22,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, pulse * 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (skillId === 'mana-tempest') {
          ctx.strokeStyle = 'rgba(110,196,242,0.55)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.ellipse(cx, cy + 16, w * 0.3, h * 0.22, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const boltCount = Math.floor(2 + (Math.sin(time * 3) + 1));
        for (let b = 0; b < boltCount; b++) {
          const ang = time * 1.4 + (b * Math.PI * 2) / boltCount + Math.sin(time * 8 + b) * 0.2;
          const dist = w * 0.24 + Math.random() * 28;
          drawLightningBolt(cx, cy, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.58, b % 2 ? '#e8d474' : '#6ec4f2', 5, 12);
        }
      } else if (skillId === 'ember-fusillade' || skillId === 'flame-wall') {
        const wallX = w * 0.44;
        if (skillId === 'flame-wall') {
          for (let i = 0; i < 12; i++) {
            const fy = h * 0.16 + i * (h * 0.062);
            const fx = wallX + Math.sin(time * 7 + i) * 5;
            const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 18);
            fg.addColorStop(0, '#ffe6a3');
            fg.addColorStop(0.5, 'rgba(238,132,80,0.75)');
            fg.addColorStop(1, 'rgba(238,132,80,0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(fx, fy, 18, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (Math.random() < 0.35 && particles.length < 24) {
          particles.push({
            x: w * 0.08,
            y: h * (0.28 + Math.random() * 0.44),
            vx: 185 + Math.random() * 80,
            vy: (Math.random() - 0.5) * 18,
            life: 0,
            maxLife: 1.5,
            size: 4.5 + Math.random() * 2.5,
            color: '#ee8450',
          });
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const throughWall = skillId === 'flame-wall' && p.x > wallX;
          ctx.save();
          const rad = throughWall ? p.size * 1.4 : p.size;
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad * 2.6);
          g.addColorStop(0, '#fff2c4');
          g.addColorStop(0.4, throughWall ? '#ff6a2b' : '#ee8450');
          g.addColorStop(1, 'rgba(238,132,80,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad * 2.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          if (p.x > w + 16 || p.life >= p.maxLife) particles.splice(i, 1);
        }
      } else if (skillId === 'frost-bomb') {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const cycle = (time * 0.85) % 1;
        if (cycle < 0.72) {
          const p = cycle / 0.72;
          const r = 12 + (1 - p) * 28;
          ctx.strokeStyle = `rgba(110,196,242,${0.35 + p * 0.6})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#d4f6ff';
          ctx.shadowColor = '#6ec4f2';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 12);
          ctx.lineTo(cx + 10, cy);
          ctx.lineTo(cx, cy + 12);
          ctx.lineTo(cx - 10, cy);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.fillStyle = '#eef8ff';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.max(0.05, (1 - p) * 0.8).toFixed(2)} s`, cx, cy + 32);
        } else {
          const blast = (cycle - 0.72) / 0.28;
          const br = 18 + blast * Math.min(w * 0.4, 150);
          ctx.strokeStyle = `rgba(180,242,255,${1 - blast})`;
          ctx.lineWidth = 4 * (1 - blast) + 1;
          ctx.beginPath();
          ctx.arc(cx, cy, br, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(110,196,242,${(1 - blast) * 0.28})`;
          ctx.beginPath();
          ctx.arc(cx, cy, br * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skillId === 'comet' || skillId === 'firestorm') {
        const isCold = skillId === 'comet';
        const col = isCold ? '#6ec4f2' : '#ee8450';
        const count = isCold ? 1 : 6;
        for (let i = 0; i < count; i++) {
          const cyc = (time * (isCold ? 0.65 : 0.9) + i * 0.19) % 1;
          const tx = w * (isCold ? 0.5 : 0.2 + (i * 0.13) % 0.65);
          const ty = h * 0.74;
          const sx = tx + 60;
          const sy = -20;
          const x = sx + (tx - sx) * cyc;
          const y = sy + (ty - sy) * cyc;
          if (cyc < 0.82) {
            ctx.save();
            const trail = ctx.createLinearGradient(x + 28, y - 42, x, y);
            trail.addColorStop(0, 'rgba(0,0,0,0)');
            trail.addColorStop(1, col);
            ctx.strokeStyle = trail;
            ctx.lineWidth = isCold ? 10 : 4.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x + 28, y - 42);
            ctx.lineTo(x, y);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(x, y, isCold ? 7 : 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            const b = (cyc - 0.82) / 0.18;
            ctx.strokeStyle = isCold ? `rgba(110,196,242,${1 - b})` : `rgba(238,132,80,${1 - b})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(tx, ty, (isCold ? 80 : 28) * b, (isCold ? 26 : 11) * b, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else {
        // sigil-of-power / elemental-weakness arcane rotating rune ring
        const cx = w * 0.5;
        const cy = h * 0.52;
        const col = skillId === 'elemental-weakness' ? '#c78ef5' : '#e8d474';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, 0.58);
        ctx.rotate(time * 0.7);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(w, h) * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * Math.min(w, h) * 0.24, Math.sin(a) * Math.min(w, h) * 0.24);
          ctx.lineTo(Math.cos(a) * Math.min(w, h) * 0.34, Math.sin(a) * Math.min(w, h) * 0.34);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    renderFrame(0.016);
    if (paused) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      renderFrame(dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [skillId, paused, height]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl border border-[#1f2c45] bg-[#090d16]"
      style={{ height }}
    >
      <img
        src={backdrop}
        alt={`Scena zaklęcia ${skillId}`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      />
      <canvas ref={canvasRef} className="relative z-10 w-full h-full block" />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setPaused((v) => !v);
        }}
        aria-label={paused ? 'Wznów animację zaklęcia' : 'Wstrzymaj animację zaklęcia'}
        title={paused ? 'Wznów animację' : 'Wstrzymaj animację'}
        className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-[#090d16]/85 border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
      >
        {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
      </button>
      {showCaption && (
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#090d16]/95 via-[#090d16]/65 to-transparent px-3 py-2 text-[11px] text-[#cfd8eb] leading-snug">
          {caption}
        </div>
      )}
    </div>
  );
};
