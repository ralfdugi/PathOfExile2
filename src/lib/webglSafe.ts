import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareGl(): boolean {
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

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return tex;
}

export function createRadialGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPedestalStoneTexture(accentHex = '#6ec4f2'): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#151b26';
  ctx.fillRect(0, 0, s, s);

  const cx = s / 2;
  const cy = s / 2;
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const r = 16 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const v = 22 + Math.floor(Math.random() * 18);
    g.addColorStop(0, `rgba(${v + 4},${v + 8},${v + 15},0.35)`);
    g.addColorStop(1, 'rgba(14,18,26,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  for (let r = 68; r <= 230; r += 52) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 184, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(232,212,116,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 184, cy + Math.sin(a) * 184);
    ctx.lineTo(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198);
    ctx.stroke();
  }

  const bc = document.createElement('canvas');
  bc.width = s;
  bc.height = s;
  const bctx = bc.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 700; i++) {
    const shade = 95 + Math.floor(Math.random() * 65);
    bctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
  }
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 4;
  for (let r = 68; r <= 230; r += 52) {
    bctx.beginPath();
    bctx.arc(cx, cy, r, 0, Math.PI * 2);
    bctx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(c);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bc);
  return { colorMap, bumpMap };
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => {
        disposeMaterial(m);
      });
    } else if (mat) {
      disposeMaterial(mat);
    }
  });
}

function disposeMaterial(mat: THREE.Material): void {
  const rec = mat as unknown as Record<string, unknown>;
  for (const key of ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
    const val = rec[key];
    if (val instanceof THREE.Texture) {
      val.dispose();
    }
  }
  mat.dispose();
}

export function createSafeFrameScheduler(
  isSoftwareGl: boolean,
  tick: (now: number) => void
): { start: () => void; stop: () => void } {
  let rafId = 0;
  let timerId = 0;
  let running = false;

  const scheduleNext = () => {
    if (!running) return;
    if (isSoftwareGl) {
      timerId = window.setTimeout(() => {
        if (!running) return;
        rafId = window.requestAnimationFrame((t) => {
          if (!running) return;
          tick(t);
          scheduleNext();
        });
      }, 95);
    } else {
      rafId = window.requestAnimationFrame((t) => {
        if (!running) return;
        tick(t);
        scheduleNext();
      });
    }
  };

  return {
    start: () => {
      if (running) return;
      running = true;
      scheduleNext();
    },
    stop: () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    },
  };
}
