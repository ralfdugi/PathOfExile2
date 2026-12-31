import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Hammer, Pause, Play } from 'lucide-react';
import {
  createPedestalStoneTexture,
  createSafeFrameScheduler,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObject3D,
  prefersReducedMotion,
} from '../lib/webglSafe';

export type InspectModelKind =
  | 'staff'
  | 'wand'
  | 'focus'
  | 'robe'
  | 'helmet'
  | 'ring'
  | 'boots'
  | 'exalted-orb'
  | 'chaos-orb'
  | 'regal-orb'
  | 'vaal-orb'
  | 'storm-rune'
  | 'glacial-rune'
  | 'iron-rune'
  | 'soul-core';

interface ModelCatalogItem {
  id: InspectModelKind;
  name: string;
  plName: string;
  group: 'Przedmioty' | 'Orby' | 'Runy';
  colorHex: string;
  desc: string;
}

const CATALOG: ModelCatalogItem[] = [
  { id: 'staff', name: 'Voltaic Staff', plName: 'Kostur Woltaiczny', group: 'Przedmioty', colorHex: '#e8d474', desc: 'Dwuręczny kostur przewodzący burzę z kryształem w koronie.' },
  { id: 'wand', name: 'Attuned Wand', plName: 'Różdżka Zestrojona', group: 'Przedmioty', colorHex: '#6ec4f2', desc: 'Lekka różdżka pod Cast Speed i krytyczne zaklęcia.' },
  { id: 'focus', name: 'Crystal Focus', plName: 'Kryształowy Focus', group: 'Przedmioty', colorHex: '#7ad4ea', desc: 'Leworęczny fokus wzmacniający Energy Shield i obrażenia zaklęć.' },
  { id: 'robe', name: 'Vile Robe', plName: 'Szata Arkana', group: 'Przedmioty', colorHex: '#c78ef5', desc: 'Klasyczna baza ES pod przejście na Chaos Inoculation.' },
  { id: 'helmet', name: 'Sandsworn Tiara', plName: 'Korona Pustyni', group: 'Przedmioty', colorHex: '#e8d474', desc: 'Lekki diadem pod odporności, ES i Spirit.' },
  { id: 'ring', name: 'Sapphire Ring', plName: 'Pierścień Szafirowy', group: 'Przedmioty', colorHex: '#6ec4f2', desc: 'Pierścień pod Cold Resistance i regenerację many.' },
  { id: 'boots', name: 'Silk Slippers', plName: 'Jedwabne Buty', group: 'Przedmioty', colorHex: '#9ec5ff', desc: 'Buty z wysoką tarczą ES oraz ruchem +30%.' },
  { id: 'exalted-orb', name: 'Exalted Orb', plName: 'Kula Wywyższenia', group: 'Orby', colorHex: '#f6de8d', desc: 'Dodaje nowy losowy afiks do przedmiotu Rare.' },
  { id: 'chaos-orb', name: 'Chaos Orb', plName: 'Kula Chaosu', group: 'Orby', colorHex: '#c78ef5', desc: 'Usuwa jeden losowy afiks i losuje nowy.' },
  { id: 'regal-orb', name: 'Regal Orb', plName: 'Kula Królewska', group: 'Orby', colorHex: '#e8d474', desc: 'Ulepsza przedmiot Magic do Rare z +1 afiksem.' },
  { id: 'vaal-orb', name: 'Vaal Orb', plName: 'Kula Vaal', group: 'Orby', colorHex: '#e17c7c', desc: 'Nieodwracalna korupcja z szansą na gniazdo lub bonus.' },
  { id: 'storm-rune', name: 'Storm Rune', plName: 'Runa Burzy', group: 'Runy', colorHex: '#e8d474', desc: 'Wzmocnienie błyskawic lub Lightning Resistance.' },
  { id: 'glacial-rune', name: 'Glacial Rune', plName: 'Runa Lodowa', group: 'Runy', colorHex: '#7ad4ea', desc: 'Wzmocnienie mrozu lub Cold Resistance.' },
  { id: 'iron-rune', name: 'Iron Rune', plName: 'Runa Żelaza', group: 'Runy', colorHex: '#cfd8eb', desc: '+20% do bazowego ES, Armour lub Evasion.' },
  { id: 'soul-core', name: 'Soul Core of Azcapa', plName: 'Rdzeń Duszy Azcapy', group: 'Runy', colorHex: '#6ec4f2', desc: 'Starożytny rdzeń dodający Spirit i Item Rarity.' },
];

