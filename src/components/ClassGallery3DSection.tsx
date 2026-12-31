import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Check } from 'lucide-react';
import { ATTRIBUTE_META, POE2_CLASSES, findPoE2Ascendancy, findPoE2Class } from '../data/poe2Classes';
import { getClassPortrait } from '../data/poe2ClassPortraits';
import {
  createPedestalStoneTexture,
  createSafeFrameScheduler,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObject3D,
  prefersReducedMotion,
} from '../lib/webglSafe';

interface Props {
  selectedClassId: string;
  selectedAscendancyId: string;
  onSelectClass: (classId: string, ascId: string) => void;
  onOpenGuides?: () => void;
}

function buildWeaponSilhouette(classId: string, matMetal: THREE.Material, matAccent: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 2.5, 10), matMetal);
  shaft.position.y = 1.6;
  g.add(shaft);

  if (classId === 'sorceress' || classId === 'witch' || classId === 'druid') {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 24), matAccent);
    crown.position.y = 2.95;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), matAccent);
    gem.position.y = 2.95;
    g.add(crown, gem);
  } else if (classId === 'warrior' || classId === 'marauder') {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.45), matMetal);
    head.position.y = 2.7;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), matAccent);
    core.position.set(0, 2.7, 0.25);
    g.add(head, core);
  } else if (classId === 'ranger') {
    shaft.visible = false;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 8, 32, Math.PI * 1.15), matMetal);
    arc.position.set(-0.2, 1.75, 0);
    arc.rotation.z = -Math.PI * 0.58;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.2, 6), matAccent);
    string.position.set(0.18, 1.75, 0);
    g.add(arc, string);
  } else if (classId === 'mercenary') {
    const limbs = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.12), matMetal);
    limbs.position.set(0, 2.1, 0.45);
    const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.65, 6), matAccent);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, 2.1, 0.6);
    shaft.rotation.x = Math.PI / 2;
    shaft.scale.set(1.2, 0.65, 1.2);
    shaft.position.set(0, 2.1, 0);
    g.add(limbs, bolt);
  } else if (classId === 'shadow' || classId === 'duelist') {
    shaft.visible = false;
    const bladeA = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.65, 4), matMetal);
    bladeA.position.set(-0.32, 1.9, 0);
    bladeA.rotation.z = 0.26;
    const bladeB = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.65, 4), matAccent);
    bladeB.position.set(0.32, 1.9, 0);
    bladeB.rotation.z = -0.26;
    g.add(bladeA, bladeB);
  } else {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), matAccent);
    tip.position.y = 3.1;
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 18), matMetal);
    guard.position.y = 2.65;
    guard.rotation.x = Math.PI / 2;
    g.add(tip, guard);
  }
  return g;
}

