import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sparkles, Swords } from 'lucide-react';
import {
  createPedestalStoneTexture,
  createSafeFrameScheduler,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObject3D,
  prefersReducedMotion,
} from '../lib/webglSafe';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';

interface SkillSceneDef {
  id: string;
  name: string;
  plName: string;
  element: 'lightning' | 'cold' | 'fire';
  colorHex: string;
  accentNum: number;
  vfxType: 'bolts' | 'orb' | 'volley' | 'storm' | 'frost' | 'comet' | 'wall';
  summary: string;
}

const SKILL_SCENES: SkillSceneDef[] = [
  { id: 'spark', name: 'Spark', plName: 'Iskra', element: 'lightning', colorHex: '#e8d474', accentNum: 0xe8d474, vfxType: 'bolts', summary: 'Rozbiegające się pociski błyskawic odbijające się od ścian i filarów.' },
  { id: 'orb-of-storms', name: 'Orb of Storms', plName: 'Kula burzy', element: 'lightning', colorHex: '#6ec4f2', accentNum: 0x6ec4f2, vfxType: 'orb', summary: 'Stacjonarna sfera burzy wyzwalająca łuki przy każdym zaklęciu w zasięgu.' },
  { id: 'ember-fusillade', name: 'Ember Fusillade', plName: 'Salwa żarów', element: 'fire', colorHex: '#ee8450', accentNum: 0xee8450, vfxType: 'volley', summary: 'Krążące żary wystrzeliwane sekwencyjnie w wyznaczony punkt.' },
  { id: 'firestorm', name: 'Firestorm', plName: 'Burza ognia', element: 'fire', colorHex: '#ff6622', accentNum: 0xff6622, vfxType: 'storm', summary: 'Deszcz płonących meteorów zalewających strefę bossa.' },
  { id: 'flame-wall', name: 'Flame Wall', plName: 'Ściana ognia', element: 'fire', colorHex: '#ff9b42', accentNum: 0xff9b42, vfxType: 'wall', summary: 'Płonąca kurtyna wzmacniająca przechodzące pociski dodatkowym ogniem.' },
  { id: 'frost-bomb', name: 'Frost Bomb', plName: 'Lodowa bomba', element: 'cold', colorHex: '#7ad4ea', accentNum: 0x7ad4ea, vfxType: 'frost', summary: 'Pulsująca kula mrozu obniżająca odporność żywiołów (Exposure -20%).' },
  { id: 'comet', name: 'Comet', plName: 'Kometa', element: 'cold', colorHex: '#5cc8ff', accentNum: 0x5cc8ff, vfxType: 'comet', summary: 'Ogromny odłamek lodu spadający z orbity z falą zamrożenia.' },
];

interface Props {
  initialSkillId?: string;
  onTryInArena: (skillId: string) => void;
}