function buildRelicModel(kind: InspectModelKind, accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const accent = new THREE.Color(accentHex);
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa8c4, metalness: 0.85, roughness: 0.22 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x262f42, metalness: 0.72, roughness: 0.36 });
  const glow = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.45, roughness: 0.16, metalness: 0.35 });

  if (kind === 'staff') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 12), darkMetal);
    pole.position.y = 1.6;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 10, 28), metal);
    crown.position.y = 3.2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glow);
    gem.position.y = 3.2;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 20), metal);
    band.rotation.x = Math.PI / 2;
    band.position.y = 2.45;
    g.add(pole, crown, gem, band);
  } else if (kind === 'wand') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.075, 2.3, 10), darkMetal);
    shaft.position.y = 1.65;
    shaft.rotation.z = 0.28;
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), glow);
    tip.position.set(-0.34, 2.75, 0);
    g.add(shaft, tip);
  } else if (kind === 'focus') {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 10, 6), metal);
    frame.position.y = 1.85;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), glow);
    core.position.y = 1.85;
    g.add(frame, core);
  } else if (kind === 'robe') {
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 12), darkMetal);
    skirt.position.y = 1.35;
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.45, 0.95, 10), darkMetal);
    chest.position.y = 2.15;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.04, 8, 24), glow);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 2.55;
    g.add(skirt, chest, trim);
  } else if (kind === 'helmet') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.14, 10, 28), metal);
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.7;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 6), glow);
    spire.position.set(0, 2.15, 0.55);
    g.add(band, spire);
  } else if (kind === 'ring') {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.14, 16, 40), metal);
    torus.position.y = 1.75;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), glow);
    gem.position.set(0, 2.52, 0);
    g.add(torus, gem);
  } else if (kind === 'boots') {
    for (const side of [-0.45, 0.45]) {
      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.85, 12), darkMetal);
      ankle.position.set(side, 1.35, -0.1);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.85), metal);
      foot.position.set(side, 0.92, 0.16);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.025, 8, 16), glow);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(side, 1.7, -0.1);
      g.add(ankle, foot, trim);
    }
  } else if (kind.endsWith('-orb')) {
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 3), metal);
    sphere.position.y = 1.85;
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.06, 10, 36), glow);
    ringA.position.y = 1.85;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 10, 32), metal);
    ringB.position.y = 1.85;
    ringB.rotation.x = Math.PI / 2;
    g.add(sphere, ringA, ringB);
  } else {
    // Runes / Soul Core
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.28), darkMetal);
    slab.position.y = 1.8;
    const glyph = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), glow);
    glyph.position.set(0, 1.8, 0.18);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.03, 8, 6), glow);
    frame.position.y = 1.8;
    g.add(slab, glyph, frame);
  }

  return g;
}

interface Props {
  initialModel?: InspectModelKind;
  initialRarity?: 'normal' | 'magic' | 'rare';
  onOpenCrafting: () => void;
}

