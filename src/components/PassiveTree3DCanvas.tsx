import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { PassiveNodeItem } from '../data/poe2Data';
import { findEncyclopediaEntry } from '../data/poe2Encyclopedia';
import {
  createSafeFrameScheduler,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObject3D,
  prefersReducedMotion,
} from '../lib/webglSafe';

interface Props {
  nodes: PassiveNodeItem[];
  selectedNodeId: string;
  onSelectNode: (node: PassiveNodeItem) => void;
}

export const PassiveTree3DCanvas: React.FC<Props> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoverNode, setHoverNode] = useState<{ node: PassiveNodeItem; x: number; y: number } | null>(null);
  const selectedRef = useRef(selectedNodeId);
  selectedRef.current = selectedNodeId;
  const onSelectRef = useRef(onSelectNode);
  onSelectRef.current = onSelectNode;

  // Map percentage tree coordinates (x: 10..86, y: 28..72) onto a tilted 3D astrolabe
  const nodePositions = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    nodes.forEach((n, idx) => {
      const nx = ((n.x - 48) / 40) * 6.2;
      const nz = ((n.y - 50) / 28) * 4.2;
      const isKeystone = n.id === 'chaos-inoculation' || n.id === 'elemental-equilibrium';
      const layerY = isKeystone ? 1.55 : 0.45 + (idx % 3) * 0.25;
      map.set(n.id, new THREE.Vector3(nx, layerY, nz));
    });
    return map;
  }, [nodes]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const isSoft = detectSoftwareGl();
    const reduced = prefersReducedMotion();
    const w = container.clientWidth || 860;
    const h = container.clientHeight || 480;

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoft, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.042);
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 7.6, 11.4);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.6, 0);
    controls.enableDamping = !isSoft;
    controls.minDistance = 4.2;
    controls.maxDistance = 20;
    controls.update();

    const hemi = new THREE.HemisphereLight(0x88b0e8, 0x101420, 0.9);
    const key = new THREE.DirectionalLight(0xffe9b5, 1.8);
    key.position.set(8, 12, 8);
    const coreLight = new THREE.PointLight(0x6ec4f2, 3.8, 22);
    coreLight.position.set(0, 1.4, 0);
    scene.add(hemi, key, coreLight);

    // Concentric astrolabe brass rings
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb99d56, metalness: 0.8, roughness: 0.32, transparent: true, opacity: 0.52 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.04, 10, 64), brassMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.035, 10, 72), brassMat);
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.03, 10, 84), brassMat);
    ring1.rotation.x = Math.PI / 2;
    ring2.rotation.x = Math.PI / 2;
    ring3.rotation.x = Math.PI / 2;
    ring1.position.y = -0.35;
    ring2.position.y = -0.45;
    ring3.position.y = -0.55;
    scene.add(ring1, ring2, ring3);

    const gyroRing = new THREE.Mesh(
      new THREE.TorusGeometry(7.2, 0.022, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x6ec4f2, transparent: true, opacity: 0.3 })
    );
    scene.add(gyroRing);

    // Edges between prerequisite nodes
    const lineMat = new THREE.LineBasicMaterial({ color: 0x4f74ab, transparent: true, opacity: 0.7 });
    const edgeVerts: number[] = [];
    nodes.forEach((n) => {
      if (!n.prereq) return;
      const from = nodePositions.get(n.prereq);
      const to = nodePositions.get(n.id);
      if (!from || !to) return;
      edgeVerts.push(from.x, from.y, from.z, to.x, to.y, to.z);
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVerts, 3));
    scene.add(new THREE.LineSegments(edgeGeo, lineMat));

    // Nodes as 3D polyhedrons
    const pickables: Array<{ mesh: THREE.Mesh; node: PassiveNodeItem; mat: THREE.MeshStandardMaterial }> = [];
    nodes.forEach((n) => {
      const pos = nodePositions.get(n.id) ?? new THREE.Vector3();
      const isKeystone = n.id === 'chaos-inoculation' || n.id === 'elemental-equilibrium';
      const baseHex =
        n.id === 'chaos-inoculation'
          ? 0xc78ef5
          : n.element === 'lightning'
            ? 0xe8d474
            : n.element === 'fire'
              ? 0xee8450
              : 0x6ec4f2;
      const geo = isKeystone
        ? new THREE.OctahedronGeometry(0.46, 0)
        : new THREE.DodecahedronGeometry(0.32, 0);
      const mat = new THREE.MeshStandardMaterial({
        color: baseHex,
        emissive: baseHex,
        emissiveIntensity: n.id === selectedRef.current ? 2.3 : 0.8,
        metalness: 0.55,
        roughness: 0.22,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      scene.add(mesh);
      pickables.push({ mesh, node: n, mat });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getHit = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables.map((p) => p.mesh));
      if (hits.length === 0) return null;
      const hitMesh = hits[0].object;
      return pickables.find((p) => p.mesh === hitMesh)?.node ?? null;
    };

    const onMove = (e: PointerEvent) => {
      const node = getHit(e);
      if (node) {
        const rect = container.getBoundingClientRect();
        setHoverNode({ node, x: e.clientX - rect.left, y: e.clientY - rect.top });
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoverNode(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    let downPos = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const node = getHit(e);
      if (node) onSelectRef.current(node);
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    let lastT = performance.now();
    const scheduler = createSafeFrameScheduler(isSoft, (now) => {
      const dt = Math.min(0.06, (now - lastT) / 1000);
      lastT = now;
      const t = now * 0.001;
      const selId = selectedRef.current;

      if (!reduced) {
        gyroRing.rotation.x = 0.45 + Math.sin(t * 0.25) * 0.2;
        gyroRing.rotation.y += dt * 0.08;
      }

      const targetPos = nodePositions.get(selId);
      if (targetPos) {
        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetPos.x * 0.55, 3.2, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetPos.y, 3.2, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetPos.z * 0.55, 3.2, dt);
      }

      for (let i = 0; i < pickables.length; i++) {
        const p = pickables[i];
        const isSel = p.node.id === selId;
        p.mesh.rotation.y += dt * (isSel ? 1.8 : 0.45);
        p.mesh.scale.setScalar(isSel ? 1.32 + Math.sin(t * 4) * 0.08 : 1);
        p.mat.emissiveIntensity = isSel ? 2.4 : 0.78;
      }

      controls.update();
      renderer.render(scene, camera);
    });
    scheduler.start();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 860;
      const nh = container.clientHeight || 480;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      scheduler.stop();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [nodePositions, nodes]);

  const hoverEntry = hoverNode ? findEncyclopediaEntry(hoverNode.node.name) : null;

  return (
    <div className="relative h-[460px] md:h-[520px] rounded-2xl overflow-hidden border border-[#1f2c45] bg-[#070b14]">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute top-3 left-3 bg-[#090d16]/90 border border-[#1f2c45] rounded-lg px-3 py-1.5 text-[11px] text-[#9fb0d1] pointer-events-none">
        Astrolabium 3D · Przeciągaj, przybliżaj i klikaj węzły
      </div>
      {hoverNode && (
        <div
          className="absolute z-20 pointer-events-none bg-[#090d16]/95 border border-[#6ec4f2] rounded-lg px-3 py-2 text-xs shadow-xl max-w-[240px]"
          style={{ left: Math.min(hoverNode.x + 14, 560), top: Math.max(12, hoverNode.y - 12) }}
        >
          <div className="font-semibold text-[#eef2f9]">{hoverNode.node.name}</div>
          {hoverEntry?.plName && (
            <div className="text-[11px] text-[#6ec4f2]">{hoverEntry.plName}</div>
          )}
          <div className="text-[10px] text-[#90a1c4] mt-0.5">{hoverNode.node.stage} · {hoverNode.node.points} pkt</div>
        </div>
      )}
    </div>
  );
};
