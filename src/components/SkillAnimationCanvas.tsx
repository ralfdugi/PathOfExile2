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
  spark: 'Walka: odbijające się pociski Spark trafiają w wrogów i łańcuchują przy Branching Bolts',
  'orb-of-storms': 'Walka: Orb of Storms razi piorunami wszystkie cele w zasięgu przy rzucaniu zaklęć',
  'ember-fusillade': 'Walka: szybka salwa żarów (0.40 s) w bossa — idealny trigger dla Orb of Storms',
  'frost-bomb': 'Walka: odliczanie (0.80 s) → eksplozja mrozu i Exposure (-20–50% Res) na bossie',
  'flame-wall': 'Walka: pociski przelatujące przez Flame Wall zyskują ogień i mocniejsze trafienia',
  firestorm: 'Walka: deszcz meteorów zasypujący bossa ciągłymi obrażeniami obszarowymi',
  comet: 'Walka: masywna Comet spada z nieba, rozbija pancerz mrozu i zadaje potężny burst',
  'mana-tempest': 'Walka: krąg Mana Tempest ładuje kostur i przyspiesza serie piorunów',
  'elemental-weakness': 'Walka: fioletowa klątwa osłabia odporności bossa przed oknem obrażeń',
  'mana-remnants': 'Walka: kule many wracają z pokonanych wrogów wprost do Czarodziejki',
  'sigil-of-power': 'Walka: runiczny krąg Weapon Set II wzmacnia kolejne uderzenia zaklęć',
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
  hot?: boolean;
}

interface FloatingHit {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  crit?: boolean;
}

interface TargetMob {
  rx: number; // relative x (0..1)
  ry: number; // relative y (0..1)
  scale: number;
  hp: number;
  flash: number;
}