export const SkillStage3DSection: React.FC<Props> = ({ initialSkillId = 'spark', onTryInArena }) => {
  const [activeId, setActiveId] = useState(
    SKILL_SCENES.some((s) => s.id === initialSkillId) ? initialSkillId : 'spark'
  );
  const [burstCount, setBurstCount] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(SKILL_SCENES[0]);
  const burstRef = useRef(0);

  const active = SKILL_SCENES.find((s) => s.id === activeId) ?? SKILL_SCENES[0];
  activeRef.current = active;
  burstRef.current = burstCount;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoft = detectSoftwareGl();
    const reduced = prefersReducedMotion();
    const w = container.clientWidth || 860;
    const h = container.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoft, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onLost = (e: Event) => { e.preventDefault(); setContextLost(true); };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.065);
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80);
    camera.position.set(0, 3.3, 6.8);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.35, 0);
    controls.enableDamping = !isSoft;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 3.6;
    controls.maxDistance = 12;
    controls.update();

    const hemi = new THREE.HemisphereLight(0x8aa2cc, 0x161a24, 0.72);
    const key = new THREE.DirectionalLight(0xfff0d4, 1.8);
    key.position.set(5, 8, 5);
    const rim = new THREE.PointLight(0x6ec4f2, 3.6, 18);
    rim.position.set(-4, 3.5, -3);
    const coreLight = new THREE.PointLight(activeRef.current.accentNum, 4.5, 12);
    coreLight.position.set(0, 1.8, 0);
    scene.add(hemi, key, rim, coreLight);

    // Stage Pedestal
    const { colorMap, bumpMap } = createPedestalStoneTexture('#6ec4f2');
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.9, 0.36, 48),
      new THREE.MeshStandardMaterial({ map: colorMap, bumpMap, bumpScale: 0.04, roughness: 0.72, metalness: 0.25 })
    );
    disc.position.y = -0.18;
    scene.add(disc);

    // Central core & orbiting particles
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: activeRef.current.accentNum,
      emissiveIntensity: 2.2,
      roughness: 0.12,
      metalness: 0.4,
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 2), coreMat);
    core.position.y = 1.45;
    scene.add(core);

    const ringMat = new THREE.MeshStandardMaterial({
      color: activeRef.current.accentNum,
      emissive: activeRef.current.accentNum,
      emissiveIntensity: 1.2,
      metalness: 0.75,
      roughness: 0.25,
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 10, 48), ringMat);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.028, 10, 48), ringMat);
    ringA.position.y = 1.45;
    ringB.position.y = 1.45;
    scene.add(ringA, ringB);

    const wallMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 1.9),
      new THREE.MeshStandardMaterial({
        color: 0xff8a30,
        emissive: 0xff5a1f,
        emissiveIntensity: 1.6,
        transparent: true,
        opacity: 0.46,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    wallMesh.position.y = 1.15;
    wallMesh.visible = false;
    scene.add(wallMesh);

    const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
    const shards: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(shardGeo, coreMat);
      scene.add(m);
      shards.push(m);
    }

    let lastBurst = burstRef.current;
    let burstEnergy = 0;
    let lastT = performance.now();

    const scheduler = createSafeFrameScheduler(isSoft, (now) => {
      const dt = Math.min(0.06, (now - lastT) / 1000);
      lastT = now;
      const t = now * 0.001;
      const spec = activeRef.current;

      if (burstRef.current !== lastBurst) {
        lastBurst = burstRef.current;
        burstEnergy = 1;
      }
      burstEnergy = Math.max(0, burstEnergy - dt * 1.4);

      coreMat.emissive.setHex(spec.accentNum);
      coreMat.emissiveIntensity = 1.8 + burstEnergy * 1.8;
      ringMat.color.setHex(spec.accentNum);
      ringMat.emissive.setHex(spec.accentNum);
      coreLight.color.setHex(spec.accentNum);
      rim.color.setHex(spec.accentNum);

      wallMesh.visible = spec.vfxType === 'wall';
      core.visible = spec.vfxType !== 'wall';

      const spin = reduced ? 0.15 : 1 + burstEnergy * 2.2;
      if (spec.vfxType === 'comet') {
        const drop = (t * 0.7) % 1;
        core.position.set(0, 3.8 - drop * 2.9, 0);
        core.scale.setScalar(1.35 + burstEnergy * 0.35);
      } else {
        core.position.set(0, 1.45 + Math.sin(t * 2.1) * 0.12, 0);
        core.scale.setScalar((spec.vfxType === 'orb' ? 1.25 : 0.9) + burstEnergy * 0.45);
      }
      core.rotation.y += dt * 1.1 * spin;
      core.rotation.x += dt * 0.6 * spin;

      ringA.rotation.x = Math.sin(t * 0.8) * 0.8 + 0.5;
      ringA.rotation.y += dt * 1.2 * spin;
      ringB.rotation.z += dt * 0.9 * spin;
      ringB.rotation.x = Math.PI * 0.45 + Math.cos(t * 0.6) * 0.35;

      for (let i = 0; i < shards.length; i++) {
        const sh = shards[i];
        const phase = (i / shards.length) * Math.PI * 2;
        if (spec.vfxType === 'storm' || spec.vfxType === 'comet') {
          const drop = ((t * (1.2 + (i % 4) * 0.25) + i * 0.21) % 1);
          sh.position.set(Math.cos(phase) * (0.6 + (i % 3) * 0.6), 3.6 - drop * 3.4, Math.sin(phase) * (0.6 + (i % 3) * 0.6));
          sh.scale.setScalar(0.85 + burstEnergy * 0.7);
        } else if (spec.vfxType === 'bolts') {
          const rad = 0.7 + ((t * 1.4 + i * 0.13) % 1) * (1.8 + burstEnergy * 0.8);
          const ang = phase + Math.sin(t * 6 + i) * 0.22;
          sh.position.set(Math.cos(ang) * rad, 0.7 + Math.sin(t * 4 + i) * 0.75, Math.sin(ang) * rad);
          sh.scale.setScalar(0.65);
        } else if (spec.vfxType === 'volley') {
          const ang = t * 2.2 * spin + phase;
          sh.position.set(Math.cos(ang) * (1.35 + burstEnergy * 0.7), 1.45 + Math.sin(t * 3 + i) * 0.35, Math.sin(ang) * (1.35 + burstEnergy * 0.7));
          sh.scale.setScalar(0.95);
        } else {
          const ang = t * 1.3 * spin + phase;
          sh.position.set(Math.cos(ang) * (1.2 + burstEnergy * 0.9), 1.3 + Math.sin(t * 2 + i) * 0.45, Math.sin(ang) * (1.2 + burstEnergy * 0.9));
          sh.scale.setScalar(spec.vfxType === 'frost' ? 1.1 : 0.8);
        }
        sh.rotation.y += dt * 3;
      }

      controls.update();
      renderer.render(scene, camera);
    });
    scheduler.start();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 860;
      const nh = container.clientHeight || 460;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      scheduler.stop();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      controls.dispose();
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Scena 3D · Wspólny silnik żywiołów</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Interaktywne Sceny Skilli 3D</h2>
        </div>
        <button
          type="button"
          onClick={() => onTryInArena(active.id === 'flame-wall' ? 'ember-fusillade' : active.id)}
          className="px-4 py-2 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Swords className="w-3.5 h-3.5" />
          Uruchom w Arenie DPS
        </button>
      </div>

      {/* Single pooled 3D Viewport with collapsible-style bottom dock */}
      <div className="relative h-[440px] md:h-[500px] rounded-2xl overflow-hidden border border-[#1f2c45] bg-[#090d16]">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#090d16]/90 text-xs text-[#eef2f9]">
            Kontekst WebGL przerwany — odśwież widok.
          </div>
        )}

        {/* Solid RGBA Corner Label (no backdrop-filter over WebGL) */}
        <div className="absolute top-4 left-4 bg-[#090d16]/90 border border-[#1f2c45] rounded-xl px-4 py-3 max-w-xs pointer-events-none">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#eef2f9]">
            <PoE2EntityIcon kind={active.id as PoE2IconKind} size={18} animated />
            <span>{active.name}</span>
          </div>
          <div className="text-[11px] font-medium mt-0.5" style={{ color: active.colorHex }}>
            {active.plName} · {active.element.toUpperCase()}
          </div>
          <p className="text-[11px] text-[#90a1c4] mt-1 leading-relaxed">{active.summary}</p>
        </div>

        {/* Unified Bottom Dock */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(920px,95%)] bg-[#090d16]/92 border border-[#1f2c45] rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SKILL_SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveId(s.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  s.id === activeId
                    ? 'bg-[#6ec4f2] text-[#090d16]'
                    : 'bg-[#141d31] text-[#cfd8eb] hover:text-[#eef2f9]'
                }`}
              >
                <PoE2EntityIcon kind={s.id as PoE2IconKind} size={14} />
                {s.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBurstCount((c) => c + 1)}
            className="px-3 py-1.5 text-xs font-semibold bg-[#1b2740] border border-[#2c3f63] text-[#eef2f9] rounded-md hover:border-[#e8d474] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#e8d474]" />
            Wyzwól impuls
          </button>
        </div>
      </div>
    </div>
  );
};