export const ClassGallery3DSection: React.FC<Props> = ({
  selectedClassId,
  selectedAscendancyId,
  onSelectClass,
  onOpenGuides,
}) => {
  const [inspectClassId, setInspectClassId] = useState(selectedClassId);
  const [inspectAscId, setInspectAscId] = useState(selectedAscendancyId);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const cls = useMemo(() => findPoE2Class(inspectClassId), [inspectClassId]);
  const asc = useMemo(() => findPoE2Ascendancy(cls, inspectAscId), [cls, inspectAscId]);
  const accentHex = asc?.accentHex ?? cls.accentHex;
  const activeMatches = selectedClassId === cls.id && selectedAscendancyId === (asc?.id ?? '');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoft = detectSoftwareGl();
    const reduced = prefersReducedMotion();
    const w = container.clientWidth || 720;
    const h = container.clientHeight || 430;

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoft, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.068);
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 60);
    camera.position.set(0, 2.5, 6.2);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.55, 0);
    controls.enableDamping = !isSoft;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 3.5;
    controls.maxDistance = 10;
    controls.update();

    const hemi = new THREE.HemisphereLight(0x889ec4, 0x161922, 0.8);
    const key = new THREE.DirectionalLight(0xffe9c7, 2.0);
    key.position.set(5, 8, 5);
    const auraColor = new THREE.Color(accentHex);
    const rim = new THREE.PointLight(auraColor, 4.5, 16);
    rim.position.set(-3, 2.8, -2.5);
    scene.add(hemi, key, rim);

    // Carved pedestal
    const { colorMap, bumpMap } = createPedestalStoneTexture(accentHex);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.05, 0.45, 40),
      new THREE.MeshStandardMaterial({ map: colorMap, bumpMap, bumpScale: 0.04, roughness: 0.68, metalness: 0.25 })
    );
    base.position.y = 0.22;
    scene.add(base);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0xbac7dd, metalness: 0.82, roughness: 0.24 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: auraColor,
      emissive: auraColor,
      emissiveIntensity: 1.55,
      metalness: 0.5,
      roughness: 0.2,
    });

    const statue = buildWeaponSilhouette(cls.id, metalMat, accentMat);
    scene.add(statue);

    const auraRingA = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.025, 8, 48), accentMat);
    auraRingA.rotation.x = Math.PI / 2;
    auraRingA.position.y = 0.52;
    const auraRingB = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.018, 8, 40), accentMat);
    auraRingB.position.y = 1.9;
    scene.add(auraRingA, auraRingB);

    let lastT = performance.now();
    const scheduler = createSafeFrameScheduler(isSoft, (now) => {
      const dt = Math.min(0.06, (now - lastT) / 1000);
      lastT = now;
      const t = now * 0.001;
      const speed = reduced ? 0.1 : 1;
      statue.rotation.y += dt * 0.55 * speed;
      statue.position.y = Math.sin(t * 1.6) * 0.08;
      auraRingB.rotation.x = Math.sin(t * 0.8) * 0.6 + 0.4;
      auraRingB.rotation.y += dt * 0.9 * speed;
      controls.update();
      renderer.render(scene, camera);
    });
    scheduler.start();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 430;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      scheduler.stop();
      window.removeEventListener('resize', onResize);
      controls.dispose();
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [accentHex, cls.id]);

  return (
    <div className="space-y-6 animate-panel">
      <div>
        <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">12 klas · 26 aktywnych podklas · Piedestały i aury 3D</p>
        <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Galeria 3D Klas i Podklas</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Single pooled 3D Pedestal Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative h-[400px] md:h-[450px] rounded-2xl overflow-hidden border border-[#1f2c45] bg-[#090d16]">
            <div ref={mountRef} className="w-full h-full" />
            <div className="absolute top-4 left-4 bg-[#090d16]/90 border border-[#1f2c45] rounded-xl p-2.5 flex items-center gap-3 pointer-events-none">
              <img
                src={getClassPortrait(cls.id)}
                alt={`${cls.name} (${cls.plName})`}
                className="w-11 h-11 rounded-lg object-cover object-top border border-[#2c3f63] shrink-0"
              />
              <div>
                <div className="font-display text-lg text-[#eef2f9] leading-tight">{cls.name}</div>
                <div className="text-xs" style={{ color: accentHex }}>
                  {cls.plName}{asc ? ` → ${asc.name} (${asc.plName})` : ''}
                </div>
                <div className="text-[11px] text-[#7f90b3] mt-0.5">{cls.weaponFocus}</div>
              </div>
            </div>
          </div>

          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                {cls.attributes.map((attr) => (
                  <span key={attr} className="font-mono-num font-semibold" style={{ color: ATTRIBUTE_META[attr].color }}>
                    {attr} ({ATTRIBUTE_META[attr].plLabel})
                  </span>
                ))}
              </div>
              <p className="text-xs text-[#cfd8eb] leading-relaxed">{asc ? asc.summary : cls.summary}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onSelectClass(cls.id, asc?.id ?? '')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer ${
                  activeMatches
                    ? 'bg-[#7ec296]/20 border border-[#7ec296] text-[#7ec296]'
                    : 'bg-[#6ec4f2] text-[#090d16] hover:bg-[#8ed3f8]'
                }`}
              >
                {activeMatches && <Check className="w-3.5 h-3.5" />}
                {activeMatches ? 'Aktywna klasa' : 'Ustaw jako aktywną'}
              </button>
              {onOpenGuides && (
                <button
                  type="button"
                  onClick={onOpenGuides}
                  className="px-3.5 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] cursor-pointer"
                >
                  Poradniki klas
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Class & Ascendancy Selector List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {POE2_CLASSES.map((c) => {
              const selected = c.id === cls.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setInspectClassId(c.id);
                    setInspectAscId(c.ascendancies[0]?.id ?? '');
                  }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#17233b] border-[#6ec4f2]'
                      : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={getClassPortrait(c.id)}
                      alt={`${c.name} (${c.plName})`}
                      loading="lazy"
                      className="w-9 h-9 rounded-lg object-cover object-top border border-[#2c3f63] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#eef2f9] truncate">{c.name}</div>
                      <div className="text-[10px] text-[#7f90b3] mt-0.5 truncate">{c.plName}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {cls.ascendancies.length > 0 && (
            <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64789e]">
                Podklasy (Ascendancies)
              </div>
              {cls.ascendancies.map((a) => {
                const isAsc = asc?.id === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setInspectAscId(a.id)}
                    className={`w-full p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                      isAsc
                        ? 'bg-[#17233b] border-[#e8d474]'
                        : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold" style={{ color: a.accentHex }}>
                        {a.name}
                      </span>
                      <span className="text-[10px] text-[#7f90b3]">{a.playstyle}</span>
                    </div>
                    <div className="text-[11px] text-[#90a1c4]">{a.plName}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
