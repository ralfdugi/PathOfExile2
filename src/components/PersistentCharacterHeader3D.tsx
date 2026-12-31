import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Menu, Search, Swords } from 'lucide-react';
import {
  ATTRIBUTE_META,
  findPoE2Ascendancy,
  findPoE2Class,
  type PoE2Class,
} from '../data/poe2Classes';
import {
  createSafeFrameScheduler,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObject3D,
  prefersReducedMotion,
} from '../lib/webglSafe';
import type { NavItemDef } from './AppSidebar';

function buildClassCharacterRig(
  cls: PoE2Class,
  accentHex: string
): THREE.Group {
  const root = new THREE.Group();
  const accent = new THREE.Color(accentHex);
  const isCaster = cls.id === 'sorceress' || cls.id === 'witch' || cls.id === 'druid';
  const isHeavy = cls.id === 'warrior' || cls.id === 'marauder' || cls.id === 'templar';

  const bodyColor =
    cls.id === 'sorceress'
      ? 0x162844
      : cls.id === 'witch'
        ? 0x261538
        : cls.id === 'warrior' || cls.id === 'marauder'
          ? 0x3b241c
          : cls.id === 'ranger' || cls.id === 'huntress'
            ? 0x183024
            : cls.id === 'monk'
              ? 0x172e35
              : cls.id === 'shadow'
                ? 0x1b1a29
                : cls.id === 'druid'
                  ? 0x1c2e20
                  : 0x2b241c;

  const clothMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: isHeavy ? 0.42 : 0.68,
    metalness: isHeavy ? 0.58 : 0.18,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: isHeavy ? 0xc2b293 : 0xa3b3cf,
    metalness: 0.82,
    roughness: 0.24,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd5b59c,
    roughness: 0.62,
    metalness: 0.05,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.35,
  });

  // Mini stone pedestal disc
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.32, 0.2, 36),
    new THREE.MeshStandardMaterial({ color: 0x141b2a, roughness: 0.65, metalness: 0.35 })
  );
  pedestal.position.y = 0.08;
  root.add(pedestal);

  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.024, 8, 48), glowMat);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = 0.19;
  root.add(pedRing);

  // Lower silhouette (robe vs boots/legs)
  if (isCaster) {
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.28, 12), clothMat);
    robe.position.y = 0.82;
    root.add(robe);
  } else {
    for (const sx of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.82, 8), clothMat);
      leg.position.set(sx, 0.6, 0);
      root.add(leg);
    }
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.32, 10), metalMat);
    waist.position.y = 0.96;
    root.add(waist);
  }

  // Torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isHeavy ? 0.44 : 0.34, isHeavy ? 0.34 : 0.26, 0.84, 10),
    clothMat
  );
  torso.position.y = 1.46;
  root.add(torso);

  // Chest core / emblem
  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), glowMat);
  emblem.position.set(0, 1.56, isHeavy ? 0.36 : 0.28);
  root.add(emblem);

  // Pauldrons / shoulders
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(
      isHeavy ? new THREE.BoxGeometry(0.36, 0.28, 0.36) : new THREE.SphereGeometry(0.19, 10, 10),
      isHeavy ? metalMat : clothMat
    );
    shoulder.position.set(side * (isHeavy ? 0.52 : 0.4), 1.82, 0);
    shoulder.rotation.z = side * -0.22;
    root.add(shoulder);

    // Arms
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.68, 8), clothMat);
    arm.position.set(side * (isHeavy ? 0.56 : 0.44), 1.45, 0.12);
    arm.rotation.z = side * -0.18;
    arm.rotation.x = -0.28;
    root.add(arm);
  }

  // Head + hood/helm/crown
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), skinMat);
  head.position.y = 2.15;
  root.add(head);

  if (isHeavy) {
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.34, 8), metalMat);
    helm.position.y = 2.22;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.12), glowMat);
    visor.position.set(0, 2.18, 0.24);
    root.add(helm, visor);
  } else {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.52, 10), clothMat);
    hood.position.set(0, 2.34, -0.05);
    hood.rotation.x = -0.22;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.025, 8, 24), glowMat);
    crown.position.y = 2.25;
    crown.rotation.x = Math.PI * 0.42;
    root.add(hood, crown);
  }

  // Cape / Cloak back silhouette
  const cape = new THREE.Mesh(
    new THREE.PlaneGeometry(isHeavy ? 0.92 : 0.82, 1.42),
    new THREE.MeshStandardMaterial({
      color: bodyColor,
      emissive: accent,
      emissiveIntensity: 0.16,
      roughness: 0.8,
      side: THREE.DoubleSide,
    })
  );
  cape.position.set(0, 1.24, -0.32);
  cape.rotation.x = 0.16;
  root.add(cape);

  // Class-specific weapon in right hand
  const weapon = new THREE.Group();
  weapon.position.set(0.66, 1.38, 0.28);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 2.25, 8), metalMat);
  pole.position.y = 0.22;

  if (isCaster) {
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat);
    orb.position.y = 1.45;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 8, 20), glowMat);
    ring.position.y = 1.45;
    weapon.add(pole, orb, ring);
  } else if (cls.id === 'warrior' || cls.id === 'marauder') {
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.32), metalMat);
    hammer.position.y = 1.28;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat);
    core.position.set(0, 1.28, 0.18);
    weapon.add(pole, hammer, core);
  } else if (cls.id === 'ranger') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.042, 8, 28, Math.PI * 1.15), metalMat);
    bow.position.set(0, 0.3, 0.18);
    bow.rotation.z = -Math.PI * 0.58;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.55, 6), glowMat);
    string.position.set(0.28, 0.3, 0.18);
    weapon.add(bow, string);
  } else if (cls.id === 'mercenary') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.1), metalMat);
    stock.position.set(0, 0.1, 0.25);
    const limbs = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.09), glowMat);
    limbs.position.set(0, 0.12, 0.65);
    weapon.add(stock, limbs);
  } else if (cls.id === 'shadow' || cls.id === 'duelist') {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.35, 4), glowMat);
    blade.position.y = 0.62;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.1), metalMat);
    guard.position.y = 0.0;
    weapon.add(blade, guard);
  } else {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 6), glowMat);
    tip.position.y = 1.48;
    weapon.add(pole, tip);
  }
  weapon.rotation.z = -0.18;
  root.add(weapon);

  // Orbiting ascendancy aura ring
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.018, 8, 48),
    glowMat
  );
  auraRing.position.y = 1.45;
  auraRing.rotation.x = Math.PI * 0.42;
  auraRing.name = 'auraRing';
  root.add(auraRing);

  return root;
}