export const SkillAnimationCanvas: React.FC<{
  skillId: string;
  height?: number;
  showCaption?: boolean;
  defaultPaused?: boolean;
  showSpeedToggle?: boolean;
}> = ({
  skillId,
  height = 176,
  showCaption = true,
  defaultPaused = false,
  showSpeedToggle = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [paused, setPaused] = useState<boolean>(() => {
    if (defaultPaused) return true;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const backdrop = SKILL_BACKDROP[skillId] ?? ASSET_IMAGES.sceneLightning;
  const caption = SKILL_CAPTION[skillId] ?? 'Interaktywna symulacja walki';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;
    let spawnAcc = 0;
    let castRecoil = 0;
    let shake = 0;
    let bossStatusLabel = '';
    let bossStatusColor = '#6ec4f2';

    const particles: Particle[] = [];
    const floats: FloatingHit[] = [];

    const isPackSkill =
      skillId === 'spark' || skillId === 'orb-of-storms' || skillId === 'mana-remnants';
    const mobs: TargetMob[] = isPackSkill
      ? [
          { rx: 0.68, ry: 0.36, scale: 0.72, hp: 100, flash: 0 },
          { rx: 0.81, ry: 0.56, scale: 0.96, hp: 100, flash: 0 },
          { rx: 0.71, ry: 0.72, scale: 0.76, hp: 100, flash: 0 },
        ]
      : [{ rx: 0.78, ry: 0.55, scale: 1.12, hp: 100, flash: 0 }];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(260, Math.floor(rect.width * dpr));
      canvas.height = Math.max(130, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const addHit = (mob: TargetMob, dmg: number, label: string, color: string, w: number, h: number, crit = false) => {
      mob.flash = 1;
      mob.hp -= dmg;
      if (mob.hp <= 0) mob.hp = 100;
      if (floats.length < 14) {
        floats.push({
          x: mob.rx * w + (Math.random() - 0.5) * 26,
          y: mob.ry * h - 22 * mob.scale,
          text: label,
          color,
          life: 0,
          crit,
        });
      }
    };

    const drawLightningBolt = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      segs = 6,
      spread = 11
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        ctx.lineTo(
          x1 + (x2 - x1) * t + (Math.random() - 0.5) * spread,
          y1 + (y2 - y1) * t + (Math.random() - 0.5) * spread
        );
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

    const drawCaster = (x: number, y: number, glowCol: string) => {
      ctx.save();
      ctx.translate(x - castRecoil * 4, y);
      // Ground runic circle
      ctx.strokeStyle = `${glowCol}88`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 22, 22, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Back glow
      const g = ctx.createRadialGradient(0, -4, 3, 0, -4, 36);
      g.addColorStop(0, `${glowCol}55`);
      g.addColorStop(1, 'rgba(9,13,22,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -4, 36, 0, Math.PI * 2);
      ctx.fill();
      // Cloak
      ctx.fillStyle = '#18243f';
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, 21);
      ctx.quadraticCurveTo(-11, -2, -7, -10);
      ctx.lineTo(7, -10);
      ctx.quadraticCurveTo(11, -2, 14, 21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hood & eyes
      ctx.fillStyle = '#0c1324';
      ctx.beginPath();
      ctx.moveTo(-7, -10);
      ctx.quadraticCurveTo(0, -28, 7, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dff6ff';
      ctx.beginPath();
      ctx.arc(2.5, -16, 1.4, 0, Math.PI * 2);
      ctx.fill();
      // Staff
      ctx.strokeStyle = '#e8d474';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, 19);
      ctx.lineTo(22 + castRecoil * 3, -18);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(22 + castRecoil * 3, -19, 3.2 + castRecoil * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawTarget = (mob: TargetMob, w: number, h: number, accent: string) => {
      const tx = mob.rx * w;
      const ty = mob.ry * h;
      const s = mob.scale;
      ctx.save();
      ctx.translate(tx, ty);
      // Base shadow ring
      ctx.strokeStyle = mob.flash > 0.25 ? '#ee8450' : `${accent}88`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 22 * s, 20 * s, 6.5 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Monolith sentinel body
      const fill = mob.flash > 0.25 ? '#fff0d6' : '#211837';
      ctx.fillStyle = fill;
      ctx.strokeStyle = mob.flash > 0.25 ? '#ff9d5c' : accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12 * s, 20 * s);
      ctx.lineTo(-17 * s, -4 * s);
      ctx.lineTo(-8 * s, -22 * s);
      ctx.lineTo(0, -30 * s);
      ctx.lineTo(8 * s, -22 * s);
      ctx.lineTo(17 * s, -4 * s);
      ctx.lineTo(12 * s, 20 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner core
      ctx.fillStyle = mob.flash > 0.25 ? '#ff6a2b' : '#e8d474';
      ctx.beginPath();
      ctx.arc(0, -6 * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
      // Mini HP bar above enemy
      const bw = 36 * s;
      const by = -38 * s;
      ctx.fillStyle = 'rgba(9,13,22,0.82)';
      ctx.fillRect(-bw / 2, by, bw, 4);
      ctx.fillStyle = mob.hp > 35 ? '#e16a6a' : '#ffad66';
      ctx.fillRect(-bw / 2, by, (bw * Math.max(0, mob.hp)) / 100, 4);
      ctx.restore();
    };

    const renderFrame = (rawDt: number) => {
      const dt = rawDt * speed;
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || height;
      time += dt;
      spawnAcc += dt;
      castRecoil = Math.max(0, castRecoil - dt * 4);
      shake = Math.max(0, shake - dt * 18);
      mobs.forEach((m) => {
        m.flash = Math.max(0, m.flash - dt * 4);
      });

      const casterX = w * 0.14;
      const casterY = h * 0.56;
      const mainMob = mobs[Math.min(mobs.length - 1, isPackSkill ? 1 : 0)];
      const targetX = mainMob.rx * w;
      const targetY = mainMob.ry * h - 6;

      ctx.clearRect(0, 0, w, h);

      // Subtle arena vignette + ground horizon line
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.14, w * 0.5, h * 0.5, w * 0.68);
      vig.addColorStop(0, 'rgba(9,13,22,0.16)');
      vig.addColorStop(1, 'rgba(9,13,22,0.74)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      if (shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      // Ground perspective ellipse connecting caster and target
      ctx.strokeStyle = 'rgba(110,196,242,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.72, w * 0.42, h * 0.18, 0, 0, Math.PI * 2);
      ctx.stroke();

      const accent =
        skillId === 'frost-bomb' || skillId === 'comet'
          ? '#6ec4f2'
          : skillId === 'ember-fusillade' || skillId === 'flame-wall' || skillId === 'firestorm'
            ? '#ee8450'
            : skillId === 'elemental-weakness'
              ? '#c78ef5'
              : '#e8d474';

      drawCaster(casterX, casterY, accent);
      mobs.forEach((m) => drawTarget(m, w, h, skillId === 'frost-bomb' || skillId === 'comet' ? '#6ec4f2' : '#c78ef5'));

      bossStatusLabel = '';

      if (skillId === 'spark' || skillId === 'mana-remnants') {
        if (spawnAcc > 0.16 && particles.length < 24) {
          spawnAcc = 0;
          castRecoil = 0.75;
          const isMana = skillId === 'mana-remnants';
          if (isMana) {
            const src = mobs[Math.floor(Math.random() * mobs.length)];
            particles.push({
              x: src.rx * w,
              y: src.ry * h - 10,
              vx: (casterX - src.rx * w) * 1.1,
              vy: (casterY - src.ry * h) * 1.1 - 35,
              life: 0,
              maxLife: 1.0,
              size: 4.2,
              color: '#6ec4f2',
            });
          } else {
            const ang = (Math.random() - 0.5) * 1.05;
            const spd = 195 + Math.random() * 65;
            particles.push({
              x: casterX + 24,
              y: casterY - 12,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.75,
              life: 0,
              maxLife: 1.65,
              size: 3.2,
              color: '#e8d474',
            });
          }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (skillId === 'mana-remnants') {
            p.vx += (casterX - p.x) * dt * 2.5;
            p.vy += (casterY - p.y) * dt * 2.5;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (skillId === 'spark' && (p.y < 14 || p.y > h - 18)) p.vy *= -0.94;
          if (skillId === 'spark' && p.x > w - 16) p.vx *= -0.92;

          // Check hit on mobs
          if (skillId === 'spark') {
            for (const m of mobs) {
              if (Math.hypot(p.x - m.rx * w, p.y - (m.ry * h - 6)) < 22 * m.scale) {
                addHit(m, 9, `${Math.round(280 + Math.random() * 190)}`, '#f7e78b', w, h);
                drawLightningBolt(p.x, p.y, m.rx * w, m.ry * h - 8, '#e8d474', 4, 8);
                p.life = p.maxLife;
                break;
              }
            }
          }

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          if (p.life >= p.maxLife) particles.splice(i, 1);
        }
        if (skillId === 'mana-remnants') {
          bossStatusLabel = '+Mana Orb';
          bossStatusColor = '#6ec4f2';
        }
      } else if (skillId === 'orb-of-storms' || skillId === 'mana-tempest') {
        const ox = w * 0.44;
        const oy = h * 0.48;
        const pulse = 13 + Math.sin(time * 5.5) * 3;
        const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, pulse * 2.5);
        grad.addColorStop(0, '#eef8ff');
        grad.addColorStop(0.32, '#6ec4f2');
        grad.addColorStop(1, 'rgba(9,13,22,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ox, oy, pulse * 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (skillId === 'mana-tempest') {
          ctx.strokeStyle = 'rgba(110,196,242,0.58)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.ellipse(casterX + 10, casterY + 18, 46, 15, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (spawnAcc > 0.34) {
          spawnAcc = 0;
          castRecoil = 0.85;
          mobs.forEach((m) => {
            drawLightningBolt(ox, oy, m.rx * w, m.ry * h - 8, '#6ec4f2', 5, 11);
            addHit(m, 14, `${Math.round(360 + Math.random() * 210)}`, '#9ddbff', w, h);
          });
        } else {
          drawLightningBolt(ox, oy, mainMob.rx * w, mainMob.ry * h - 8, '#e8d474', 5, 9);
        }
        bossStatusLabel = skillId === 'mana-tempest' ? 'Shock + Burst' : 'Chain Shock';
        bossStatusColor = '#e8d474';
      } else if (skillId === 'ember-fusillade' || skillId === 'flame-wall') {
        const wallX = w * 0.44;
        if (skillId === 'flame-wall') {
          for (let i = 0; i < 10; i++) {
            const fy = h * 0.22 + i * (h * 0.056);
            const fx = wallX + Math.sin(time * 7 + i) * 3;
            const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 15);
            fg.addColorStop(0, '#ffe8a8');
            fg.addColorStop(0.5, 'rgba(238,132,80,0.75)');
            fg.addColorStop(1, 'rgba(238,132,80,0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(fx, fy, 15, 0, Math.PI * 2);
            ctx.fill();
          }
          bossStatusLabel = '+Fire Projectiles';
          bossStatusColor = '#ee8450';
        }
        if (spawnAcc > 0.2 && particles.length < 18) {
          spawnAcc = 0;
          castRecoil = 0.85;
          particles.push({
            x: casterX + 24,
            y: casterY - 12 + (Math.random() - 0.5) * 18,
            vx: 245 + Math.random() * 55,
            vy: (targetY - (casterY - 12)) * 0.9 + (Math.random() - 0.5) * 18,
            life: 0,
            maxLife: 1.4,
            size: 4.5,
            color: '#ee8450',
          });
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const boosted = skillId === 'flame-wall' && p.x > wallX;
          if (Math.hypot(p.x - targetX, p.y - targetY) < 24) {
            const dmg = boosted ? 18 : 13;
            const val = boosted ? Math.round(520 + Math.random() * 180) : Math.round(340 + Math.random() * 140);
            addHit(mainMob, dmg, boosted ? `${val}!` : `${val}`, boosted ? '#ffd285' : '#ee8450', w, h, boosted);
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          const rad = boosted ? p.size * 1.45 : p.size;
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad * 2.4);
          g.addColorStop(0, '#fff4cf');
          g.addColorStop(0.42, boosted ? '#ff6422' : '#ee8450');
          g.addColorStop(1, 'rgba(238,132,80,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          if (p.x > w + 16 || p.life >= p.maxLife) particles.splice(i, 1);
        }
      } else if (skillId === 'frost-bomb') {
        const cyc = (time * 0.78) % 1;
        if (cyc < 0.72) {
          const p = cyc / 0.72;
          const r = 10 + (1 - p) * 26;
          ctx.strokeStyle = `rgba(110,196,242,${0.4 + p * 0.6})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(targetX, targetY + 4, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#d8f7ff';
          ctx.shadowColor = '#6ec4f2';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(targetX, targetY - 10);
          ctx.lineTo(targetX + 8, targetY + 4);
          ctx.lineTo(targetX, targetY + 18);
          ctx.lineTo(targetX - 8, targetY + 4);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#eef8ff';
          ctx.font = '700 10px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.max(0.05, (1 - p) * 0.8).toFixed(2)} s`, targetX, targetY + 34);
        } else {
          const blast = (cyc - 0.72) / 0.28;
          if (spawnAcc > 0.25) {
            spawnAcc = 0;
            shake = 4.5;
            addHit(mainMob, 24, 'EXPOSURE -35%', '#93e2ff', w, h, true);
          }
          ctx.strokeStyle = `rgba(180,242,255,${1 - blast})`;
          ctx.lineWidth = 4 * (1 - blast) + 1;
          ctx.beginPath();
          ctx.arc(targetX, targetY + 4, 16 + blast * 88, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(110,196,242,${(1 - blast) * 0.26})`;
          ctx.beginPath();
          ctx.arc(targetX, targetY + 4, (16 + blast * 88) * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        bossStatusLabel = 'Exposure -35% Res';
        bossStatusColor = '#6ec4f2';
      } else if (skillId === 'comet' || skillId === 'firestorm') {
        const isCold = skillId === 'comet';
        const col = isCold ? '#6ec4f2' : '#ee8450';
        const count = isCold ? 1 : 5;
        for (let i = 0; i < count; i++) {
          const cyc = (time * (isCold ? 0.62 : 0.9) + i * 0.2) % 1;
          const tx = targetX + (isCold ? 0 : (i - 2) * 18);
          const ty = targetY + 12;
          const sx = tx + 54;
          const sy = -22;
          const x = sx + (tx - sx) * cyc;
          const y = sy + (ty - sy) * cyc;
          if (cyc < 0.78) {
            ctx.save();
            const tr = ctx.createLinearGradient(x + 28, y - 42, x, y);
            tr.addColorStop(0, 'rgba(0,0,0,0)');
            tr.addColorStop(1, col);
            ctx.strokeStyle = tr;
            ctx.lineWidth = isCold ? 9 : 4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x + 28, y - 42);
            ctx.lineTo(x, y);
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x, y, isCold ? 6.5 : 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            const b = (cyc - 0.78) / 0.22;
            if (spawnAcc > (isCold ? 0.35 : 0.22)) {
              spawnAcc = 0;
              shake = isCold ? 6 : 2.5;
              addHit(
                mainMob,
                isCold ? 32 : 11,
                isCold ? 'CRIT 4 280!' : `${Math.round(420 + Math.random() * 190)}`,
                isCold ? '#b9f0ff' : '#ffb873',
                w,
                h,
                isCold
              );
            }
            ctx.strokeStyle = isCold ? `rgba(110,196,242,${1 - b})` : `rgba(238,132,80,${1 - b})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(tx, ty, (isCold ? 76 : 26) * b, (isCold ? 24 : 9) * b, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        bossStatusLabel = isCold ? 'Freeze + Burst' : 'Meteor Burn';
        bossStatusColor = col;
      } else {
        // elemental-weakness / sigil-of-power rotating rune ring + buff/hex bolt
        const isHex = skillId === 'elemental-weakness';
        const rx = isHex ? targetX : casterX + 8;
        const ry = isHex ? targetY + 20 : casterY + 18;
        const col = isHex ? '#c78ef5' : '#e8d474';
        ctx.save();
        ctx.translate(rx, ry);
        ctx.scale(1, 0.45);
        ctx.rotate(time * 0.9);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
          ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
          ctx.stroke();
        }
        ctx.restore();
        if (spawnAcc > 0.65) {
          spawnAcc = 0;
          castRecoil = 0.7;
          if (isHex) addHit(mainMob, 6, '-24% RES', '#e0b8ff', w, h, false);
          else addHit(mainMob, 14, 'SIGIL +40%', '#ffe48f', w, h, true);
        }
        if (!isHex) {
          drawLightningBolt(casterX + 24, casterY - 12, targetX, targetY, '#e8d474', 5, 10);
        }
        bossStatusLabel = isHex ? 'Curse: -Res' : 'Weapon Set II Buff';
        bossStatusColor = col;
      }

      // Boss status tag above target
      if (bossStatusLabel) {
        ctx.font = '600 9.5px ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = bossStatusColor;
        ctx.fillText(bossStatusLabel, w - 12, 20);
      }

      // Floating combat damage numbers
      for (let f = floats.length - 1; f >= 0; f--) {
        const fl = floats[f];
        fl.life += dt;
        fl.y -= dt * 32;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - fl.life / 0.95);
        ctx.font = `${fl.crit ? 700 : 600} ${fl.crit ? 12.5 : 10.5}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = fl.color;
        ctx.shadowColor = '#090d16';
        ctx.shadowBlur = 4;
        ctx.fillText(fl.text, fl.x, fl.y);
        ctx.restore();
        if (fl.life >= 0.95) floats.splice(f, 1);
      }

      ctx.restore();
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
  }, [skillId, paused, height, speed]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl border border-[#1f2c45] bg-[#090d16]"
      style={{ height }}
    >
      <img
        src={backdrop}
        alt={`Scena walki zaklęcia ${skillId}`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-75"
      />
      <canvas ref={canvasRef} className="relative z-10 w-full h-full block" />
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
        {showSpeedToggle && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSpeed((s) => (s === 1 ? 0.5 : 1));
            }}
            aria-label="Przełącz tempo symulacji"
            className="px-2 py-1 rounded-lg bg-[#090d16]/85 border border-[#2c3f63] text-[10.5px] font-mono-num text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
          >
            {speed === 1 ? '1×' : '0.5×'}
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPaused((v) => !v);
          }}
          aria-label={paused ? 'Wznów animację zaklęcia' : 'Wstrzymaj animację zaklęcia'}
          title={paused ? 'Wznów animację' : 'Wstrzymaj animację'}
          className="p-1.5 rounded-lg bg-[#090d16]/85 border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>
      {showCaption && (
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#090d16]/95 via-[#090d16]/65 to-transparent px-3 py-2 text-[11px] text-[#cfd8eb] leading-snug">
          {caption}
        </div>
      )}
    </div>
  );
};