export const ItemInspector3DSection: React.FC<Props> = ({
  initialModel = 'staff',
  initialRarity = 'rare',
  onOpenCrafting,
}) => {
  const [modelId, setModelId] = useState<InspectModelKind>(initialModel);
  const [rarity, setRarity] = useState<'normal' | 'magic' | 'rare'>(initialRarity);
  const [lighting, setLighting] = useState<'studio' | 'torch' | 'frost'>('studio');
  const [autoRotate, setAutoRotate] = useState(true);
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setModelId(initialModel);
  }, [initialModel]);

  useEffect(() => {
    setRarity(initialRarity);
  }, [initialRarity]);

  const item = useMemo(() => CATALOG.find((c) => c.id === modelId) ?? CATALOG[0], [modelId]);
  const accentHex = rarity === 'rare' ? '#e8d474' : rarity === 'magic' ? '#6ec4f2' : item.colorHex;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoft = detectSoftwareGl();
    const reduced = prefersReducedMotion();
    const w = container.clientWidth || 720;
    const h = container.clientHeight || 440;

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoft, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.065);
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 60);
    camera.position.set(0, 2.7, 5.8);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.7, 0);
    controls.enableDamping = !isSoft;
    controls.minDistance = 2.8;
    controls.maxDistance = 10;
    controls.update();

    const hemi = new THREE.HemisphereLight(
      lighting === 'frost' ? 0x99d6ff : 0x9fb0d1,
      0x141722,
      0.85
    );
    const key = new THREE.DirectionalLight(
      lighting === 'torch' ? 0xffb36b : lighting === 'frost' ? 0xd9f2ff : 0xfff3de,
      2.1
    );
    key.position.set(4, 7, 5);
    const rim = new THREE.PointLight(new THREE.Color(accentHex), 4.2, 16);
    rim.position.set(-3.2, 3.2, -2.5);
    scene.add(hemi, key, rim);

    const { colorMap, bumpMap } = createPedestalStoneTexture(accentHex);
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.95, 0.4, 40),
      new THREE.MeshStandardMaterial({ map: colorMap, bumpMap, bumpScale: 0.035, roughness: 0.72, metalness: 0.25 })
    );
    ped.position.y = 0.2;
    scene.add(ped);

    const model = buildRelicModel(modelId, accentHex);
    scene.add(model);

    let lastT = performance.now();
    const scheduler = createSafeFrameScheduler(isSoft, (now) => {
      const dt = Math.min(0.06, (now - lastT) / 1000);
      lastT = now;
      const t = now * 0.001;
      if (autoRotate && !reduced) {
        model.rotation.y += dt * 0.65;
      }
      model.position.y = Math.sin(t * 1.8) * 0.08;
      controls.update();
      renderer.render(scene, camera);
    });
    scheduler.start();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 440;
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
  }, [accentHex, autoRotate, lighting, modelId]);

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Inspektor 360° · Proceduralne modele PBR</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Modele 3D Przedmiotów, Orbów i Run</h2>
        </div>
        <button
          type="button"
          onClick={onOpenCrafting}
          className="px-4 py-2 text-xs font-semibold bg-[#e8d474] text-[#090d16] rounded-lg hover:bg-[#f6de8d] flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Hammer className="w-3.5 h-3.5" />
          Przejdź do Craftingu
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="relative h-[420px] md:h-[470px] rounded-2xl overflow-hidden border border-[#1f2c45] bg-[#090d16]">
            <div ref={mountRef} className="w-full h-full" />
            <div className="absolute top-4 left-4 bg-[#090d16]/90 border border-[#1f2c45] rounded-xl px-4 py-2.5 pointer-events-none max-w-xs">
              <div className="font-display text-lg text-[#eef2f9]">{item.name}</div>
              <div className="text-xs" style={{ color: accentHex }}>{item.plName}</div>
              <div className="text-[11px] text-[#90a1c4] mt-1">{item.desc}</div>
            </div>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className="absolute top-4 right-4 px-2.5 py-1.5 text-xs font-medium bg-[#090d16]/90 border border-[#1f2c45] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] flex items-center gap-1.5 cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoRotate ? 'Stop' : 'Obrót'}
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(620px,92%)] bg-[#090d16]/92 border border-[#1f2c45] rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1">
                <span className="text-[#7f90b3] px-1">Rzadkość:</span>
                {(['normal', 'magic', 'rare'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRarity(r)}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      rarity === r ? 'bg-[#1b2740] text-[#e8d474] font-semibold' : 'text-[#90a1c4]'
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[#7f90b3] px-1">Światło:</span>
                {([
                  { id: 'studio', label: 'Studio' },
                  { id: 'torch', label: 'Ogień' },
                  { id: 'frost', label: 'Mróz' },
                ] as const).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLighting(l.id)}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      lighting === l.id ? 'bg-[#1b2740] text-[#6ec4f2] font-semibold' : 'text-[#90a1c4]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {(['Przedmioty', 'Orby', 'Runy'] as const).map((grp) => (
            <div key={grp} className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64789e]">{grp}</div>
              <div className="grid grid-cols-2 gap-2">
                {CATALOG.filter((c) => c.group === grp).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setModelId(c.id)}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                      c.id === modelId
                        ? 'bg-[#17233b] border-[#6ec4f2]'
                        : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate" style={{ color: c.colorHex }}>{c.name}</div>
                    <div className="text-[10px] text-[#90a1c4] truncate">{c.plName}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
