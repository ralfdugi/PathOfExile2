import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildStandaloneCompendiumHtml } from '../src/lib/exportHtml.ts';

const IMG_DIR = path.resolve(process.cwd(), 'src/assets/images');
const OUT_FILE = path.resolve(process.cwd(), 'public/poe2-czarodziejka-kompendium.html');

const ASSETS: Array<{ key: string; file: string; width: number; quality: number }> = [
  { key: 'metaHero', file: 'metahub_hero_stormweaver_1798354406197.jpg', width: 920, quality: 68 },
  { key: 'sceneLightning', file: 'skill_scene_lightning_1798354406048.jpg', width: 700, quality: 64 },
  { key: 'sceneCold', file: 'skill_scene_cold_1798354405885.jpg', width: 700, quality: 64 },
  { key: 'sceneFire', file: 'skill_scene_fire_1798354407216.jpg', width: 700, quality: 64 },
  { key: 'arenaFloor', file: 'arena_floor_sanctum_1798354407794.jpg', width: 920, quality: 62 },
  { key: 'astrolabe', file: 'poe2_astrolabe_tree_bg_1798353075925.jpg', width: 900, quality: 62 },
  { key: 'orbs', file: 'crafting_orbs_runes_1798352331283.jpg', width: 760, quality: 64 },
  { key: 'armor', file: 'sorceress_armor_relics_1798352331052.jpg', width: 680, quality: 64 },
  { key: 'staff', file: 'gear_arcane_staff_1798349658063.jpg', width: 680, quality: 64 },
  { key: 'frostSigil', file: 'frost_sigil_arcane_1798352331125.jpg', width: 760, quality: 62 },
];

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-html-'));
const embeddedImages: Record<string, string> = {};
let totalImgBytes = 0;

try {
  for (const item of ASSETS) {
    const srcPath = path.join(IMG_DIR, item.file);
    if (!fs.existsSync(srcPath)) {
      console.warn(`Skipping missing asset: ${item.file}`);
      continue;
    }
    const outPath = path.join(tmpDir, `${item.key}.jpg`);
    execFileSync('convert', [
      srcPath,
      '-strip',
      '-resize',
      `${item.width}x>`,
      '-quality',
      String(item.quality),
      outPath,
    ]);
    const buf = fs.readFileSync(outPath);
    totalImgBytes += buf.length;
    embeddedImages[item.key] = `data:image/jpeg;base64,${buf.toString('base64')}`;
    console.log(`Compressed ${item.key}: ${(buf.length / 1024).toFixed(1)} KB`);
  }

  const html = buildStandaloneCompendiumHtml({
    activeRoute: 'lightning',
    characterLevel: 14,
    checkedIds: [],
    embeddedImages,
  });

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, html, 'utf8');
  const finalSize = fs.statSync(OUT_FILE).size;
  console.log(
    `Generated ${OUT_FILE} (${(finalSize / 1024).toFixed(1)} KB total, ${(totalImgBytes / 1024).toFixed(1)} KB raw compressed images)`
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