interface Props {
  selectedClassId: string;
  selectedAscendancyId: string;
  activeNav: NavItemDef;
  level: number;
  dpsTotal: number;
  ehpTotal: number;
  ciReady: boolean;
  ciScore: number;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenArena: () => void;
  onOpenClassGallery: () => void;
  onSelectAscendancy: (ascId: string) => void;
}

export const PersistentCharacterHeader3D: React.FC<Props> = ({
  selectedClassId,
  selectedAscendancyId,
  activeNav,
  level,
  dpsTotal,
  ehpTotal,
  ciReady,
  ciScore,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenArena,
  onOpenClassGallery,
  onSelectAscendancy,
}) => {
  const cls = useMemo(() => findPoE2Class(selectedClassId), [selectedClassId]);
  const asc = useMemo(() => findPoE2Ascendancy(cls, selectedAscendancyId), [cls, selectedAscendancyId]);
  const accentHex = asc?.accentHex ?? cls.accentHex;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rigRef = useRef<THREE.Group | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const spinDragRef = useRef<{ active: boolean; lastX: number; angleOffset: number }>({
    active: false,
    lastX: 0,
    angleOffset: 0,
  });
  const [contextLost, setContextLost] = useState(false);

  // Permanent single WebGL context created ONCE and never unmounted across pages/scroll
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoft = detectSoftwareGl();
    const reduced = prefersReducedMotion();
    const w = container.clientWidth || 180;
    const h = container.clientHeight || 140;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoft,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0, 1.85, 4.9);
    camera.lookAt(0, 1.38, 0);

    const hemi = new THREE.HemisphereLight(0xa3bce6, 0x161924, 0.9);
    const key = new THREE.DirectionalLight(0xffe9c7, 2.0);
    key.position.set(3.5, 5, 4.5);
    const rim = new THREE.PointLight(0x6ec4f2, 5.2, 12);
    rim.position.set(-2.5, 2.6, -2.0);
    rimLightRef.current = rim;
    scene.add(hemi, key, rim);

    const onPointerDown = (e: PointerEvent) => {
      spinDragRef.current.active = true;
      spinDragRef.current.lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!spinDragRef.current.active) return;
      const dx = e.clientX - spinDragRef.current.lastX;
      spinDragRef.current.lastX = e.clientX;
      spinDragRef.current.angleOffset += dx * 0.015;
    };
    const onPointerUp = () => {
      spinDragRef.current.active = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let lastT = performance.now();
    const scheduler = createSafeFrameScheduler(isSoft, (now) => {
      const dt = Math.min(0.06, (now - lastT) / 1000);
      lastT = now;
      const t = now * 0.001;
      const rig = rigRef.current;
      if (rig) {
        const autoSway = reduced ? 0 : Math.sin(t * 0.7) * 0.42;
        rig.rotation.y = autoSway + spinDragRef.current.angleOffset;
        rig.position.y = reduced ? 0 : Math.sin(t * 1.8) * 0.045;
        const aura = rig.getObjectByName('auraRing');
        if (aura) {
          aura.rotation.z += dt * (reduced ? 0.1 : 1.0);
          aura.rotation.x = Math.PI * 0.42 + Math.sin(t * 1.1) * 0.14;
        }
      }
      renderer.render(scene, camera);
    });
    scheduler.start();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 180;
      const nh = container.clientHeight || 140;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      scheduler.stop();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      if (rigRef.current) {
        disposeObject3D(rigRef.current);
        scene.remove(rigRef.current);
        rigRef.current = null;
      }
      envTex.dispose();
      renderer.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Swap only the character geometry when class or ascendancy changes — WebGL context stays alive!
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (rigRef.current) {
      disposeObject3D(rigRef.current);
      scene.remove(rigRef.current);
      rigRef.current = null;
    }
    const nextRig = buildClassCharacterRig(cls, accentHex);
    rigRef.current = nextRig;
    scene.add(nextRig);
    if (rimLightRef.current) {
      rimLightRef.current.color.set(accentHex);
    }
  }, [accentHex, cls]);

  const displayedSubs = cls.ascendancies.slice(0, 2);

  return (
    <header
      aria-label="Stały nagłówek z postacią 3D i nawigacją"
      className="sticky top-0 z-30 bg-[#0b101c] border-b border-[#1f2c45] shadow-[0_8px_28px_rgba(2,5,12,0.72)]"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-[126px] sm:h-[142px] flex items-center justify-between gap-3 sm:gap-5">
        {/* Left: Always-Visible 3D Character Portrait Stage */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <button
            type="button"
            aria-label="Otwórz menu nawigacji"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-lg border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div
            className="relative w-[108px] sm:w-[148px] h-[108px] sm:h-[126px] rounded-xl border bg-[#070b13] overflow-hidden shrink-0 cursor-grab active:cursor-grabbing"
            style={{ borderColor: `${accentHex}70` }}
            title="Przeciągnij, aby obrócić swoją postać 3D"
          >
            <div ref={mountRef} className="w-full h-full" />
            {contextLost && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#070b13] p-2">
                <svg width="42" height="42" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: cls.iconSvgInner }} />
              </div>
            )}
            <button
              type="button"
              onClick={onOpenClassGallery}
              aria-label="Powiększ postać 3D w Galerii Klas"
              className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#090d16]/90 border border-[#2c3f63] text-[9px] font-mono-num text-[#e8d474] hover:border-[#e8d474] cursor-pointer"
            >
              3D
            </button>
          </div>

          {/* Character Identity + Instant 1-of-2 Subclass Picker */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-[#7f90b3] truncate">
              <span className="hidden sm:inline">{activeNav.group} /</span>
              <span className="text-[#9ddbff] font-medium truncate">{activeNav.label}</span>
              <span className="hidden lg:inline text-[#3a4f78]">·</span>
              <span className="hidden lg:inline font-mono-num text-[#e8d474]">
                DPS {dpsTotal.toLocaleString('pl-PL')}
              </span>
              <span className="hidden lg:inline font-mono-num text-[#7ec296]">
                EHP {ehpTotal.toLocaleString('pl-PL')}
              </span>
              <span className={`hidden xl:inline font-mono-num ${ciReady ? 'text-[#c78ef5]' : 'text-[#64789e]'}`}>
                CI {ciReady ? 'OK' : `${ciScore}%`}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display text-base sm:text-xl text-[#eef2f9] leading-none">
                {cls.name}
              </span>
              <span className="text-xs text-[#90a1c4] leading-none">
                ({cls.plName})
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono-num">
                {cls.attributes.map((a) => (
                  <span key={a} style={{ color: ATTRIBUTE_META[a].color }}>
                    {a}
                  </span>
                ))}
                <span className="text-[#64789e]">· poz. {level}</span>
              </span>
            </div>

            {/* Instant 1-of-2 Subclass Selector right in the persistent header */}
            {displayedSubs.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {displayedSubs.map((sub) => {
                  const isSub = asc?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => onSelectAscendancy(sub.id)}
                      aria-pressed={isSub}
                      style={isSub ? { borderColor: sub.accentHex } : undefined}
                      className={`px-2 py-1 rounded-lg border text-[10.5px] sm:text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                        isSub
                          ? 'bg-[#17233b] text-[#eef2f9]'
                          : 'bg-[#0e1524] border-[#1f2c45] text-[#90a1c4] hover:text-[#eef2f9] hover:border-[#2c3f63]'
                      }`}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        className="shrink-0"
                        dangerouslySetInnerHTML={{ __html: sub.iconSvgInner }}
                      />
                      <span>{sub.name}</span>
                      <span className="hidden md:inline text-[10px] text-[#7f90b3]">
                        ({sub.plName})
                      </span>
                    </button>
                  );
                })}
                {cls.ascendancies.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onSelectAscendancy(cls.ascendancies[2].id)}
                    aria-pressed={asc?.id === cls.ascendancies[2].id}
                    className={`hidden sm:flex px-2 py-1 rounded-lg border text-[10.5px] font-medium items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                      asc?.id === cls.ascendancies[2].id
                        ? 'bg-[#17233b] border-[#e8d474] text-[#eef2f9]'
                        : 'bg-[#0e1524] border-[#1f2c45] text-[#7f90b3] hover:text-[#eef2f9]'
                    }`}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      className="shrink-0"
                      dangerouslySetInnerHTML={{ __html: cls.ascendancies[2].iconSvgInner }}
                    />
                    <span>{cls.ascendancies[2].name}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="text-[11px] text-[#e8d474]/85">Klasa zapowiadana w PoE2</div>
            )}
          </div>
        </div>

        {/* Right: Quick Search & Arena CTA */}
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="px-2.5 sm:px-3 py-1.5 text-xs bg-[#141d31] border border-[#2c3f63] text-[#9fb0d1] rounded-lg hover:border-[#6ec4f2] hover:text-[#eef2f9] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 text-[#6ec4f2]" />
            <span className="hidden sm:inline">Szukaj</span>
            <span className="hidden xl:inline font-mono-num text-[10px] text-[#64789e]">Ctrl+K</span>
          </button>
          <button
            type="button"
            onClick={onOpenArena}
            className="px-3 sm:px-3.5 py-1.5 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Arena 3D</span>
          </button>
        </div>
      </div>
    </header>
  );
};
