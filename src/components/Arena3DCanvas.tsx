import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { DpsResult, GearAndPassiveState } from '../lib/poe2Math';

import { getArenaBossById } from '../data/poe2ArenaBosses';

export type ArenaCameraPreset = 'iso' | 'cinema' | 'boss' | 'wide';

export interface Arena3DHandle {
  triggerBurst: () => void;
  startRecording: (durationMs?: number) => Promise<Blob | null>;
  resetCamera: () => void;
  setCameraPreset: (preset: ArenaCameraPreset) => void;
}

interface Props {
  skillId: string;
  bossId?: string;
  waveMode?: boolean;
  gearState: GearAndPassiveState;
  dpsResult: DpsResult;
  autoCast: boolean;
  onHitPulse?: (hitValue: number, isCrit: boolean) => void;
}

const ELEMENT_COLORS: Record<string, number> = {
  spark: 0xe8d474,
  'orb-of-storms': 0x99ccff,
  'ember-fusillade': 0xee8450,
  firestorm: 0xff6622,
  'frost-bomb': 0x7ad4ea,
  comet: 0x5cc8ff,
};

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRunicFloorTextures(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#1b2029';
  ctx.fillRect(0, 0, size, size);

  // Stone radial slabs & carved concentric circles
  const cx = size / 2;
  const cy = size / 2;
  for (let i = 0; i < 64; i++) {
    const rx = Math.random() * size;
    const ry = Math.random() * size;
    const rad = 18 + Math.random() * 52;
    const g = ctx.createRadialGradient(rx, ry, 2, rx, ry, rad);
    const v = 24 + Math.floor(Math.random() * 18);
    g.addColorStop(0, `rgba(${v + 8},${v + 12},${v + 18},0.28)`);
    g.addColorStop(1, 'rgba(20,24,32,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Flagstone joints
  ctx.strokeStyle = 'rgba(8,10,15,0.7)';
  ctx.lineWidth = 3;
  for (let r = 64; r <= 235; r += 56) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 64, cy + Math.sin(ang) * 64);
    ctx.lineTo(cx + Math.cos(ang) * 238, cy + Math.sin(ang) * 238);
    ctx.stroke();
  }

  // Antique gold inlaid arcane ring
  ctx.strokeStyle = 'rgba(217,180,104,0.48)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 178, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 192, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle geometric glyph ticks
  ctx.strokeStyle = 'rgba(217,180,104,0.34)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 179, cy + Math.sin(ang) * 179);
    ctx.lineTo(cx + Math.cos(ang) * 191, cy + Math.sin(ang) * 191);
    ctx.stroke();
  }

  // Bump map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 5;
    const s = 100 + Math.floor(Math.random() * 70);
    bctx.fillStyle = `rgb(${s},${s},${s})`;
    bctx.fillRect(x, y, r, r);
  }
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 4;
  for (let r = 64; r <= 235; r += 56) {
    bctx.beginPath();
    bctx.arc(cx, cy, r, 0, Math.PI * 2);
    bctx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

interface Projectile {
  mesh: THREE.Mesh;
  start: THREE.Vector3;
  end: THREE.Vector3;
  age: number;
  life: number;
  kind: 'spark' | 'ember' | 'comet' | 'firestorm' | 'frost' | 'orb-bolt';
  wobble: number;
  isCrit: boolean;
}

export const Arena3DCanvas = React.forwardRef<Arena3DHandle, Props>(
  ({ skillId, bossId = 'training-golem', waveMode = false, gearState, dpsResult, autoCast, onHitPulse }, ref) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    // Refs to keep latest React props inside the single WebGL lifecycle
    const stateRef = useRef({ skillId, bossId, waveMode, gearState, dpsResult, autoCast, onHitPulse });
    stateRef.current = { skillId, bossId, waveMode, gearState, dpsResult, autoCast, onHitPulse };

    const apiRef = useRef<Arena3DHandle>({
      triggerBurst: () => {},
      startRecording: async () => null,
      resetCamera: () => {},
      setCameraPreset: () => {},
    });

    useImperativeHandle(ref, () => ({
      triggerBurst: () => apiRef.current.triggerBurst(),
      startRecording: (ms) => apiRef.current.startRecording(ms),
      resetCamera: () => apiRef.current.resetCamera(),
      setCameraPreset: (preset) => apiRef.current.setCameraPreset(preset),
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();
      const width = container.clientWidth || 960;
      const height = container.clientHeight || 520;

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0c0f16);
      scene.fog = new THREE.FogExp2(0x0c0f16, 0.032);

      // Studio PBR Environment reflection map
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
      const defaultCamPos = new THREE.Vector3(0, 4.8, 10.6);
      const defaultTarget = new THREE.Vector3(0, 1.35, 0);
      camera.position.copy(defaultCamPos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(defaultTarget);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.maxPolarAngle = Math.PI * 0.46;
      controls.minDistance = 5.5;
      controls.maxDistance = 20;
      controls.update();

      // Lighting rig: warm directional key + cool hemisphere fill + rim light
      const hemiLight = new THREE.HemisphereLight(0x6e85a8, 0x1a1410, 0.78);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.15);
      keyLight.position.set(8, 13, 7);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.left = -9;
        keyLight.shadow.camera.right = 9;
        keyLight.shadow.camera.top = 9;
        keyLight.shadow.camera.bottom = -9;
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 30;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x7ab8e8, 0.95);
      rimLight.position.set(-7, 6, -8);
      scene.add(rimLight);

      const casterLight = new THREE.PointLight(0xe8d474, 4.0, 12, 2);
      casterLight.position.set(-3.2, 2.6, 0.6);
      scene.add(casterLight);

      const dummyLight = new THREE.PointLight(0x7ad4ea, 3.2, 12, 2);
      dummyLight.position.set(3.2, 2.5, 0.4);
      scene.add(dummyLight);

      // Shared PBR materials
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const { colorMap: floorMap, bumpMap: floorBump } = createRunicFloorTextures(maxAniso);
      const shadowTex = createContactShadowTexture();

      const stoneDarkMat = new THREE.MeshStandardMaterial({
        color: 0x222836,
        roughness: 0.84,
        metalness: 0.08,
      });
      const obsidianMat = new THREE.MeshStandardMaterial({
        color: 0x161a24,
        roughness: 0.36,
        metalness: 0.35,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xc9a45a,
        roughness: 0.28,
        metalness: 0.88,
      });
      const robeMat = new THREE.MeshStandardMaterial({
        color: 0x202739,
        roughness: 0.88,
        metalness: 0.05,
      });
      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0xe8d474,
        emissive: 0xe8d474,
        emissiveIntensity: 1.6,
        roughness: 0.14,
        metalness: 0.25,
      });
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x8ad8f0,
        emissive: 0x4caed1,
        emissiveIntensity: 1.15,
        roughness: 0.2,
        metalness: 0.4,
      });

      // Outer misty wasteland ground plane (no boxed room!)
      const outerGround = new THREE.Mesh(
        new THREE.CircleGeometry(65, 48),
        new THREE.MeshStandardMaterial({
          color: 0x11151e,
          roughness: 0.96,
          metalness: 0.02,
        })
      );
      outerGround.rotation.x = -Math.PI / 2;
      outerGround.position.y = -0.18;
      outerGround.receiveShadow = true;
      scene.add(outerGround);

      // Primary elevated circular sanctuary dais
      const daisGeo = new THREE.CylinderGeometry(7.2, 7.8, 0.2, 48);
      const daisFloorMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: floorMap,
        bumpMap: floorBump,
        bumpScale: 0.04,
        roughness: 0.72,
        metalness: 0.14,
      });
      const dais = new THREE.Mesh(daisGeo, [stoneDarkMat, daisFloorMat, stoneDarkMat]);
      dais.position.y = -0.08;
      dais.receiveShadow = true;
      scene.add(dais);

      const outerTrim = new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.09, 10, 64), goldMat);
      outerTrim.rotation.x = Math.PI / 2;
      outerTrim.position.y = 0.02;
      scene.add(outerTrim);

      // Contact shadow discs (Y offset avoids Z-fighting)
      const shadowDiscGeo = new THREE.CircleGeometry(1.55, 32);
      const shadowDiscMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const casterShadow = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
      casterShadow.rotation.x = -Math.PI / 2;
      casterShadow.position.set(-3.2, 0.04, 0);
      scene.add(casterShadow);

      const dummyShadow = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
      dummyShadow.rotation.x = -Math.PI / 2;
      dummyShadow.scale.set(1.25, 1.25, 1);
      dummyShadow.position.set(3.2, 0.04, 0);
      scene.add(dummyShadow);

      // Instanced basalt debris / floor stones around outer perimeter (zero draw call bloat)
      const rockGeo = new THREE.DodecahedronGeometry(0.45, 0);
      const rockMat = new THREE.MeshStandardMaterial({
        color: 0x2a3140,
        roughness: 0.9,
        metalness: 0.06,
      });
      const rockCount = 34;
      const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
      rocks.frustumCulled = false;
      const rockColor = new THREE.Color();
      for (let i = 0; i < rockCount; i++) {
        const ang = (i / rockCount) * Math.PI * 2 + Math.random() * 0.25;
        const rad = 8.4 + Math.random() * 9.5;
        const s = 0.55 + Math.random() * 1.1;
        _scale.set(s * 1.2, s * (0.45 + Math.random() * 0.4), s);
        _euler.set(Math.random(), Math.random() * Math.PI, Math.random() * 0.3);
        _quat.setFromEuler(_euler);
        _vA.set(Math.cos(ang) * rad, -0.05, Math.sin(ang) * rad);
        _mat.compose(_vA, _quat, _scale);
        rocks.setMatrixAt(i, _mat);
        rockColor.setHSL(0.61, 0.12, 0.16 + Math.random() * 0.1);
        rocks.setColorAt(i, rockColor);
      }
      rocks.instanceMatrix.needsUpdate = true;
      if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
      rocks.computeBoundingSphere();
      scene.add(rocks);

      // 6 perimeter sanctuary pillars with warm brazier flames
      const pillarGroup = new THREE.Group();
      const brazierFlames: THREE.Mesh[] = [];
      const flameMat = new THREE.MeshStandardMaterial({
        color: 0xffa64d,
        emissive: 0xff7b29,
        emissiveIntensity: 2.2,
        roughness: 0.3,
      });
      for (let i = 0; i < 6; i++) {
        // Place pillars at 0/60/120/180/240/300 deg so the front (+Z) camera sightline stays wide open
        const ang = (i / 6) * Math.PI * 2;
        const p = new THREE.Group();
        p.position.set(Math.cos(ang) * 7.1, 0.02, Math.sin(ang) * 7.1);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.35, 8), obsidianMat);
        base.position.y = 0.175;
        p.add(base);

        const h = i % 2 === 0 ? 3.5 : 2.3;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, h, 8), stoneDarkMat);
        shaft.position.y = 0.35 + h / 2;
        shaft.castShadow = !isSoftwareGl;
        shaft.receiveShadow = true;
        p.add(shaft);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.32, 0.2, 8), goldMat);
        cap.position.y = 0.35 + h + 0.1;
        p.add(cap);

        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 0.26, 8), obsidianMat);
        bowl.position.y = 0.35 + h + 0.3;
        p.add(bowl);

        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), flameMat);
        flame.position.y = 0.35 + h + 0.54;
        flame.scale.set(0.85, 1.35, 0.85);
        p.add(flame);
        brazierFlames.push(flame);

        pillarGroup.add(p);
      }
      scene.add(pillarGroup);

      // ---- COMPOSITE MODEL 1: SORCERESS CASTER (8 parts, grounded at y=0.02) ----
      const caster = new THREE.Group();
      caster.position.set(-3.2, 0.02, 0);

      const casterPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.12, 24), obsidianMat);
      casterPlinth.position.y = 0.06;
      caster.add(casterPlinth);

      // Flowing robe via LatheGeometry
      const robePts = [
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(0.62, 0),
        new THREE.Vector2(0.5, 0.45),
        new THREE.Vector2(0.28, 1.05),
        new THREE.Vector2(0.34, 1.48),
        new THREE.Vector2(0.18, 1.65),
        new THREE.Vector2(0.02, 1.66),
      ];
      const robe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 20), robeMat);
      robe.position.y = 0.12;
      robe.castShadow = !isSoftwareGl;
      caster.add(robe);

      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.045, 8, 24), goldMat);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = 1.12;
      caster.add(belt);

      const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.3, 0.24, 16), obsidianMat);
      mantle.position.y = 1.56;
      caster.add(mantle);

      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.46, 12), robeMat);
      hood.position.set(-0.02, 1.92, 0);
      hood.rotation.z = 0.12;
      caster.add(hood);

      // Ornate Staff
      const staffGroup = new THREE.Group();
      staffGroup.position.set(0.58, 1.15, 0.38);
      staffGroup.rotation.z = -0.22;

      const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 2.5, 10), obsidianMat);
      staffGroup.add(staffShaft);

      const staffRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 10, 24), goldMat);
      staffRing.position.y = 1.38;
      staffGroup.add(staffRing);

      const staffCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), crystalMat);
      staffCrystal.position.y = 1.38;
      staffGroup.add(staffCrystal);

      caster.add(staffGroup);

      // Orbiting elemental infusion remnants
      const infusionOrbs: THREE.Mesh[] = [];
      const orbColors = [0xe8d474, 0x7ad4ea, 0xee8450];
      for (let i = 0; i < 3; i++) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 12, 12),
          new THREE.MeshStandardMaterial({
            color: orbColors[i],
            emissive: orbColors[i],
            emissiveIntensity: 1.7,
            roughness: 0.15,
          })
        );
        caster.add(orb);
        infusionOrbs.push(orb);
      }
      scene.add(caster);

      // ---- COMPOSITE MODEL 2: ARCANE TRAINING GOLEM / DUMMY (10 parts) ----
      const dummy = new THREE.Group();
      dummy.position.set(3.2, 0.02, 0);

      const dBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.34, 0.24, 8), obsidianMat);
      dBase.position.y = 0.12;
      dummy.add(dBase);

      const dRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 8, 24), goldMat);
      dRing.rotation.x = Math.PI / 2;
      dRing.position.y = 0.24;
      dummy.add(dRing);

      const dPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.9, 8), stoneDarkMat);
      dPedestal.position.y = 0.69;
      dPedestal.castShadow = !isSoftwareGl;
      dummy.add(dPedestal);

      const dTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.46, 1.25, 8), obsidianMat);
      dTorso.position.y = 1.72;
      dTorso.castShadow = !isSoftwareGl;
      dummy.add(dTorso);

      const dCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), coreMat);
      dCore.position.set(-0.42, 1.78, 0);
      dummy.add(dCore);

      const dCollar = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 10, 24), goldMat);
      dCollar.rotation.x = Math.PI / 2;
      dCollar.position.y = 2.34;
      dummy.add(dCollar);

      const dHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), stoneDarkMat);
      dHead.position.y = 2.75;
      dHead.castShadow = !isSoftwareGl;
      dummy.add(dHead);

      const dHalo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.032, 8, 32), goldMat);
      dHalo.position.y = 2.82;
      dHalo.rotation.y = Math.PI / 2;
      dummy.add(dHalo);

      const dPauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.56), stoneDarkMat);
      dPauldronL.position.set(0, 2.15, 0.85);
      dPauldronL.rotation.x = 0.28;
      dummy.add(dPauldronL);

      const dPauldronR = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.56), stoneDarkMat);
      dPauldronR.position.set(0, 2.15, -0.85);
      dPauldronR.rotation.x = -0.28;
      dummy.add(dPauldronR);

      scene.add(dummy);

      // ---- TACTICAL AURA MESHES ----
      // Flame Wall vertical translucent curtain
      const flameWallMat = new THREE.MeshStandardMaterial({
        color: 0xff7b29,
        emissive: 0xff5a1f,
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const flameWall = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), flameWallMat);
      flameWall.position.set(-0.6, 1.15, 0);
      flameWall.rotation.y = Math.PI / 2;
      scene.add(flameWall);

      // Sigil of Power floor rune ring under caster
      const sigilRing = new THREE.Mesh(
        new THREE.RingGeometry(1.4, 1.62, 48),
        new THREE.MeshBasicMaterial({
          color: 0xe8d474,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      sigilRing.rotation.x = -Math.PI / 2;
      sigilRing.position.set(-3.2, 0.055, 0);
      scene.add(sigilRing);

      // Frost Bomb / Elemental Weakness debuff ring under dummy
      const exposureRing = new THREE.Mesh(
        new THREE.RingGeometry(1.55, 1.82, 48),
        new THREE.MeshBasicMaterial({
          color: 0x7ad4ea,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      exposureRing.rotation.x = -Math.PI / 2;
      exposureRing.position.set(3.2, 0.055, 0);
      scene.add(exposureRing);

      // Floating Orb of Storms near dummy
      const orbOfStorms = new THREE.Group();
      orbOfStorms.position.set(1.5, 2.95, 1.15);
      const oCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0x99d9ff,
          emissive: 0x5ab0ff,
          emissiveIntensity: 2.2,
          roughness: 0.1,
        })
      );
      const oRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.025, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xe8d474 })
      );
      orbOfStorms.add(oCore, oRing);
      scene.add(orbOfStorms);

      // ---- WAVE PACK CONSTRUCTS (5 mobs orbiting right flank for Clear Speed test) ----
      const waveGroup = new THREE.Group();
      const waveMobs: THREE.Group[] = [];
      const mobOffsets = [
        { x: 2.3, z: -2.0 },
        { x: 4.1, z: -1.3 },
        { x: 3.1, z: 0.0 },
        { x: 4.3, z: 1.5 },
        { x: 2.2, z: 2.2 },
      ];
      const mobGeo = new THREE.OctahedronGeometry(0.45, 0);
      const mobRingGeo = new THREE.TorusGeometry(0.58, 0.03, 6, 18);
      mobOffsets.forEach((off) => {
        const mob = new THREE.Group();
        const body = new THREE.Mesh(
          mobGeo,
          new THREE.MeshStandardMaterial({
            color: 0x3b4963,
            emissive: 0xee8450,
            emissiveIntensity: 0.55,
            roughness: 0.35,
            metalness: 0.5,
          })
        );
        body.position.y = 1.1;
        const ring = new THREE.Mesh(
          mobRingGeo,
          new THREE.MeshBasicMaterial({ color: 0xee8450, transparent: true, opacity: 0.65 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.2;
        mob.add(body, ring);
        mob.position.set(off.x, 0, off.z);
        waveGroup.add(mob);
        waveMobs.push(mob);
      });
      waveGroup.visible = false;
      scene.add(waveGroup);

      // Projectiles pool
      const projectiles: Projectile[] = [];
      const projGeoSphere = new THREE.SphereGeometry(0.14, 10, 10);
      const projGeoComet = new THREE.IcosahedronGeometry(0.42, 1);

      function spawnSpellVisual(isBurst = false) {
        const { skillId: sk, dpsResult: res, gearState: gs, onHitPulse: pulse } = stateRef.current;
        const elemHex = ELEMENT_COLORS[sk] ?? 0xe8d474;
        const count = isBurst ? (sk === 'comet' ? 1 : 5) : sk === 'ember-fusillade' ? 3 : sk === 'spark' ? 2 : 1;

        for (let i = 0; i < count; i++) {
          const isCrit = Math.random() * 100 < res.effectiveCritChance;
          const isComet = sk === 'comet';
          const isStorm = sk === 'firestorm';
          const mat = new THREE.MeshStandardMaterial({
            color: isCrit ? 0xffffff : elemHex,
            emissive: elemHex,
            emissiveIntensity: isCrit ? 2.6 : 1.9,
            roughness: 0.12,
          });
          const mesh = new THREE.Mesh(isComet ? projGeoComet : projGeoSphere, mat);
          const start = new THREE.Vector3();
          const mobTarget = stateRef.current.waveMode
            ? waveMobs[i % waveMobs.length].position
            : null;
          const end = new THREE.Vector3(
            (mobTarget ? mobTarget.x : 3.2) + (Math.random() - 0.5) * 0.5,
            1.4 + (Math.random() - 0.5) * 0.85,
            (mobTarget ? mobTarget.z : 0) + (Math.random() - 0.5) * 0.65
          );

          if (isComet || isStorm) {
            start.set(
              end.x + (Math.random() - 0.5) * 1.4,
              isComet ? 9.0 : 7.5 + Math.random() * 1.6,
              end.z + (Math.random() - 0.5) * 1.4
            );
          } else {
            start.set(-2.5, 2.0 + (Math.random() - 0.5) * 0.3, 0.35 + (Math.random() - 0.5) * 0.4);
          }

          mesh.position.copy(start);
          if (isStorm) mesh.scale.setScalar(1.35);
          scene.add(mesh);

          projectiles.push({
            mesh,
            start,
            end,
            age: -i * 0.08,
            life: isComet ? 0.62 : isStorm ? 0.55 : 0.46,
            kind: isComet ? 'comet' : isStorm ? 'firestorm' : sk === 'frost-bomb' ? 'frost' : sk === 'ember-fusillade' ? 'ember' : 'spark',
            wobble: (Math.random() - 0.5) * 1.2,
            isCrit,
          });
        }

        // Secondary Orb of Storms bolt
        if (gs.hasOrbOfStorms && sk !== 'orb-of-storms') {
          const boltMat = new THREE.MeshStandardMaterial({
            color: 0xe8f4ff,
            emissive: 0x77baff,
            emissiveIntensity: 2.3,
            roughness: 0.1,
          });
          const bolt = new THREE.Mesh(projGeoSphere, boltMat);
          bolt.scale.setScalar(0.85);
          bolt.position.copy(orbOfStorms.position);
          scene.add(bolt);
          projectiles.push({
            mesh: bolt,
            start: orbOfStorms.position.clone(),
            end: new THREE.Vector3(3.2, 1.8, 0),
            age: 0,
            life: 0.25,
            kind: 'orb-bolt',
            wobble: 0.4,
            isCrit: false,
          });
        }

        if (pulse) {
          const critRoll = Math.random() * 100 < res.effectiveCritChance;
          const val = Math.round(
            res.avgHitAfterCrit * (critRoll ? 1.25 : 0.9 + Math.random() * 0.2)
          );
          pulse(val, critRoll);
        }
      }

      // Camera smooth reset & preset targets
      let camGoalPos = defaultCamPos.clone();
      let camGoalTarget = defaultTarget.clone();
      let resettingCam = false;
      controls.addEventListener('start', () => {
        resettingCam = false;
      });

      const CAM_PRESETS: Record<ArenaCameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
        iso: { pos: [0, 4.8, 10.6], target: [0, 1.35, 0] },
        cinema: { pos: [-5.8, 2.5, 6.2], target: [1.6, 1.5, 0] },
        boss: { pos: [5.4, 2.9, 5.2], target: [2.8, 1.85, 0] },
        wide: { pos: [0, 8.8, 13.5], target: [0, 1.0, 0] },
      };

      let activeRecInterval = 0;
      let activeRecTimeout = 0;
      let activeRecorder: MediaRecorder | null = null;

      apiRef.current = {
        triggerBurst: () => spawnSpellVisual(true),
        resetCamera: () => {
          camGoalPos.copy(defaultCamPos);
          camGoalTarget.copy(defaultTarget);
          resettingCam = true;
        },
        setCameraPreset: (preset) => {
          const p = CAM_PRESETS[preset];
          camGoalPos.set(p.pos[0], p.pos[1], p.pos[2]);
          camGoalTarget.set(p.target[0], p.target[1], p.target[2]);
          resettingCam = true;
        },
        startRecording: async (durationMs = 3500) => {
          if (typeof MediaRecorder === 'undefined' || !renderer.domElement.captureStream) {
            return null;
          }
          try {
            const stream = renderer.domElement.captureStream(24);
            const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
              ? 'video/webm;codecs=vp9'
              : MediaRecorder.isTypeSupported('video/webm')
                ? 'video/webm'
                : '';
            const recorder = mimeType
              ? new MediaRecorder(stream, { mimeType })
              : new MediaRecorder(stream);
            activeRecorder = recorder;
            const chunks: BlobPart[] = [];
            recorder.ondataavailable = (ev) => {
              if (ev.data.size > 0) chunks.push(ev.data);
            };
            const done = new Promise<Blob>((resolve) => {
              recorder.onstop = () => {
                activeRecorder = null;
                resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
              };
            });
            recorder.start();
            // Fire bursts during capture
            spawnSpellVisual(true);
            activeRecInterval = window.setInterval(() => {
              if (!disposed) spawnSpellVisual(true);
            }, 650);
            activeRecTimeout = window.setTimeout(() => {
              window.clearInterval(activeRecInterval);
              activeRecInterval = 0;
              if (recorder.state === 'recording') recorder.stop();
            }, durationMs);
            return await done;
          } catch {
            window.clearInterval(activeRecInterval);
            window.clearTimeout(activeRecTimeout);
            activeRecorder = null;
            return null;
          }
        },
      };

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || 960;
        const h = container.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Software-WebGL-safe pacing helper
      let frameId = 0;
      let disposed = false;
      let lastTime = performance.now();
      let castAccum = 0;
      let dummyShake = 0;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      }

      function tick() {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.08, (now - lastTime) / 1000);
        lastTime = now;
        const elapsed = now * 0.001;

        const { skillId: sk, bossId: bId, waveMode: isWave, gearState: gs, dpsResult: res, autoCast: auto } = stateRef.current;
        const elemHex = ELEMENT_COLORS[sk] ?? 0xe8d474;
        const bossSpec = getArenaBossById(bId);

        // Sync elemental accent colors without allocations
        crystalMat.color.setHex(elemHex);
        crystalMat.emissive.setHex(elemHex);
        casterLight.color.setHex(elemHex);

        // Toggle single boss vs wave pack
        dummy.visible = !isWave;
        waveGroup.visible = isWave;
        dummy.scale.setScalar(bossSpec.scale);
        dTorso.rotation.y += bossSpec.style === 'monolith' ? dt * 0.8 : 0;

        // Tactical aura visibility
        flameWall.visible = gs.hasFlameWall;
        sigilRing.visible = gs.hasSigilOfPower;
        exposureRing.visible = gs.hasFrostBombExposure || gs.hasElementalWeakness;
        orbOfStorms.visible = gs.hasOrbOfStorms;

        // Dummy core reflects boss identity + debuff state
        if (gs.hasFrostBombExposure) {
          coreMat.emissive.setHex(0x6fd2ee);
        } else if (gs.hasElementalWeakness) {
          coreMat.emissive.setHex(0xd9b468);
        } else {
          coreMat.emissive.set(bossSpec.glowHex);
        }

        // Smooth camera reset / preset damping
        if (resettingCam) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 4.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 4.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 4.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 4.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 4.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 4.5, dt);
          if (camera.position.distanceTo(camGoalPos) < 0.05) resettingCam = false;
        }
        controls.update();

        // Animate wave pack mobs
        if (isWave) {
          for (let i = 0; i < waveMobs.length; i++) {
            const m = waveMobs[i];
            const base = mobOffsets[i];
            m.position.x = base.x + Math.sin(elapsed * 1.4 + i) * 0.25;
            m.position.z = base.z + Math.cos(elapsed * 1.1 + i * 1.3) * 0.25;
            m.rotation.y += dt * 1.2;
          }
        }

        // Ambient kinetic motion
        staffCrystal.rotation.y += dt * 1.4;
        staffRing.rotation.y -= dt * 0.9;
        dHalo.rotation.x = Math.sin(elapsed * 0.8) * 0.16;
        dCore.rotation.y += dt * 1.1;
        orbOfStorms.position.y = 2.9 + Math.sin(elapsed * 2.1) * 0.18;
        oRing.rotation.x += dt * 2.2;
        oRing.rotation.y += dt * 1.4;

        // Orbiting infusion remnants
        for (let i = 0; i < infusionOrbs.length; i++) {
          const ang = elapsed * 1.3 + (i / 3) * Math.PI * 2;
          infusionOrbs[i].position.set(Math.cos(ang) * 0.92, 1.55 + Math.sin(elapsed * 2.4 + i) * 0.14, Math.sin(ang) * 0.92);
          infusionOrbs[i].visible = gs.hasEmpoweringInfusion || i === 0;
        }

        // Flickering braziers
        for (let i = 0; i < brazierFlames.length; i++) {
          const f = brazierFlames[i];
          const pulse = 1.1 + Math.sin(elapsed * 7.2 + i * 1.7) * 0.18;
          f.scale.set(0.85, pulse * 1.25, 0.85);
        }

        // Auto-casting rate scaled to calculated Cast Speed
        if (auto) {
          castAccum += dt;
          const interval = Math.max(0.32, Math.min(1.4, 1 / Math.max(0.7, res.castsPerSec)));
          if (castAccum >= interval) {
            castAccum = 0;
            spawnSpellVisual(false);
          }
        }

        // Update projectiles
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.age += dt;
          if (p.age < 0) continue;
          const t = p.age / p.life;
          if (t >= 1) {
            dummyShake = Math.min(0.24, dummyShake + (p.kind === 'comet' ? 0.18 : 0.08));
            scene.remove(p.mesh);
            (p.mesh.material as THREE.Material).dispose();
            projectiles.splice(i, 1);
            continue;
          }
          _vB.lerpVectors(p.start, p.end, t);
          if (p.kind === 'spark' || p.kind === 'orb-bolt') {
            _vB.z += Math.sin(t * Math.PI * 3) * p.wobble * (1 - t);
            _vB.y += Math.sin(t * Math.PI) * 0.28;
          } else if (p.kind === 'ember') {
            _vB.y += Math.sin(t * Math.PI) * 0.42;
          }
          p.mesh.position.copy(_vB);
          p.mesh.rotation.x += dt * 6;
          p.mesh.rotation.y += dt * 4;
        }

        // Dummy impact recoil
        dummyShake = Math.max(0, dummyShake - dt * 1.1);
        dummy.position.x = 3.2 + Math.sin(elapsed * 42) * dummyShake;
        dTorso.rotation.z = -dummyShake * 0.35;

        renderer.render(scene, camera);

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      }

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.clearInterval(activeRecInterval);
        window.clearTimeout(activeRecTimeout);
        if (activeRecorder && activeRecorder.state === 'recording') {
          try {
            activeRecorder.stop();
          } catch {
            // ignore
          }
        }
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        controls.dispose();
        floorMap.dispose();
        floorBump.dispose();
        shadowTex.dispose();
        envTex.dispose();
        projGeoSphere.dispose();
        projGeoComet.dispose();
        mobGeo.dispose();
        mobRingGeo.dispose();
        renderer.dispose();
      };
    }, []);

    return (
      <div className="relative w-full h-full bg-[#0c0f16]" data-testid="arena-3d-canvas">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0d0f14]/90 text-sm text-[#f2efe9] p-4">
            Kontekst grafiki 3D został chwilowo przerwany. Odśwież widok lub kartę.
          </div>
        )}
      </div>
    );
  }
);

Arena3DCanvas.displayName = 'Arena3DCanvas';
