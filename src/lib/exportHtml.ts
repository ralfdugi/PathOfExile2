import {
  BOSS_ROTATION,
  BUILD_ROUTES,
  CHECKLIST_ITEMS,
  COMPENDIUM_SKILLS,
  CURRENCIES,
  GEAR_MILESTONES,
  GEAR_SLOTS,
  LEVELING_STAGES,
  PASSIVE_TREE_NODES,
  SOURCES_LIST,
} from '../data/poe2Data.ts';
import {
  ENCYCLOPEDIA_ENTRIES,
  ENTITY_TOKEN_REGEX,
  POLISH_LABEL_TOKENS,
  findEncyclopediaEntry,
  getEnglishDisplayLabel,
} from '../data/poe2Encyclopedia.ts';
import { DEFAULT_GEAR_BY_STAGE, SIM_SKILLS, type BuildRoute } from './poe2Math.ts';

export interface HtmlExportOptions {
  activeRoute?: BuildRoute;
  characterLevel?: number;
  checkedIds?: string[];
  savedBuilds?: Array<{ name: string; route: BuildRoute; level: number; estimatedDps: number; notes?: string }>;
  benchmarks?: Array<{ label: string; skillName: string; dps: number; castsPerSec: number; effectiveCrit: number }>;
  /** Optional compressed base64 data URIs injected by the offline HTML generator script. */
  embeddedImages?: Record<string, string>;
}

const ROUTE_PL: Record<BuildRoute, string> = {
  lightning: 'Błyskawice / Stormweaver',
  cold: 'Lód / Comet',
  fire: 'Ogień / Firestorm',
};

const SLOT_ICON_MAP: Record<string, { icon: string; entity: string }> = {
  Staff: { icon: 'staff', entity: 'Staff' },
  'Weapon Set II (Chiming Staff)': { icon: 'chiming-staff', entity: 'Chiming Staff' },
  'Helmet / Tiara': { icon: 'helm', entity: 'Helmet / Tiara' },
  'Body Armour / Robe': { icon: 'chest', entity: 'Body Armour / Robe' },
  Gloves: { icon: 'gloves', entity: 'Gloves' },
  Boots: { icon: 'boots', entity: 'Boots' },
  Amulet: { icon: 'amulet', entity: 'Amulet' },
  Rings: { icon: 'ring', entity: 'Rings' },
  Belt: { icon: 'belt', entity: 'Belt' },
  'Focus / Off-hand': { icon: 'focus', entity: 'Focus / Off-hand' },
};

const CURRENCY_ICON_MAP: Record<string, string> = {
  'Orb of Transmutation': 'orb-transmutation',
  'Orb of Augmentation': 'orb-augmentation',
  'Regal Orb': 'regal-orb',
  'Exalted Orb': 'exalted-orb',
  Runes: 'rune',
  'Lesser Jeweller’s Orb': 'jewellers-orb',
};

const BOSS_MAP: Record<number, { icon: string; entity: string }> = {
  1: { icon: 'sigil-of-power', entity: 'Sigil of Power' },
  2: { icon: 'orb-of-storms', entity: 'Orb of Storms' },
  3: { icon: 'frost-bomb', entity: 'Frost Bomb' },
  4: { icon: 'elemental-weakness', entity: 'Elemental Weakness' },
  5: { icon: 'ember-fusillade', entity: 'Ember Fusillade' },
  6: { icon: 'firestorm', entity: 'Firestorm' },
  7: { icon: 'mana-tempest', entity: 'Mana Tempest' },
};

const ICON_SVG_INNER: Record<string, string> = {
  spark: '<circle cx="12" cy="12" r="9" fill="#181c24" stroke="#e8d474" stroke-width="1.2"/><path d="M13 3L7 13h5l-1 8 6-10h-5l1-8z" fill="#f7e78b" class="poe-glint"/>',
  'orb-of-storms': '<circle cx="12" cy="12" r="9" fill="#0d1b2c" stroke="#6ec4f2" stroke-width="1.2"/><ellipse cx="12" cy="12" rx="8" ry="3.4" fill="none" stroke="#e8d474" stroke-width="1.2" class="poe-spin"/><circle cx="12" cy="12" r="3.4" fill="#9cd3ff" class="poe-pulse"/>',
  'ember-fusillade': '<circle cx="12" cy="12" r="9" fill="#24130d" stroke="#ee8450" stroke-width="1.2"/><path d="M5 17l6-10 1 2-5 9z" fill="#ffbe6b"/><path d="M10 18l6-12 1.2 2.2-5.4 10.6z" fill="#ff7f3b"/><circle cx="16.5" cy="7.5" r="2.2" fill="#ffe19e" class="poe-pulse"/>',
  'frost-bomb': '<circle cx="12" cy="12" r="9" fill="#0e1f30" stroke="#6ec4f2" stroke-width="1.2"/><polygon points="12,4 15.5,8.5 20,12 15.5,15.5 12,20 8.5,15.5 4,12 8.5,8.5" fill="#6ec4f2" opacity="0.9" class="poe-pulse"/><polygon points="12,7.5 14.5,12 12,16.5 9.5,12" fill="#e6f9ff"/>',
  'flame-wall': '<rect x="3" y="4" width="18" height="16" rx="3" fill="#26120c" stroke="#ee8450" stroke-width="1.1"/><path d="M7 18c-.5-3 1.2-4.8 1-7 1.8 1 2.2 2.5 2.4 4 .5-2.6 1.8-5.6 1.6-8 2.2 1.8 3.2 4.3 2.8 7 1-1.3 1.6-2.8 1.5-4.3 1.7 1.7 2.2 4.8 1 8.3z" fill="#ff984a" class="poe-pulse"/><path d="M10 18c0-2 1-3.5 2-5 1 1.5 2 3 2 5z" fill="#ffe49e"/>',
  firestorm: '<circle cx="12" cy="12" r="9" fill="#26120b" stroke="#f07840" stroke-width="1.2"/><ellipse cx="12" cy="7.5" rx="5.5" ry="2.2" fill="#462015" stroke="#ee8450" stroke-width="0.9"/><path d="M8.5 10l-1.5 6M12.5 10l-1 7.5M16 10l-1.2 5.5" stroke="#ffbe66" stroke-width="1.8" stroke-linecap="round"/>',
  comet: '<circle cx="12" cy="12" r="9" fill="#0d1926" stroke="#6ec4f2" stroke-width="1.2"/><path d="M18 5L10 13" stroke="#93e2ff" stroke-width="2.8" stroke-linecap="round" opacity="0.6"/><polygon points="8.5,11 13,12.5 11.5,17.5 6.8,16.5" fill="#6ec4f2" stroke="#e4f9ff" stroke-width="0.7" class="poe-glint"/>',
  'mana-tempest': '<circle cx="12" cy="12" r="9" fill="#10182a" stroke="#6ec4f2" stroke-width="1.2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#9bd0ff" stroke-width="1.2" stroke-dasharray="3 2" class="poe-spin"/><path d="M13 6l-3 6h3l-2 6" fill="none" stroke="#e8d474" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  'elemental-weakness': '<circle cx="12" cy="12" r="9" fill="#1a1426" stroke="#c78ef5" stroke-width="1.2"/><polygon points="12,5 18,16 6,16" fill="none" stroke="#d7b6ff" stroke-width="1.3" class="poe-spin"/><circle cx="12" cy="12.5" r="2.2" fill="#e87979" class="poe-pulse"/>',
  'mana-remnants': '<circle cx="12" cy="12" r="9" fill="#0f1829" stroke="#6ec4f2" stroke-width="1.2"/><path d="M12 5c3 4 4.5 6.5 4.5 9a4.5 4.5 0 01-9 0c0-2.5 1.5-5 4.5-9z" fill="#6ec4f2" stroke="#cce4ff" stroke-width="0.8"/>',
  'sigil-of-power': '<circle cx="12" cy="12" r="9" fill="#191810" stroke="#e8d474" stroke-width="1.3"/><rect x="7.5" y="7.5" width="9" height="9" fill="none" stroke="#f2d388" stroke-width="1.1" transform="rotate(45 12 12)" class="poe-spin"/><circle cx="12" cy="12" r="2.5" fill="#fff0b8" class="poe-pulse"/>',
  'orb-transmutation': '<circle cx="12" cy="12" r="9" fill="#2c211a" stroke="#9e7f63" stroke-width="1.4"/><path d="M6 12c2.5-3 5-1.5 6 0s3.5 3 6 0" fill="none" stroke="#8ad4ff" stroke-width="1.5" class="poe-glint"/><circle cx="12" cy="12" r="3" fill="#4f9ed6" opacity="0.7"/>',
  'orb-augmentation': '<circle cx="12" cy="12" r="9" fill="#102133" stroke="#6ec4f2" stroke-width="1.4"/><path d="M12 5v14M5 12h14" stroke="#b6e2ff" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="3.4" fill="#4a9ee8" class="poe-pulse"/>',
  'regal-orb': '<circle cx="12" cy="12" r="9" fill="#2b200e" stroke="#e8d474" stroke-width="1.4"/><polygon points="12,5 14.5,10 19,12 14.5,14 12,19 9.5,14 5,12 9.5,10" fill="#f5d37f" class="poe-glint"/><circle cx="12" cy="12" r="2.1" fill="#4e340e"/>',
  'exalted-orb': '<circle cx="12" cy="12" r="9" fill="#30200b" stroke="#f0a83a" stroke-width="1.5"/><circle cx="9.2" cy="9.5" r="1.7" fill="#ffe194"/><circle cx="14.8" cy="9.5" r="1.7" fill="#ffe194"/><circle cx="12" cy="14.5" r="2" fill="#ffe194" class="poe-pulse"/><path d="M12 5.2L12 8M6.5 16.5l2.5-1.5M17.5 16.5l-2.5-1.5" stroke="#ffbd59" stroke-width="1.3" stroke-linecap="round"/>',
  rune: '<polygon points="12,3 19,8 17,20 7,20 5,8" fill="#162238" stroke="#6ec4f2" stroke-width="1.2"/><path d="M12 6.5v11M12 8l3.5 3-3.5 3" fill="none" stroke="#96ebff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="poe-glint"/>',
  'jewellers-orb': '<circle cx="12" cy="12" r="9" fill="#1a1f2d" stroke="#e8d474" stroke-width="1.4"/><circle cx="9" cy="10" r="2.2" fill="#090d16" stroke="#6ec4f2" stroke-width="1.2"/><circle cx="15" cy="10" r="2.2" fill="#090d16" stroke="#ee8450" stroke-width="1.2"/><circle cx="12" cy="15.5" r="2.2" fill="#090d16" stroke="#e8d474" stroke-width="1.2" class="poe-pulse"/>',
  staff: '<path d="M6 19L16 9" stroke="#b7a98a" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="7.5" r="3.4" fill="none" stroke="#e8d474" stroke-width="1.3"/><circle cx="17.5" cy="7.5" r="1.6" fill="#6ec4f2" class="poe-glint"/>',
  'chiming-staff': '<path d="M6 19L16 9" stroke="#e8d474" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="7.5" r="3.4" fill="none" stroke="#e8d474" stroke-width="1.3"/><circle cx="17.5" cy="7.5" r="1.6" fill="#f2d388" class="poe-glint"/>',
  helm: '<path d="M4 17l2.5-8.5 3.5 3.5 2-6 2 6 3.5-3.5L20 17z" fill="#1d2842" stroke="#e8d474" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.8" fill="#6ec4f2"/>',
  chest: '<path d="M8 4h8l4 4-3 3v9H7v-9L4 8z" fill="#1a2740" stroke="#6ec4f2" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 7v12" stroke="#e8d474" stroke-width="1.2"/><circle cx="12" cy="10" r="1.5" fill="#6ec4f2"/>',
  gloves: '<path d="M7 19V9a1 1 0 012 0v3V6a1 1 0 012 0v6V5a1 1 0 012 0v7V7a1 1 0 012 0v6l2-2c.8-.7 2 .3 1.4 1.3L15 19z" fill="#1d2842" stroke="#e8d474" stroke-width="1.1" stroke-linejoin="round"/>',
  boots: '<path d="M7 4h6v9l5 3a2 2 0 01-1 3.7H6V5a1 1 0 011-1z" fill="#1b253d" stroke="#e8d474" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 9l2.5 2-1.5 1.5" fill="none" stroke="#6ec4f2" stroke-width="1.2" stroke-linecap="round"/>',
  amulet: '<path d="M7 4a5 5 0 0010 0" fill="none" stroke="#e8d474" stroke-width="1.3"/><polygon points="12,11 16,15 12,20 8,15" fill="#6ec4f2" stroke="#e8d474" stroke-width="1.1"/>',
  ring: '<circle cx="12" cy="13.5" r="6" fill="none" stroke="#e8d474" stroke-width="2.1"/><polygon points="12,4 14.8,7.2 12,10.2 9.2,7.2" fill="#6ec4f2" stroke="#eef2f9" stroke-width="0.6"/>',
  belt: '<rect x="3" y="9" width="18" height="6" rx="1.5" fill="#28231c" stroke="#e8d474" stroke-width="1.2"/><rect x="9" y="8" width="6" height="8" rx="1" fill="#141d31" stroke="#e8d474" stroke-width="1.3"/>',
  focus: '<polygon points="12,3 17,9 15,20 9,20 7,9" fill="#1b2740" stroke="#6ec4f2" stroke-width="1.2"/><polygon points="12,6 14.5,11 12,17 9.5,11" fill="#a8e8ff"/>',
  'chaos-inoculation': '<circle cx="12" cy="12" r="9" fill="#181224" stroke="#c78ef5" stroke-width="1.3"/><path d="M12 5l6 4v5c0 3.2-2.6 5.2-6 6.2-3.4-1-6-3-6-6.2V9z" fill="#2c1d40" stroke="#e8d474" stroke-width="1"/><circle cx="12" cy="12" r="2.2" fill="#e8c8ff"/>',
  'energy-shield': '<path d="M12 3l8 3.5v5.5c0 4.8-3.4 8-8 9.2C7.4 20 4 16.8 4 12V6.5z" fill="#122334" stroke="#6ec4f2" stroke-width="1.3"/>',
  'spell-damage': '<polygon points="12,3 14.6,9 21,9.6 16,13.8 17.5,20 12,16.8 6.5,20 8,13.8 3,9.6 9.4,9" fill="#232012" stroke="#e8d474" stroke-width="1.2"/>',
  'cast-speed': '<path d="M4 12h12m-4-5l5 5-5 5" fill="none" stroke="#e8d474" stroke-width="2" stroke-linecap="round"/><path d="M19 6v12" stroke="#6ec4f2" stroke-width="1.4" stroke-linecap="round"/>',
  spirit: '<circle cx="12" cy="12" r="8.5" fill="#242014" stroke="#e8d474" stroke-width="1.2"/><circle cx="12" cy="12" r="3.8" fill="#f7e9b5"/>',
  exposure: '<circle cx="12" cy="12" r="8.5" fill="#122230" stroke="#6ec4f2" stroke-width="1.2"/><path d="M12 6v9m-3.5-3.5L12 15l3.5-3.5" fill="none" stroke="#d4f6ff" stroke-width="1.8" stroke-linecap="round"/>',
  mana: '<circle cx="12" cy="12" r="8.5" fill="#111e33" stroke="#6ec4f2" stroke-width="1.3"/><path d="M12 6.5c2.2 3 3.6 5.2 3.6 7a3.6 3.6 0 01-7.2 0c0-1.8 1.4-4 3.6-7z" fill="#6ec4f2"/>',
  'passive-cold': '<polygon points="12,3 20,12 12,21 4,12" fill="#101727" stroke="#6ec4f2" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#6ec4f2"/>',
  'passive-fire': '<polygon points="12,3 20,12 12,21 4,12" fill="#101727" stroke="#ee8450" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#ee8450"/>',
  'passive-lightning': '<polygon points="12,3 20,12 12,21 4,12" fill="#101727" stroke="#e8d474" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#e8d474"/>',
  'passive-utility': '<polygon points="12,3 20,12 12,21 4,12" fill="#101727" stroke="#6ec4f2" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#c78ef5"/>',
  life: '<circle cx="12" cy="12" r="8.5" fill="#2a1316" stroke="#e17c7c" stroke-width="1.3"/><path d="M12 16.5s-4.5-2.6-4.5-5.6A2.5 2.5 0 0112 9.4a2.5 2.5 0 014.5 1.5c0 3-4.5 5.6-4.5 5.6z" fill="#e86f6f" class="poe-pulse"/>',
  'movement-speed': '<path d="M4 15l5-4 4 2 7-6" fill="none" stroke="#7ec296" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 7h5v5" fill="none" stroke="#7ec296" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  resistance: '<circle cx="12" cy="12" r="8.5" fill="#181f2e" stroke="#7ec296" stroke-width="1.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#a8e6be" stroke-width="1.2"/><circle cx="12" cy="12" r="1.5" fill="#7ec296"/>',
  penetration: '<circle cx="12" cy="12" r="8.5" fill="#181f2e" stroke="#ee8450" stroke-width="1.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#f7b089" stroke-width="1.2"/><circle cx="12" cy="12" r="1.5" fill="#ee8450"/>',
  'support-gem': '<circle cx="12" cy="12" r="8.5" fill="#141e33" stroke="#7ad4ea" stroke-width="1.2"/><polygon points="12,5 17.5,12 12,19 6.5,12" fill="#2c6fa8" stroke="#c7ebff" stroke-width="0.9" class="poe-glint"/><circle cx="12" cy="12" r="2" fill="#eef9ff"/>',
  'meta-skill': '<circle cx="12" cy="12" r="9" fill="#1b142c" stroke="#c78ef5" stroke-width="1.3"/><circle cx="12" cy="12" r="5" fill="none" stroke="#6ec4f2" stroke-width="1.2" stroke-dasharray="3 2" class="poe-spin"/><path d="M12.5 6.5L8.5 13h3.2L11 17.5l4.5-6.5h-3z" fill="#e8d474" class="poe-pulse"/>',
  'infusion-cold': '<circle cx="12" cy="12" r="8.5" fill="#0f2030" stroke="#7ad4ea" stroke-width="1.2"/><path d="M12 5c2.8 3.2 4.6 5.8 4.6 8.6a4.6 4.6 0 01-9.2 0c0-2.8 1.8-5.4 4.6-8.6z" fill="#7ad4ea" opacity="0.88" class="poe-pulse"/><circle cx="12" cy="13.5" r="2" fill="#fff" opacity="0.85"/>',
  'infusion-lightning': '<circle cx="12" cy="12" r="8.5" fill="#24200e" stroke="#e8d474" stroke-width="1.2"/><path d="M12 5c2.8 3.2 4.6 5.8 4.6 8.6a4.6 4.6 0 01-9.2 0c0-2.8 1.8-5.4 4.6-8.6z" fill="#e8d474" opacity="0.88" class="poe-pulse"/><circle cx="12" cy="13.5" r="2" fill="#fff" opacity="0.85"/>',
  'infusion-fire': '<circle cx="12" cy="12" r="8.5" fill="#28140d" stroke="#ee8450" stroke-width="1.2"/><path d="M12 5c2.8 3.2 4.6 5.8 4.6 8.6a4.6 4.6 0 01-9.2 0c0-2.8 1.8-5.4 4.6-8.6z" fill="#ee8450" opacity="0.88" class="poe-pulse"/><circle cx="12" cy="13.5" r="2" fill="#fff" opacity="0.85"/>',
  ailment: '<circle cx="12" cy="12" r="8.5" fill="#1d1528" stroke="#e87979" stroke-width="1.2"/><path d="M12 4.5l1.8 4.4 4.7.3-3.6 3 1.1 4.6L12 14.3 8 16.8l1.1-4.6-3.6-3 4.7-.3z" fill="#f0a870" stroke="#ffe0a8" stroke-width="0.6" class="poe-glint"/>',
  'uncut-gem': '<polygon points="12,3 18.5,7.5 17,17 12,21 7,17 5.5,7.5" fill="#1f2536" stroke="#e8d474" stroke-width="1.2"/><polygon points="12,5.5 15.5,9 14,15.5 12,18 10,15.5 8.5,9" fill="#9ec8ff" opacity="0.7" class="poe-glint"/>',
  flask: '<path d="M10 4h4v3.5l4.2 7.2A3 3 0 0115.6 19H8.4a3 3 0 01-2.6-4.3L10 7.5z" fill="#1c273b" stroke="#d9b468" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.8 14.5h8.4l-.8 3a1.5 1.5 0 01-1.4 1h-4a1.5 1.5 0 01-1.4-1z" fill="#6ec4f2" class="poe-pulse"/><rect x="9" y="2.8" width="6" height="1.8" rx="0.8" fill="#d9b468"/>',
  wand: '<path d="M5.5 19L15 9.5" stroke="#c8b99c" stroke-width="2.1" stroke-linecap="round"/><polygon points="16.5,4.5 18,7 20.5,8.5 18,10 16.5,12.5 15,10 12.5,8.5 15,7" fill="#7ad4ea" class="poe-glint"/>',
  'gem-level': '<circle cx="12" cy="12" r="8.5" fill="#231f10" stroke="#e8d474" stroke-width="1.2"/><path d="M12 6.5v11M6.5 12h11" stroke="#f7e78b" stroke-width="2.1" stroke-linecap="round" class="poe-pulse"/>',
};

const RADIAL_LAYOUT: Array<{
  id: string;
  name: string;
  x: number;
  y: number;
  branch: 'hub' | 'nw' | 'ne' | 'center' | 'asc';
  kind: 'start' | 'minor' | 'notable' | 'keystone' | 'ascendancy';
  icon: string;
  pts: number;
  labelPos: 'top' | 'bottom' | 'left' | 'right';
  stage?: string;
  effect?: string;
  statBoost?: string;
}> = [
  { id: 'start', name: 'Start: Sorceress (INT)', x: 500, y: 112, branch: 'hub', kind: 'start', icon: 'spirit', pts: 0, labelPos: 'top', stage: 'Start', effect: 'Pozycja startowa Czarodziejki na północy radialnego drzewka inteligencji.', statBoost: '+Inteligencja' },
  { id: 'm-nw', name: 'Spell Dmg', x: 432, y: 148, branch: 'nw', kind: 'minor', icon: 'spell-damage', pts: 2, labelPos: 'bottom', stage: 'Akt 1', effect: 'Mały węzeł startowy prowadzący do gałęzi zaklęć i ES.', statBoost: '+10% Spell Damage' },
  { id: 'm-ne', name: 'Elem Dmg', x: 568, y: 148, branch: 'ne', kind: 'minor', icon: 'passive-lightning', pts: 2, labelPos: 'bottom', stage: 'Akt 1', effect: 'Mały węzeł startowy prowadzący do gałęzi żywiołów i Crit.', statBoost: '+10% Elemental Damage' },
  { id: 'm-mid', name: 'Mana Flow', x: 500, y: 204, branch: 'center', kind: 'minor', icon: 'mana', pts: 3, labelPos: 'right', stage: 'Akt 1', effect: 'Wsparcie regeneracji many w centrum koła Sorceress.', statBoost: '+12% Mana Regen' },
  { id: 'raw-power', name: 'Raw Power', x: 356, y: 168, branch: 'nw', kind: 'notable', icon: 'spell-damage', pts: 4, labelPos: 'top' },
  { id: 'practiced-signs', name: 'Practiced Signs', x: 266, y: 138, branch: 'nw', kind: 'notable', icon: 'cast-speed', pts: 7, labelPos: 'top' },
  { id: 'potent-incantation', name: 'Potent Incantation', x: 256, y: 238, branch: 'nw', kind: 'notable', icon: 'passive-fire', pts: 15, labelPos: 'left' },
  { id: 'open-mind', name: 'Open Mind', x: 342, y: 282, branch: 'nw', kind: 'notable', icon: 'mana', pts: 21, labelPos: 'bottom' },
  { id: 'chaos-inoculation', name: 'Chaos Inoculation', x: 164, y: 294, branch: 'nw', kind: 'keystone', icon: 'chaos-inoculation', pts: 90, labelPos: 'bottom' },
  { id: 'elemental-force', name: 'Elemental Force', x: 644, y: 168, branch: 'ne', kind: 'notable', icon: 'passive-cold', pts: 11, labelPos: 'top' },
  { id: 'stormcharged', name: 'Stormcharged', x: 734, y: 138, branch: 'ne', kind: 'notable', icon: 'passive-lightning', pts: 44, labelPos: 'top' },
  { id: 'stormbreaker', name: 'Stormbreaker', x: 744, y: 242, branch: 'ne', kind: 'notable', icon: 'spark', pts: 53, labelPos: 'right' },
  { id: 'branching-bolts', name: 'Branching Bolts', x: 836, y: 294, branch: 'ne', kind: 'notable', icon: 'orb-of-storms', pts: 73, labelPos: 'bottom' },
  { id: 'secrets-orb', name: 'Secrets of the Orb', x: 426, y: 320, branch: 'center', kind: 'notable', icon: 'orb-of-storms', pts: 26, labelPos: 'bottom' },
  { id: 'empowering-infusions', name: 'Empowering Infusions', x: 574, y: 320, branch: 'center', kind: 'notable', icon: 'passive-fire', pts: 30, labelPos: 'bottom' },
  { id: 'elemental-equilibrium', name: 'Elemental Equilibrium', x: 500, y: 396, branch: 'center', kind: 'keystone', icon: 'frost-bomb', pts: 62, labelPos: 'left' },
  { id: 'asc-storm', name: 'Stormweaver', x: 500, y: 484, branch: 'asc', kind: 'ascendancy', icon: 'sigil-of-power', pts: 8, labelPos: 'bottom', stage: 'Ascendancy', effect: 'Główna ścieżka Ascendancy dla żywiołów, podwójnego Shock i burz.', statBoost: '8 pkt Ascendancy' },
];

const RADIAL_EDGES: Array<{ from: string; to: string; dashed?: boolean; branch: 'nw' | 'ne' | 'center' }> = [
  { from: 'start', to: 'm-nw', branch: 'nw' },
  { from: 'start', to: 'm-ne', branch: 'ne' },
  { from: 'start', to: 'm-mid', branch: 'center' },
  { from: 'm-nw', to: 'raw-power', branch: 'nw' },
  { from: 'raw-power', to: 'practiced-signs', branch: 'nw' },
  { from: 'raw-power', to: 'potent-incantation', branch: 'nw' },
  { from: 'potent-incantation', to: 'open-mind', branch: 'nw' },
  { from: 'potent-incantation', to: 'chaos-inoculation', dashed: true, branch: 'nw' },
  { from: 'm-ne', to: 'elemental-force', branch: 'ne' },
  { from: 'elemental-force', to: 'stormcharged', branch: 'ne' },
  { from: 'elemental-force', to: 'stormbreaker', branch: 'ne' },
  { from: 'stormbreaker', to: 'branching-bolts', branch: 'ne' },
  { from: 'stormcharged', to: 'branching-bolts', branch: 'ne' },
  { from: 'm-mid', to: 'secrets-orb', branch: 'center' },
  { from: 'm-mid', to: 'empowering-infusions', branch: 'center' },
  { from: 'open-mind', to: 'secrets-orb', branch: 'center' },
  { from: 'stormbreaker', to: 'empowering-infusions', branch: 'center' },
  { from: 'secrets-orb', to: 'elemental-equilibrium', branch: 'center' },
  { from: 'empowering-infusions', to: 'elemental-equilibrium', branch: 'center' },
  { from: 'elemental-equilibrium', to: 'asc-storm', branch: 'center' },
];

function renderIconSvg(kind: string, size = 24): string {
  const inner = ICON_SVG_INNER[kind] || ICON_SVG_INNER['passive-lightning'];
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="poe-ico" aria-hidden="true">${inner}</svg>`;
}

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function enrichHtml(text: string): string {
  if (!text) return '';
  return String(text)
    .split(ENTITY_TOKEN_REGEX)
    .map((part) => {
      if (!part) return '';
      const entry = findEncyclopediaEntry(part);
      if (!entry) return escapeHtml(part);
      const enLabel = getEnglishDisplayLabel(part, entry);
      return `<button type="button" class="poe-ent" data-open-entity="${escapeHtml(entry.name)}" data-label="${escapeHtml(enLabel)}" aria-label="${escapeHtml(enLabel)} — ${escapeHtml(entry.plName)}">${renderIconSvg(entry.iconKind, 14)}<span>${escapeHtml(enLabel)}</span></button>`;
    })
    .join('');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildStandaloneCompendiumHtml(opts: HtmlExportOptions = {}): string {
  const activeRoute: BuildRoute = opts.activeRoute ?? 'lightning';
  const characterLevel = Math.max(5, Math.min(95, Math.round(opts.characterLevel ?? 14)));
  const checkedIds = Array.isArray(opts.checkedIds) ? opts.checkedIds : [];
  const savedBuilds = Array.isArray(opts.savedBuilds) ? opts.savedBuilds : [];
  const benchmarks = Array.isArray(opts.benchmarks) ? opts.benchmarks : [];
  const imgs = opts.embeddedImages ?? {};
  const generatedAt = new Date().toLocaleDateString('pl-PL');

  const imgTag = (key: string, alt: string, cls = ''): string => {
    const src = imgs[key];
    if (!src) return '';
    return `<img data-img="${escapeHtml(key)}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="${escapeHtml(alt)}" class="${cls}" />`;
  };

  const routeCardsHtml = BUILD_ROUTES.map((b) => {
    const icon = b.id === 'cold' ? 'comet' : b.id === 'fire' ? 'firestorm' : 'spark';
    const artKey = b.id === 'cold' ? 'sceneCold' : b.id === 'fire' ? 'sceneFire' : 'sceneLightning';
    return `
      <div class="card${b.id === activeRoute ? ' card-active' : ''}" style="padding:0;overflow:hidden">
        ${imgs[artKey] ? `<div class="route-art">${imgTag(artKey, b.title, 'cover-img')}<div class="art-fade"></div><div class="route-badge">${renderIconSvg(icon, 22)}</div></div>` : ''}
        <div style="padding:16px">
          <div class="meta"><span style="color:${escapeHtml(b.accentColor)};font-weight:700">Tier ${escapeHtml(b.tier)}</span> · ${enrichHtml(b.subtitle)}</div>
          <h3>${enrichHtml(b.title)}</h3>
          <p class="small">${enrichHtml(b.summary)}</p>
          <p class="mono muted small">${enrichHtml(b.progression)}</p>
          <p class="small muted" style="margin:0">${enrichHtml(b.advice)}</p>
        </div>
      </div>`;
  }).join('\n');

  const heroQuickIcons = ['spark', 'orb-of-storms', 'ember-fusillade', 'frost-bomb', 'flame-wall', 'comet']
    .map((id) => {
      const sk = COMPENDIUM_SKILLS.find((s) => s.id === id);
      const label = sk ? sk.name : id;
      return `<button type="button" class="hero-ico-btn" data-open-entity="${escapeHtml(label)}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">${renderIconSvg(id, 24)}</button>`;
    })
    .join('');

  const skillsHtml = COMPENDIUM_SKILLS.map((sk) => {
    const elPl = sk.element === 'cold' ? 'Lód' : sk.element === 'fire' ? 'Ogień' : 'Błyskawice';
    const sceneKey =
      sk.id === 'frost-bomb' || sk.id === 'comet'
        ? 'sceneCold'
        : sk.id === 'ember-fusillade' || sk.id === 'flame-wall' || sk.id === 'firestorm'
          ? 'sceneFire'
          : sk.id === 'elemental-weakness'
            ? 'frostSigil'
            : 'sceneLightning';
    return `
      <details class="card skill-item" data-elem="${escapeHtml(sk.element)}"${sk.id === 'frost-bomb' ? ' open' : ''}>
        <summary>
          <div class="row-ico" style="align-items:center">
            <div class="ico-box" style="padding:8px">${renderIconSvg(sk.id, 30)}</div>
            <div style="min-width:0;flex:1">
              <span class="meta">${escapeHtml(elPl)} · ${escapeHtml(sk.role)}</span>
              <strong style="display:block;font-size:15px">${escapeHtml(sk.name)}</strong>
            </div>
            <span class="chev">▾</span>
          </div>
        </summary>
        <div class="details-body">
          <div class="skill-vfx-box" data-vfx-skill="${escapeHtml(sk.id)}" data-vfx-bg="${escapeHtml(sceneKey)}">
            ${imgs[sceneKey] ? imgTag(sceneKey, sk.name, 'cover-img') : ''}
            <canvas class="vfx-canvas" width="480" height="160"></canvas>
            <button type="button" class="vfx-toggle" aria-label="Wstrzymaj lub wznów animację">⏸</button>
          </div>
          <p style="margin-top:12px">${enrichHtml(sk.description)}</p>
          <p><span class="cyan">Wczesne wsparcia:</span> ${enrichHtml(sk.supportsEarly)}</p>
          <p><span class="cyan">Wsparcia rozwinięte / endgame:</span> ${enrichHtml(sk.supportsLate)}</p>
          <p class="muted"><span class="cyan">Przedmioty i pasywy:</span> ${enrichHtml(sk.gearAndPassives)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
            <button type="button" class="btn-cyan" data-open-entity="${escapeHtml(sk.name)}">Podsumowanie i statystyki (PoE2DB)</button>
          </div>
        </div>
      </details>`;
  }).join('\n');

  const nodeMapData = RADIAL_LAYOUT.map((lay) => {
    const matched = PASSIVE_TREE_NODES.find((p) => p.id === lay.id);
    return {
      ...lay,
      stage: matched?.stage ?? lay.stage ?? 'Akt',
      effect: matched?.effect ?? lay.effect ?? '',
      statBoost: matched?.statBoost ?? lay.statBoost ?? '',
      element: matched?.element ?? 'utility',
    };
  });

  const passiveRowsHtml = PASSIVE_TREE_NODES.map((n) => {
    const icon = n.id === 'chaos-inoculation' ? 'chaos-inoculation' : n.element === 'cold' ? 'passive-cold' : n.element === 'fire' ? 'passive-fire' : 'passive-lightning';
    return `<tr data-node-row="${escapeHtml(n.id)}"><td><button type="button" class="poe-ent" data-open-entity="${escapeHtml(n.name)}" style="font-size:13px;font-weight:600">${renderIconSvg(icon, 18)}<span>${escapeHtml(n.name)}</span></button></td><td class="muted">${escapeHtml(n.stage)}</td><td class="mono gold">${n.points}</td><td>${enrichHtml(n.effect)} <span class="muted">(${enrichHtml(n.statBoost)})</span></td></tr>`;
  }).join('\n');

  const gearSlotsHtml = GEAR_SLOTS.map((g) => {
    const meta = SLOT_ICON_MAP[g.slot] ?? { icon: 'staff', entity: 'Staff' };
    return `
      <div role="button" tabindex="0" class="card card-btn" data-open-entity="${escapeHtml(meta.entity)}">
        <div class="row-ico">
          <div class="ico-box">${renderIconSvg(meta.icon, 28)}</div>
          <div style="min-width:0">
            <div class="gold" style="font-weight:600;font-size:14px">${escapeHtml(g.slot)}</div>
            <div class="mono small" style="margin-top:2px;color:#eef2f9">${enrichHtml(g.priority)}</div>
            <div class="small muted" style="margin-top:3px">${enrichHtml(g.note)}</div>
          </div>
        </div>
      </div>`;
  }).join('\n');

  const milestonesHtml = GEAR_MILESTONES.map(
    (m) => `<tr><td data-label="Etap" class="mono gold">${escapeHtml(m.stage)}</td><td data-label="Przykładowe bazy">${enrichHtml(m.items)}</td><td data-label="Runy" class="muted">${enrichHtml(m.runes)}</td><td data-label="Cel">${enrichHtml(m.goal)}</td></tr>`
  ).join('\n');

  const currenciesHtml = CURRENCIES.map((c) => {
    const icon = CURRENCY_ICON_MAP[c.name] ?? 'regal-orb';
    return `
      <div role="button" tabindex="0" class="card card-btn" data-open-entity="${escapeHtml(c.name)}">
        <div class="row-ico">
          <div class="ico-box">${renderIconSvg(icon, 32)}</div>
          <div>
            <div class="meta">${escapeHtml(c.use)}</div>
            <h4>${escapeHtml(c.name)}</h4>
            <p class="small muted" style="margin:0">${enrichHtml(c.tip)}</p>
          </div>
        </div>
      </div>`;
  }).join('\n');

  const bossHtml = BOSS_ROTATION.map((r) => {
    const meta = BOSS_MAP[r.step] ?? { icon: 'spark', entity: 'Frost Bomb' };
    return `
      <div role="button" tabindex="0" class="card card-btn" data-open-entity="${escapeHtml(meta.entity)}">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <div class="ico-box">${renderIconSvg(meta.icon, 24)}</div>
          <span class="meta cyan mono">Krok ${r.step}</span>
        </div>
        <h4>${enrichHtml(r.title)}</h4>
        <p class="small muted" style="margin:0">${enrichHtml(r.detail)}</p>
      </div>`;
  }).join('\n');

  const sourcesHtml = SOURCES_LIST.map(
    (s) => `<li><strong>${escapeHtml(s.title)}</strong> — ${escapeHtml(s.desc)} <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Otwórz ↗</a></li>`
  ).join('\n');

  const savedBuildsHtml = savedBuilds.length
    ? savedBuilds
        .map(
          (b) =>
            `<li><strong>${escapeHtml(b.name)}</strong> · ${escapeHtml(ROUTE_PL[b.route] || b.route)} · poz. ${Number(b.level)} · <span class="mono gold">${Math.round(Number(b.estimatedDps)).toLocaleString('pl-PL')} DPS</span>${b.notes ? `<div class="small muted">${escapeHtml(b.notes)}</div>` : ''}</li>`
        )
        .join('\n')
    : '<li class="muted">Brak zapisanych buildów w tym eksporcie.</li>';

  const benchHtml = benchmarks.length
    ? benchmarks
        .map(
          (bm) =>
            `<li><strong>${escapeHtml(bm.label)}</strong> · ${escapeHtml(bm.skillName)} · ${Number(bm.castsPerSec)}/s · Crit ${Number(bm.effectiveCrit)}% — <span class="mono gold">${Math.round(Number(bm.dps)).toLocaleString('pl-PL')} DPS</span></li>`
        )
        .join('\n')
    : '<li class="muted">Brak zapisanych testów DPS w tym eksporcie.</li>';

  const offlineEncyclopedia = ENCYCLOPEDIA_ENTRIES.map((e) => ({
    id: e.id,
    name: e.name,
    plName: e.plName,
    aliases: e.aliases,
    categoryLabel: e.categoryLabel,
    iconKind: e.iconKind,
    summary: e.summary,
    stats: e.stats,
    interactions: e.interactions,
    tip: e.tip,
    sourceUrl: e.sourceUrl,
    arenaSkillId: e.arenaSkillId,
  }));

  const embeddedData = safeJsonForScript({
    activeRoute,
    characterLevel,
    checkedIds,
    levelingStages: LEVELING_STAGES,
    skills: SIM_SKILLS,
    presets: DEFAULT_GEAR_BY_STAGE,
    checklist: CHECKLIST_ITEMS,
    encyclopedia: offlineEncyclopedia,
    polishTokens: Array.from(POLISH_LABEL_TOKENS),
    icons: ICON_SVG_INNER,
    radialNodes: nodeMapData,
    radialEdges: RADIAL_EDGES,
    sceneImages: {
      metaHero: imgs.metaHero || '',
      sceneLightning: imgs.sceneLightning || '',
      sceneCold: imgs.sceneCold || '',
      sceneFire: imgs.sceneFire || '',
      frostSigil: imgs.frostSigil || '',
      arenaFloor: imgs.arenaFloor || '',
      astrolabe: imgs.astrolabe || '',
      orbs: imgs.orbs || '',
      armor: imgs.armor || '',
      staff: imgs.staff || '',
    },
  });

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23090d16'/%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%236ec4f2' stroke-width='1.5'/%3E%3Cpath d='M17 6l-6 11h5l-1 9 6-11h-5z' fill='%23e8d474'/%3E%3C/svg%3E" />
  <title>PoE2 Meta Hub Czarodziejka — Kompendium Offline</title>
  <meta name="description" content="Samodzielny, działający w 100% offline poradnik Path of Exile 2 (Sorceress / Stormweaver) w układzie Meta Hub: osadzone grafiki, animowane skille, radialne drzewko pasywne i Arena DPS 2.5D." />
  <style>
    :root { --bg:#090d16; --rail:#0d121f; --s1:#101727; --s2:#141d31; --s3:#1b2740; --bd:#1f2c45; --bd2:#2c3f63; --tx:#eef2f9; --mu:#90a1c4; --cy:#6ec4f2; --gd:#e8d474; --fi:#ee8450; --ci:#c78ef5; --ok:#7ec296; }
    * { box-sizing:border-box; }
    html,body { margin:0; padding:0; background:var(--bg); color:var(--tx); font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; line-height:1.5; }
    .app-shell { display:flex; min-height:100vh; }
    .rail { display:none; width:64px; flex-shrink:0; background:var(--rail); border-right:1px solid var(--bd); flex-direction:column; align-items:center; padding:14px 0; gap:10px; position:sticky; top:0; height:100vh; }
    @media (min-width:900px) { .rail { display:flex; } }
    .rail-btn { width:42px; height:42px; border-radius:10px; border:1px solid transparent; background:transparent; color:#7f90b3; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:18px; transition:.15s; }
    .rail-btn:hover { background:var(--s2); color:var(--tx); }
    .rail-btn.active { background:#1a2540; color:var(--cy); border-color:var(--bd2); }
    .main-col { flex:1; min-width:0; display:flex; flex-direction:column; }
    header { position:sticky; top:0; z-index:30; min-height:58px; background:rgba(13,18,31,.96); border-bottom:1px solid var(--bd); padding:8px 16px; display:flex; align-items:center; }
    .head-in { width:100%; max-width:1360px; margin:0 auto; display:flex; align-items:center; justify-content:space-between; gap:10px 14px; flex-wrap:wrap; }
    .brand { font-family:Georgia,serif; font-size:18px; font-weight:700; white-space:nowrap; display:flex; align-items:center; gap:8px; cursor:pointer; background:none; border:none; color:var(--tx); padding:0; }
    .brand span { color:var(--cy); }
    nav.top-nav { display:flex; align-items:center; gap:4px; overflow-x:auto; scrollbar-width:none; padding:2px 0; max-width:100%; }
    nav.top-nav::-webkit-scrollbar { display:none; }
    @media (max-width:720px) { .head-in { gap:8px; } nav.top-nav { width:100%; border-top:1px solid var(--bd); padding-top:8px; } }
    nav.top-nav button { background:transparent; color:#9fb0d1; border:none; border-radius:8px; padding:7px 11px; font-size:12.5px; font-weight:600; cursor:pointer; white-space:nowrap; transition:.15s; }
    nav.top-nav button:hover { color:var(--tx); background:var(--s2); }
    nav.top-nav button.active { color:#090d16; background:var(--cy); }
    main { flex:1; width:100%; max-width:1360px; margin:0 auto; padding:20px 16px 52px; }
    section { display:none; animation:fade .18s ease; }
    section.active { display:block; }
    @keyframes fade { from { opacity:.25; transform:translateY(4px); } to { opacity:1; transform:none; } }
    @keyframes poePulse { 0%,100% { transform:scale(1); opacity:.92; } 50% { transform:scale(1.08); opacity:1; } }
    @keyframes poeSpin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
    @keyframes poeGlint { 0%,100% { filter:brightness(1); } 50% { filter:brightness(1.3); } }
    @keyframes poeEdgeFlow { from { stroke-dashoffset:24; } to { stroke-dashoffset:0; } }
    .poe-ico { display:inline-block; vertical-align:middle; flex-shrink:0; }
    .poe-pulse { transform-origin:center; animation:poePulse 2.6s ease-in-out infinite; }
    .poe-spin { transform-origin:center; animation:poeSpin 14s linear infinite; }
    .poe-glint { animation:poeGlint 2.8s ease-in-out infinite; }
    .poe-edge-flow { stroke-dasharray:5 19; animation:poeEdgeFlow 2.6s linear infinite; }
    @media (prefers-reduced-motion: reduce) { .poe-pulse,.poe-spin,.poe-glint,.poe-edge-flow { animation:none !important; } }
    h1,h2,h3,h4 { font-family:Georgia,serif; margin:0 0 8px; }
    h1 { font-size:clamp(24px,3.2vw,38px); line-height:1.12; }
    h2 { font-size:clamp(20px,2.2vw,26px); margin-bottom:12px; }
    h3 { font-size:17px; margin-top:10px; }
    h4 { font-size:15px; }
    p { margin:0 0 10px; }
    a { color:var(--cy); text-decoration:none; }
    a:hover { text-decoration:underline; }
    .muted { color:var(--mu); }
    .cyan { color:var(--cy); }
    .gold { color:var(--gd); }
    .small { font-size:13px; }
    .mono { font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-variant-numeric:tabular-nums; }
    .meta { font-size:11.5px; color:var(--mu); margin-bottom:4px; }
    .cover-img { width:100%; height:100%; object-fit:cover; display:block; }
    .bento-hero { position:relative; border-radius:18px; overflow:hidden; border:1px solid var(--bd); background:linear-gradient(135deg,#122038 0%,#090d16 100%); min-height:250px; display:flex; align-items:flex-end; margin-bottom:16px; }
    .bento-hero > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 28%; opacity:.88; }
    .hero-ov { position:absolute; inset:0; background:linear-gradient(90deg,rgba(9,13,22,.94) 0%,rgba(9,13,22,.68) 54%,rgba(9,13,22,.2) 100%); }
    .hero-content { position:relative; z-index:2; padding:26px; max-width:680px; }
    .hero-icons { display:flex; flex-wrap:wrap; gap:6px; margin-top:14px; }
    .hero-ico-btn { width:36px; height:36px; border-radius:10px; background:rgba(13,18,31,.88); border:1px solid var(--bd2); display:flex; align-items:center; justify-content:center; cursor:pointer; transition:.15s; }
    .hero-ico-btn:hover { border-color:var(--cy); transform:translateY(-1px); }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:14px; }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:14px; }
    .grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; }
    .kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(175px,1fr)); gap:12px; margin-bottom:16px; }
    .bento-split { display:grid; grid-template-columns:1fr; gap:14px; margin-bottom:16px; }
    @media (min-width:960px) { .bento-split { grid-template-columns:7fr 5fr; } .tree-split { grid-template-columns:8fr 4fr !important; } }
    .card { background:var(--s1); border:1px solid var(--bd); border-radius:14px; padding:16px; }
    .card-active { border-color:var(--cy); }
    .card-btn { width:100%; text-align:left; color:inherit; font:inherit; cursor:pointer; transition:.15s; }
    .card-btn:hover { border-color:var(--cy); background:var(--s2); }
    .route-art { position:relative; height:140px; overflow:hidden; background:#090d16; }
    .art-fade { position:absolute; inset:0; background:linear-gradient(to top,#101727,transparent 65%); }
    .route-badge { position:absolute; bottom:10px; left:12px; padding:5px; border-radius:9px; background:rgba(9,13,22,.88); border:1px solid var(--bd2); display:flex; }
    .kpi { background:var(--s1); border:1px solid var(--bd); border-radius:14px; padding:14px 16px; }
    .kpi .val { font-size:24px; font-weight:700; color:var(--gd); font-family:ui-monospace,monospace; margin-top:4px; }
    .kpi .val-cy { color:var(--cy); }
    .row-ico { display:flex; align-items:flex-start; gap:12px; }
    .inline-ico { display:inline-flex; align-items:center; gap:6px; }
    .ico-box { background:var(--s2); border:1px solid var(--bd2); border-radius:10px; padding:7px; flex-shrink:0; display:flex; align-items:center; justify-content:center; }
    .btn-cyan { background:var(--cy); color:#090d16; border:none; border-radius:8px; padding:9px 15px; font-size:12.5px; font-weight:700; cursor:pointer; }
    .btn-cyan:hover { background:#8ed3f8; }
    .btn-gold { background:var(--gd); color:#090d16; border:none; border-radius:8px; padding:9px 15px; font-size:12.5px; font-weight:700; cursor:pointer; }
    .btn-ghost { background:var(--s2); color:var(--tx); border:1px solid var(--bd2); border-radius:8px; padding:8px 13px; font-size:12.5px; cursor:pointer; }
    .btn-ghost:hover { border-color:var(--cy); }
    .filter-bar { display:inline-flex; flex-wrap:wrap; gap:4px; padding:4px; background:var(--s1); border:1px solid var(--bd); border-radius:10px; margin-bottom:14px; }
    .filter-bar button { background:transparent; color:var(--mu); border:none; border-radius:7px; padding:6px 12px; font-size:12px; font-weight:600; cursor:pointer; }
    .filter-bar button.active { background:var(--cy); color:#090d16; }
    details.skill-item summary { list-style:none; cursor:pointer; }
    details.skill-item summary::-webkit-details-marker { display:none; }
    details.skill-item[open] { border-color:var(--cy); }
    details.skill-item[open] .chev { transform:rotate(180deg); }
    .chev { color:var(--mu); transition:.15s; font-size:12px; }
    .details-body { margin-top:12px; padding-top:12px; border-top:1px solid var(--bd); font-size:13px; }
    .skill-vfx-box { position:relative; width:100%; height:152px; border-radius:12px; overflow:hidden; border:1px solid var(--bd); background:#090d16; }
    .skill-vfx-box > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.8; }
    .skill-vfx-box canvas { position:relative; z-index:2; width:100%; height:100%; display:block; }
    .vfx-toggle { position:absolute; top:8px; right:8px; z-index:4; width:28px; height:28px; border-radius:7px; background:rgba(9,13,22,.85); border:1px solid var(--bd2); color:var(--tx); cursor:pointer; font-size:11px; }
    .tree-wrap { position:relative; border-radius:14px; overflow:hidden; border:1px solid var(--bd); background:#090d16; }
    .tree-bg { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.45; pointer-events:none; }
    .tree-hud { position:relative; z-index:3; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:10px 14px; font-size:11px; color:#cfd8eb; background:rgba(9,13,22,.6); }
    .tree-stage { position:relative; z-index:2; overflow:hidden; cursor:grab; }
    .tree-stage:active { cursor:grabbing; }
    .tree-svg { width:100%; height:420px; display:block; transform-origin:50% 50%; transition:transform .14s ease; }
    .arena-box { position:relative; width:100%; height:360px; border-radius:14px; overflow:hidden; border:1px solid var(--bd); background:#090d16; margin-bottom:14px; }
    .arena-box > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.42; pointer-events:none; }
    .arena-box canvas { position:relative; z-index:2; width:100%; height:100%; display:block; }
    .arena-hud { position:absolute; top:12px; left:12px; z-index:4; background:rgba(9,13,22,.9); border:1px solid var(--bd); border-radius:10px; padding:10px 14px; min-width:190px; }
    .arena-actions { position:absolute; top:12px; right:12px; z-index:4; display:flex; gap:6px; }
    table { width:100%; border-collapse:collapse; font-size:13px; background:var(--s1); border:1px solid var(--bd); border-radius:12px; overflow:hidden; }
    th,td { padding:10px 12px; border-bottom:1px solid #1a253d; text-align:left; vertical-align:top; }
    th { background:var(--s2); color:var(--cy); font-weight:600; font-size:12px; }
    tr[data-node-row] { cursor:pointer; }
    tr[data-node-row]:hover { background:var(--s2); }
    .table-wrap { overflow-x:auto; margin-bottom:16px; }
    @media (max-width:680px) {
      .resp-table thead { display:none; }
      .resp-table, .resp-table tbody, .resp-table tr, .resp-table td { display:block; width:100%; }
      .resp-table tr { border-bottom:1px solid var(--bd); padding:10px 12px; }
      .resp-table td { border:none; padding:4px 0; }
      .resp-table td::before { content:attr(data-label); display:block; font-size:11px; color:var(--mu); margin-bottom:2px; }
    }
    .controls { display:grid; grid-template-columns:repeat(auto-fit,minmax(195px,1fr)); gap:14px; margin-bottom:14px; }
    label.ctrl { display:block; font-size:12px; color:var(--mu); }
    label.ctrl input[type="range"], label.ctrl select { width:100%; margin-top:6px; accent-color:var(--cy); }
    select { background:var(--rail); color:var(--tx); border:1px solid var(--bd2); border-radius:8px; padding:8px 10px; font-size:13.5px; }
    .toggles { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; }
    .tog { background:var(--s2); border:1px solid var(--bd); border-radius:8px; padding:7px 10px; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:7px; }
    .tog input { accent-color:var(--cy); }
    .art-banner { position:relative; border-radius:14px; overflow:hidden; border:1px solid var(--bd); min-height:140px; display:flex; align-items:flex-end; margin-bottom:14px; background:var(--s1); }
    .art-banner > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .art-banner .ov { position:absolute; inset:0; background:linear-gradient(to top,rgba(9,13,22,.94),rgba(9,13,22,.35)); }
    .art-banner .tx { position:relative; z-index:2; padding:18px; }
    .gear-imgs { display:grid; grid-template-columns:1fr; gap:12px; }
    .gear-imgs .img-card { height:180px; border-radius:12px; overflow:hidden; border:1px solid var(--bd); background:var(--bg); }
    .chk-item { display:flex; align-items:flex-start; gap:10px; background:var(--s2); border:1px solid var(--bd); border-radius:10px; padding:10px 12px; font-size:12.5px; cursor:pointer; }
    .chk-item input { margin-top:3px; accent-color:var(--cy); }
    .chk-item.done { color:var(--ok); text-decoration:line-through; }
    .bar { height:8px; background:#17223a; border-radius:999px; overflow:hidden; margin:10px 0 14px; }
    .bar-fill { height:100%; background:linear-gradient(90deg,var(--cy),var(--gd)); transition:width .18s; }
    ul.clean { margin:0; padding-left:18px; }
    ul.clean li { margin-bottom:8px; font-size:13px; }
    .modal-bg { position:fixed; inset:0; background:rgba(3,6,12,.82); display:none; align-items:center; justify-content:center; padding:16px; z-index:60; }
    .modal-bg.open { display:flex; }
    .modal { background:var(--s1); border:1px solid var(--bd2); border-radius:18px; max-width:640px; width:100%; max-height:88vh; overflow-y:auto; overflow-x:hidden; }
    .modal-head { position:relative; height:158px; background:#090d16; overflow:hidden; }
    .modal-head > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.75; }
    .modal-head canvas { position:relative; z-index:2; width:100%; height:100%; display:block; }
    .modal-body { padding:20px; }
    .stat-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:8px; margin:12px 0; }
    .stat-box { background:var(--s2); border:1px solid var(--bd); border-radius:8px; padding:8px 10px; }
    .tip-box { background:var(--s2); border:1px solid var(--bd2); border-radius:10px; padding:10px 12px; font-size:12px; margin-top:12px; }
    .poe-ent { display:inline-flex; align-items:center; gap:4px; background:none; border:none; padding:0; margin:0 1px; font:inherit; color:#eef2f9; text-decoration:underline; text-decoration-color:rgba(110,196,242,.55); text-underline-offset:2px; cursor:pointer; vertical-align:baseline; }
    .poe-ent:hover, .poe-ent:focus-visible { color:#9ddbff; text-decoration-color:#6ec4f2; outline:none; }
    .em-badge { font-family:ui-monospace,monospace; font-size:10.5px; font-weight:700; text-transform:uppercase; margin-right:6px; vertical-align:middle; }
    .em-badge-en { color:var(--gd); }
    .em-badge-pl { color:var(--cy); }
    .em-pl { font-size:13px; color:#9ddbff; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    #poe-tip { position:fixed; z-index:80; display:none; pointer-events:none; width:276px; max-width:calc(100vw - 20px); background:rgba(12,19,34,.97); border:1px solid rgba(110,196,242,.75); border-radius:12px; padding:10px 12px; box-shadow:0 14px 34px rgba(3,6,14,.82); }
    #poe-tip.show { display:block; }
    .pt-row { display:flex; align-items:flex-start; gap:10px; }
    .pt-ico { padding:6px; border-radius:8px; background:var(--s2); border:1px solid var(--bd2); flex-shrink:0; display:flex; }
    .pt-cat { font-size:10px; color:var(--mu); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pt-line { font-size:12px; line-height:1.3; margin-top:2px; word-break:break-word; }
    .pt-hint { font-size:10px; color:#7c8eb3; margin-top:4px; }
    footer { border-top:1px solid var(--bd); padding:16px; font-size:12px; color:#7c8eb3; }
    .foot-in { max-width:1360px; margin:0 auto; display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; }
    @media print { .rail, header, .arena-actions, .vfx-toggle { display:none !important; } section { display:block !important; page-break-inside:avoid; margin-bottom:24px; } }
  </style>
</head>
<body>
<div class="app-shell">
  <aside class="rail" aria-label="Szybka nawigacja Meta Hub">
    <button type="button" class="rail-btn active" data-tab="start" title="Pulpit Meta Hub" aria-label="Pulpit Meta Hub"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1z"/></svg></button>
    <button type="button" class="rail-btn" data-tab="tree" title="Radialne drzewko pasywne" aria-label="Radialne drzewko pasywne"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.2,7.8 14.1,14.1 7.8,16.2 9.9,9.9"/></svg></button>
    <button type="button" class="rail-btn" data-tab="skills" title="Umiejętności i animacje" aria-label="Umiejętności i animacje"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 10-12h-7z"/></svg></button>
    <button type="button" class="rail-btn" data-tab="leveling" title="Leveling 5–90 i bossy" aria-label="Leveling 5–90 i bossy"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></button>
    <button type="button" class="rail-btn" data-tab="gear" title="Ekwipunek i crafting" aria-label="Ekwipunek i crafting"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12,2 15,8.5 22,9.3 17,14 18.2,21 12,17.5 5.8,21 7,14 2,9.3 9,8.5"/></svg></button>
    <button type="button" class="rail-btn" data-tab="calc" title="Arena DPS 2.5D" aria-label="Arena DPS 2.5D"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg></button>
    <button type="button" class="rail-btn" data-tab="progress" title="Postęp i źródła" aria-label="Postęp i źródła"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg></button>
  </aside>

  <div class="main-col">
    <header>
      <div class="head-in">
        <button type="button" class="brand" data-tab="start">${renderIconSvg('orb-of-storms', 22)}<span>PoE2 <span>Meta Hub</span></span></button>
        <nav class="top-nav" aria-label="Sekcje kompendium">
          <button type="button" data-tab="start" class="active">Start &amp; Buildy</button>
          <button type="button" data-tab="tree">Drzewko pasywne</button>
          <button type="button" data-tab="skills">Umiejętności</button>
          <button type="button" data-tab="leveling">Leveling 5–90</button>
          <button type="button" data-tab="gear">Ekwipunek</button>
          <button type="button" data-tab="calc">Kalkulator DPS</button>
          <button type="button" data-tab="progress">Postęp &amp; Źródła</button>
        </nav>
      </div>
    </header>

    <main>
      <!-- 1. DASHBOARD HOME -->
      <section id="tab-start" class="active">
        <div class="bento-hero">
          ${imgs.metaHero ? imgTag('metaHero', 'Czarodziejka Stormweaver w sanktuarium burz') : ''}
          <div class="hero-ov"></div>
          <div class="hero-content">
            <div class="meta cyan" style="font-weight:700;letter-spacing:.04em">PATH OF EXILE 2 · SORCERESS → STORMWEAVER · OFFLINE · ${escapeHtml(generatedAt)}</div>
            <h1>Kompendium Czarodziejki<br /><span class="cyan">Meta&nbsp;Hub</span></h1>
            <p class="small" style="color:#cfd8eb">Jeden samodzielny plik HTML z osadzonymi grafikami PoE2, animowanymi podglądami zaklęć na Canvas, interaktywnym radialnym drzewkiem pasywnym, encyklopedią PoE2DB i Areną DPS 2.5D.</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px">
              <button type="button" class="btn-cyan" data-tab="tree">Otwórz radialne drzewko</button>
              <button type="button" class="btn-ghost" data-tab="calc">Uruchom Arenę DPS</button>
            </div>
            <div class="hero-icons">${heroQuickIcons}</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi"><div class="meta">Aktywny kierunek</div><div class="val val-cy" style="font-size:18px;font-family:Georgia,serif">${escapeHtml(ROUTE_PL[activeRoute])}</div></div>
          <div class="kpi"><div class="meta">Poziom postaci</div><div class="val">${characterLevel}</div></div>
          <div class="kpi"><div class="meta">Szacowany DPS (Arena)</div><div class="val" id="home-dps">—</div></div>
          <div class="kpi"><div class="meta">Postęp checklisty</div><div class="val val-cy" id="home-chk">${checkedIds.length}/${CHECKLIST_ITEMS.length}</div></div>
        </div>

        <div class="bento-split">
          <div class="card" style="padding:0;overflow:hidden">
            <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--bd)">
              <div><strong style="font-size:14px">Podgląd drzewka radialnego (Strefa Północna INT)</strong></div>
              <button type="button" class="btn-ghost" style="padding:5px 10px;font-size:11.5px" data-tab="tree">Pełny planer ↗</button>
            </div>
            <div style="position:relative;height:250px;background:#090d16">
              ${imgs.astrolabe ? imgTag('astrolabe', 'Astrolabium drzewka pasywnego', 'tree-bg') : ''}
              <svg id="home-mini-tree" viewBox="0 0 1000 560" style="position:relative;z-index:2;width:100%;height:100%"></svg>
            </div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
            <div>
              <h3 style="margin-top:0">Waluty craftingu i priorytety</h3>
              <p class="small muted">Kliknij dowolną kulę lub runę po opis zastosowania i statystyki.</p>
              ${imgs.orbs ? `<div style="height:100px;border-radius:10px;overflow:hidden;border:1px solid var(--bd);margin:10px 0">${imgTag('orbs', 'Kule craftingu PoE2', 'cover-img')}</div>` : ''}
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
                ${CURRENCIES.map((c) => `<button type="button" class="card-btn" data-open-entity="${escapeHtml(c.name)}" style="background:var(--s2);border:1px solid var(--bd);border-radius:10px;padding:8px;text-align:center">${renderIconSvg(CURRENCY_ICON_MAP[c.name] || 'regal-orb', 24)}<div style="font-size:10.5px;color:#cfd8eb;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(c.name.replace('Orb of ', '').replace('Lesser ', ''))}</div></button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <h2 style="margin-top:18px">Animowane podglądy kluczowych zaklęć</h2>
        <div class="grid-3" style="margin-bottom:20px">
          <div class="card" style="padding:12px">
            <div class="skill-vfx-box" data-vfx-skill="spark" data-vfx-bg="sceneLightning">
              ${imgs.sceneLightning ? imgTag('sceneLightning', 'Spark VFX', 'cover-img') : ''}
              <canvas class="vfx-canvas" width="420" height="150"></canvas>
              <button type="button" class="vfx-toggle" aria-label="Pauza/Play">⏸</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
              <strong class="small">${enrichHtml('Spark + Orb of Storms')}</strong>
              <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:11px" data-open-entity="Spark">Opis</button>
            </div>
          </div>
          <div class="card" style="padding:12px">
            <div class="skill-vfx-box" data-vfx-skill="frost-bomb" data-vfx-bg="sceneCold">
              ${imgs.sceneCold ? imgTag('sceneCold', 'Frost Bomb VFX', 'cover-img') : ''}
              <canvas class="vfx-canvas" width="420" height="150"></canvas>
              <button type="button" class="vfx-toggle" aria-label="Pauza/Play">⏸</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
              <strong class="small">${enrichHtml('Frost Bomb (0.80 s → Exposure)')}</strong>
              <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:11px" data-open-entity="Frost Bomb">Opis</button>
            </div>
          </div>
          <div class="card" style="padding:12px">
            <div class="skill-vfx-box" data-vfx-skill="flame-wall" data-vfx-bg="sceneFire">
              ${imgs.sceneFire ? imgTag('sceneFire', 'Flame Wall VFX', 'cover-img') : ''}
              <canvas class="vfx-canvas" width="420" height="150"></canvas>
              <button type="button" class="vfx-toggle" aria-label="Pauza/Play">⏸</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
              <strong class="small">${enrichHtml('Flame Wall + Ember Fusillade')}</strong>
              <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:11px" data-open-entity="Flame Wall">Opis</button>
            </div>
          </div>
        </div>

        <h2>Katalog buildów i Tier lista</h2>
        <div class="grid">${routeCardsHtml}</div>
      </section>

      <!-- 2. LEVELING 5-90 -->
      <section id="tab-leveling">
        <h2>Leveling 5–90 i rotacja na bossów</h2>
        <div class="card" style="margin-bottom:16px">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-bottom:14px">
            <label class="ctrl" style="min-width:190px">Wybierz poziom postaci:
              <select id="lvl-select"></select>
            </label>
            <div class="meta cyan" id="lvl-meta" style="font-size:13px;font-weight:600"></div>
          </div>
          <div id="lvl-card" class="grid-2"></div>
        </div>
        <div class="art-banner">
          ${imgs.frostSigil ? imgTag('frostSigil', 'Rotacja Frost Bomb i Sigil of Power') : ''}
          <div class="ov"></div>
          <div class="tx">
            <h3 style="margin:0">Rotacja na bossów</h3>
            <p class="small muted" style="margin:2px 0 0">Kliknij dowolny krok, aby otworzyć podsumowanie umiejętności i parametry PoE2DB.</p>
          </div>
        </div>
        <div class="grid">${bossHtml}</div>
      </section>

      <!-- 3. SKILLS + LIVE VFX -->
      <section id="tab-skills">
        <h2>Umiejętności Czarodziejki (10 klejnotów z animacjami)</h2>
        <div class="filter-bar" id="skill-filters">
          <button type="button" data-filter="all" class="active">Wszystkie</button>
          <button type="button" data-filter="lightning">Błyskawice</button>
          <button type="button" data-filter="cold">Lód</button>
          <button type="button" data-filter="fire">Ogień</button>
        </div>
        <div class="grid-2" id="skills-grid">${skillsHtml}</div>
      </section>

      <!-- 4. INTERACTIVE RADIAL PASSIVE TREE -->
      <section id="tab-tree">
        <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:12px">
          <div>
            <div class="meta cyan">Strefa Północna Inteligencji · Sorceress → Stormweaver</div>
            <h2 style="margin:0">Radialne drzewko pasywne (jak w grze)</h2>
          </div>
          <div class="filter-bar" id="tree-filters" style="margin:0">
            <button type="button" data-branch="all" class="active">Całe</button>
            <button type="button" data-branch="nw">NW: ES / CI</button>
            <button type="button" data-branch="ne">NE: Żywioły</button>
            <button type="button" data-branch="center">Środek / Asc</button>
          </div>
        </div>

        <div class="bento-split tree-split">
          <div class="tree-wrap">
            ${imgs.astrolabe ? imgTag('astrolabe', 'Astrolabium drzewka pasywnego', 'tree-bg') : ''}
            <div class="tree-hud">
              <span><strong class="gold">Północ: Start (INT)</strong> · NW: Zaklęcia / Mana / CI · NE: Żywioły / Crit / Chain</span>
              <span style="display:flex;gap:5px;align-items:center">
                <button type="button" class="btn-ghost" style="padding:3px 9px" id="tree-zoom-out">−</button>
                <span class="mono" id="tree-zoom-val">100%</span>
                <button type="button" class="btn-ghost" style="padding:3px 9px" id="tree-zoom-in">+</button>
                <button type="button" class="btn-ghost" style="padding:3px 9px" id="tree-reset">Reset</button>
              </span>
            </div>
            <div class="tree-stage" id="tree-stage">
              <svg id="radial-tree-svg" class="tree-svg" viewBox="0 0 1000 560" role="img" aria-label="Interaktywne radialne drzewko pasywne Sorceress"></svg>
            </div>
          </div>

          <div class="card" id="tree-inspector" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px">
            <div>
              <div class="row-ico" style="align-items:center;margin-bottom:12px">
                <div class="ico-box" id="ti-ico"></div>
                <div>
                  <div class="meta cyan" id="ti-stage"></div>
                  <h3 id="ti-name" style="margin:0"></h3>
                </div>
              </div>
              <p class="small" id="ti-effect" style="color:#cfd8eb"></p>
              <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--bd)">
                <div class="meta">Wpływ na parametry</div>
                <div class="mono gold" id="ti-stat" style="font-size:13.5px;font-weight:600"></div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button type="button" class="btn-ghost" id="ti-open-db">Otwórz opis PoE2DB</button>
              <a class="btn-cyan" style="text-align:center" href="https://poe2planner.app/" target="_blank" rel="noopener noreferrer">Porównaj w PoE2 Planner ↗</a>
            </div>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Węzeł</th><th>Etap</th><th>Próg pkt</th><th>Działanie</th></tr></thead>
            <tbody>${passiveRowsHtml}</tbody>
          </table>
        </div>
      </section>

      <!-- 5. GEAR & CRAFTING -->
      <section id="tab-gear">
        <h2>Priorytety ekwipunku i crafting</h2>
        <div class="bento-split">
          <div class="gear-imgs">
            <div class="img-card">${imgs.staff ? imgTag('staff', 'Rytualny kostur Czarodziejki', 'cover-img') : ''}</div>
            <div class="img-card">${imgs.armor ? imgTag('armor', 'Zbroja i akcesoria Czarodziejki', 'cover-img') : ''}</div>
          </div>
          <div class="grid" style="grid-template-columns:1fr">${gearSlotsHtml}</div>
        </div>

        <h3 style="margin-top:18px">Kamienie milowe ekwipunku</h3>
        <div class="table-wrap">
          <table class="resp-table">
            <thead><tr><th>Etap</th><th>Przykładowe bazy</th><th>Runy</th><th>Cel</th></tr></thead>
            <tbody>${milestonesHtml}</tbody>
          </table>
        </div>

        <div class="art-banner">
          ${imgs.orbs ? imgTag('orbs', 'Waluty craftingu i runy z Path of Exile 2') : ''}
          <div class="ov"></div>
          <div class="tx">
            <h3 style="margin:0">Waluty craftingu, orby i runy</h3>
            <p class="small muted" style="margin:2px 0 0">Kliknij dowolną kulę lub runę, aby zobaczyć zastosowanie i wskazówki.</p>
          </div>
        </div>
        <div class="grid">${currenciesHtml}</div>
      </section>

      <!-- 6. ARENA 2.5D & DPS CALCULATOR -->
      <section id="tab-calc">
        <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:12px">
          <div>
            <div class="meta cyan">Symulacja 2.5D w czasie rzeczywistym · Offline</div>
            <h2 style="margin:0">Kalkulator DPS i Arena Testowa</h2>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button type="button" class="btn-ghost" data-preset="early">Akt 1 (poz. 14)</button>
            <button type="button" class="btn-ghost" data-preset="mid">Midgame (poz. 45)</button>
            <button type="button" class="btn-ghost" data-preset="endgame">Endgame CI (poz. 85)</button>
          </div>
        </div>

        <div class="arena-box">
          ${imgs.arenaFloor ? imgTag('arenaFloor', 'Posadzka sanktuarium areny') : ''}
          <canvas id="arena-canvas" width="1100" height="360"></canvas>
          <div class="arena-hud">
            <div class="meta" id="arena-sk-meta">Spark · poz. klejnotu —</div>
            <div class="mono gold" style="font-size:24px;font-weight:700" id="arena-dps">0 DPS</div>
            <div class="meta mono" id="arena-sub">0 rzutów/s · Crit 0%</div>
            <div class="meta mono" id="arena-delta" style="display:none"></div>
          </div>
          <div class="arena-actions">
            <button type="button" class="btn-cyan" id="arena-burst">Salwa testowa</button>
            <button type="button" class="btn-ghost" id="arena-toggle">⏸</button>
          </div>
        </div>

        <div class="card">
          <div class="controls">
            <label class="ctrl">Umiejętność
              <select id="calc-skill"></select>
            </label>
            <label class="ctrl">Poziom postaci: <strong id="v-clvl" class="gold mono">14</strong>
              <input id="c-clvl" type="range" min="5" max="95" value="${characterLevel}" />
            </label>
            <label class="ctrl">+Poziomy zaklęć: <strong id="v-slvl" class="gold mono">2</strong>
              <input id="c-slvl" type="range" min="0" max="12" value="2" />
            </label>
            <label class="ctrl">Increased Spell/Elem %: <strong id="v-inc" class="gold mono">65%</strong>
              <input id="c-inc" type="range" min="0" max="600" value="65" />
            </label>
            <label class="ctrl">Increased Cast Speed %: <strong id="v-cs" class="gold mono">18%</strong>
              <input id="c-cs" type="range" min="0" max="160" value="18" />
            </label>
            <label class="ctrl">Penetracja odporności %: <strong id="v-pen" class="gold mono">8%</strong>
              <input id="c-pen" type="range" min="0" max="80" value="8" />
            </label>
            <label class="ctrl">Szansa krytyczna (Inc. %): <strong id="v-crit" class="gold mono">20%</strong>
              <input id="c-crit" type="range" min="0" max="400" value="20" />
            </label>
            <label class="ctrl">Extra Elemental %: <strong id="v-ext" class="gold mono">12%</strong>
              <input id="c-ext" type="range" min="0" max="120" value="12" />
            </label>
          </div>

          <div class="toggles">
            <label class="tog"><input id="t-fw" type="checkbox" checked /> ${renderIconSvg('flame-wall', 16)} Flame Wall</label>
            <label class="tog"><input id="t-orb" type="checkbox" checked /> ${renderIconSvg('orb-of-storms', 16)} Orb of Storms</label>
            <label class="tog"><input id="t-exp" type="checkbox" checked /> ${renderIconSvg('frost-bomb', 16)} Frost Bomb Exposure (-20% Res)</label>
            <label class="tog"><input id="t-ew" type="checkbox" /> ${renderIconSvg('elemental-weakness', 16)} Elemental Weakness (-24% Res)</label>
            <label class="tog"><input id="t-inf" type="checkbox" /> ${renderIconSvg('passive-fire', 16)} Empowering Infusions (+35%)</label>
            <label class="tog"><input id="t-sig" type="checkbox" /> ${renderIconSvg('sigil-of-power', 16)} Sigil of Power (+40%)</label>
            <label class="tog"><input id="t-sb" type="checkbox" /> ${renderIconSvg('passive-lightning', 16)} Stormbreaker (+24% More)</label>
            <button type="button" class="btn-ghost" id="btn-baseline" style="margin-left:auto">Ustaw jako bazę A/B</button>
          </div>

          <div class="kpi-grid" style="margin:14px 0 0">
            <div class="kpi"><div class="meta">Łączny DPS</div><div class="val" id="k-dps">0</div></div>
            <div class="kpi"><div class="meta">Średnie trafienie (z Crit)</div><div class="val val-cy" id="k-hit">0</div></div>
            <div class="kpi"><div class="meta">Rzuty / sek</div><div class="val" id="k-cps">0</div></div>
            <div class="kpi"><div class="meta">Odporność wroga po debuffach</div><div class="val val-cy" id="k-res">0%</div></div>
          </div>
        </div>
      </section>

      <!-- 7. PROGRESS & SOURCES -->
      <section id="tab-progress">
        <h2>Checklista postępu kampanii</h2>
        <div class="card" style="margin-bottom:16px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">
            <div class="meta cyan mono" id="chk-summary"></div>
            <button type="button" class="btn-ghost" id="chk-clear">Wyczyść checklistę</button>
          </div>
          <div class="bar"><div class="bar-fill" id="chk-bar" style="width:0%"></div></div>
          <div class="grid-2" id="chk-grid"></div>
        </div>
        <div class="grid-2" style="margin-bottom:16px">
          <div class="card"><h3 style="margin-top:0">Zapisane buildy (migawka)</h3><ul class="clean">${savedBuildsHtml}</ul></div>
          <div class="card"><h3 style="margin-top:0">Wyniki testów DPS (migawka)</h3><ul class="clean">${benchHtml}</ul></div>
        </div>
        <div class="card">
          <h3 style="margin-top:0">Źródła i wiarygodność</h3>
          <ul class="clean">${sourcesHtml}</ul>
        </div>
      </section>
    </main>

    <footer>
      <div class="foot-in">
        <span>PoE2 Meta Hub Czarodziejki · Kompletny eksport w jednym pliku HTML (offline)</span>
        <span>Nieoficjalny poradnik fanowski Path of Exile 2</span>
      </div>
    </footer>
  </div>
</div>

<!-- Floating Bilingual EN + PL Tooltip -->
<div id="poe-tip" role="tooltip" aria-hidden="true"></div>

<!-- Offline PoE2DB Modal -->
<div class="modal-bg" id="entity-modal-bg" role="dialog" aria-modal="true" aria-labelledby="em-title">
  <div class="modal" id="entity-modal-box">
    <div class="modal-head">
      <img id="em-bg" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Tło opisu" style="display:none" />
      <canvas id="em-canvas" width="640" height="158"></canvas>
      <div style="position:absolute;inset:0;background:linear-gradient(to top,#101727,rgba(16,23,39,.3));pointer-events:none;z-index:3"></div>
      <button type="button" class="btn-ghost" id="em-close" style="position:absolute;top:10px;left:10px;z-index:5;padding:5px 10px" aria-label="Zamknij">✕</button>
      <div style="position:absolute;bottom:12px;left:18px;right:18px;z-index:4;display:flex;align-items:center;gap:12px">
        <div class="ico-box" id="em-icon" style="background:rgba(9,13,22,.9)"></div>
        <div style="min-width:0">
          <div class="meta cyan" id="em-cat" style="margin:0"></div>
          <h2 id="em-title" style="margin:0;font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></h2>
          <div id="em-pl" class="em-pl"></div>
        </div>
      </div>
    </div>
    <div class="modal-body">
      <p id="em-summary" class="small" style="color:#cfd8eb"></p>
      <div id="em-stats" class="stat-grid"></div>
      <ul id="em-inter" class="clean small muted"></ul>
      <div id="em-tip" class="tip-box"></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--bd);font-size:12px">
        <div style="display:flex;gap:8px">
          <button type="button" class="btn-cyan" id="em-try" style="display:none">Przetestuj na Arenie</button>
          <button type="button" class="btn-ghost" id="em-close-2">Zamknij opis</button>
        </div>
        <a id="em-src" href="#" target="_blank" rel="noopener noreferrer" class="muted" style="display:none">Źródło danych: PoE2DB ↗</a>
      </div>
    </div>
  </div>
</div>

<script id="poe2-data" type="application/json">${embeddedData}</script>
<script>
(function () {
  var data = JSON.parse(document.getElementById('poe2-data').textContent || '{}');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS_CHK = 'poe2_offline_checklist_v1';

  // Hydrate deduplicated embedded base64 images (keeps single HTML compact ~800 KB)
  if (data.sceneImages) {
    document.querySelectorAll('img[data-img]').forEach(function (imgEl) {
      var k = imgEl.getAttribute('data-img');
      if (k && data.sceneImages[k]) {
        imgEl.src = data.sceneImages[k];
      }
    });
  }

  // --- Shared Tab Switcher (top nav + left rail + CTA buttons) ---
  function switchTab(id) {
    document.querySelectorAll('main section').forEach(function (s) {
      s.classList.toggle('active', s.id === 'tab-' + id);
    });
    document.querySelectorAll('[data-tab]').forEach(function (b) {
      if (b.tagName === 'BUTTON' && (b.closest('nav') || b.closest('.rail'))) {
        b.classList.toggle('active', b.getAttribute('data-tab') === id);
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('[data-tab]').forEach(function (el) {
    el.addEventListener('click', function () {
      var id = el.getAttribute('data-tab');
      if (id) switchTab(id);
    });
  });

  // --- Skill Element Filter ---
  var sfBtns = document.querySelectorAll('#skill-filters button');
  sfBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      sfBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      document.querySelectorAll('#skills-grid details').forEach(function (d) {
        d.style.display = (f === 'all' || d.getAttribute('data-elem') === f) ? '' : 'none';
      });
    });
  });

  // --- Lightweight Reusable Spell Canvas Renderer ---
  function drawSpellEffect(ctx, w, h, skillId, time, particles, dt) {
    ctx.clearRect(0, 0, w, h);
    var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.14, w * 0.5, h * 0.5, w * 0.65);
    vig.addColorStop(0, 'rgba(9,13,22,0.08)');
    vig.addColorStop(1, 'rgba(9,13,22,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    function bolt(x1, y1, x2, y2, col, segs, spread) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (var i = 1; i < segs; i++) {
        var t = i / segs;
        ctx.lineTo(x1 + (x2 - x1) * t + (Math.random() - 0.5) * spread, y1 + (y2 - y1) * t + (Math.random() - 0.5) * spread);
      }
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.1;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.8;
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
    }

    if (skillId === 'spark' || skillId === 'mana-remnants') {
      if (Math.random() < 0.45 && particles.length < 28) {
        var ang = (Math.random() - 0.5) * 2.1;
        var spd = 110 + Math.random() * 85;
        particles.push({ x: w * 0.1, y: h * 0.5, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd * 0.72, life: 0, max: 1.9, r: 2.8, c: skillId === 'mana-remnants' ? '#6ec4f2' : '#e8d474' });
      }
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < 8 || p.y > h - 8) p.vy *= -0.95;
        if (p.x > w - 10 || p.x < 8) p.vx *= -0.92;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
        ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        if (skillId === 'spark' && i > 0 && Math.hypot(p.x - particles[i - 1].x, p.y - particles[i - 1].y) < 55) {
          ctx.strokeStyle = 'rgba(232,212,116,.5)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(particles[i - 1].x, particles[i - 1].y); ctx.stroke();
        }
        ctx.restore();
        if (p.life >= p.max) particles.splice(i, 1);
      }
    } else if (skillId === 'orb-of-storms' || skillId === 'mana-tempest') {
      var cx = w * 0.5, cy = h * 0.5, pr = 18 + Math.sin(time * 5) * 4;
      var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, pr * 2.4);
      g.addColorStop(0, '#eef8ff'); g.addColorStop(0.3, '#6ec4f2'); g.addColorStop(1, 'rgba(9,13,22,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, pr * 2.4, 0, Math.PI * 2); ctx.fill();
      for (var b = 0; b < 3; b++) {
        var ba = time * 1.6 + b * 2.1;
        bolt(cx, cy, cx + Math.cos(ba) * w * 0.25, cy + Math.sin(ba) * h * 0.34, b % 2 ? '#e8d474' : '#6ec4f2', 5, 12);
      }
    } else if (skillId === 'ember-fusillade' || skillId === 'flame-wall') {
      var wx = w * 0.44;
      if (skillId === 'flame-wall') {
        for (var j = 0; j < 10; j++) {
          var fy = h * 0.14 + j * h * 0.075, fx = wx + Math.sin(time * 7 + j) * 4;
          var fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 17);
          fg.addColorStop(0, '#ffe6a3'); fg.addColorStop(0.5, 'rgba(238,132,80,.7)'); fg.addColorStop(1, 'rgba(238,132,80,0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, 17, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (Math.random() < 0.36 && particles.length < 22) {
        particles.push({ x: w * 0.06, y: h * (0.25 + Math.random() * 0.5), vx: 190 + Math.random() * 70, vy: (Math.random() - 0.5) * 14, life: 0, max: 1.5, r: 5 });
      }
      for (var k = particles.length - 1; k >= 0; k--) {
        var q = particles[k]; q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;
        var hot = skillId === 'flame-wall' && q.x > wx;
        var pg = ctx.createRadialGradient(q.x, q.y, 1, q.x, q.y, hot ? 16 : 12);
        pg.addColorStop(0, '#fff2c4'); pg.addColorStop(0.45, hot ? '#ff6422' : '#ee8450'); pg.addColorStop(1, 'rgba(238,132,80,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(q.x, q.y, hot ? 16 : 12, 0, Math.PI * 2); ctx.fill();
        if (q.x > w + 16 || q.life >= q.max) particles.splice(k, 1);
      }
    } else if (skillId === 'frost-bomb') {
      var fcx = w * 0.5, fcy = h * 0.5, cyc = (time * 0.85) % 1;
      if (cyc < 0.72) {
        var fp = cyc / 0.72, fr = 12 + (1 - fp) * 28;
        ctx.strokeStyle = 'rgba(110,196,242,' + (0.35 + fp * 0.6) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(fcx, fcy, fr, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#d4f6ff'; ctx.beginPath(); ctx.moveTo(fcx, fcy - 12); ctx.lineTo(fcx + 10, fcy); ctx.lineTo(fcx, fcy + 12); ctx.lineTo(fcx - 10, fcy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#eef8ff'; ctx.font = '600 11px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText(Math.max(0.05, (1 - fp) * 0.8).toFixed(2) + ' s', fcx, fcy + 30);
      } else {
        var bl = (cyc - 0.72) / 0.28, br = 18 + bl * Math.min(w * 0.4, 150);
        ctx.strokeStyle = 'rgba(180,242,255,' + (1 - bl) + ')'; ctx.lineWidth = 3.5 * (1 - bl) + 1;
        ctx.beginPath(); ctx.arc(fcx, fcy, br, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (skillId === 'comet' || skillId === 'firestorm') {
      var isC = skillId === 'comet', col = isC ? '#6ec4f2' : '#ee8450', cnt = isC ? 1 : 6;
      for (var m = 0; m < cnt; m++) {
        var mc = (time * (isC ? 0.65 : 0.9) + m * 0.19) % 1;
        var tx = w * (isC ? 0.5 : 0.2 + (m * 0.13) % 0.65), ty = h * 0.74;
        var sx = tx + 55, sy = -18, mx = sx + (tx - sx) * mc, my = sy + (ty - sy) * mc;
        if (mc < 0.82) {
          var tg = ctx.createLinearGradient(mx + 26, my - 38, mx, my);
          tg.addColorStop(0, 'rgba(0,0,0,0)'); tg.addColorStop(1, col);
          ctx.strokeStyle = tg; ctx.lineWidth = isC ? 9 : 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(mx + 26, my - 38); ctx.lineTo(mx, my); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx, my, isC ? 6.5 : 3.2, 0, Math.PI * 2); ctx.fill();
        } else {
          var mb = (mc - 0.82) / 0.18;
          ctx.strokeStyle = isC ? 'rgba(110,196,242,' + (1 - mb) + ')' : 'rgba(238,132,80,' + (1 - mb) + ')';
          ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(tx, ty, (isC ? 72 : 26) * mb, (isC ? 22 : 10) * mb, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
    } else {
      ctx.save(); ctx.translate(w * 0.5, h * 0.52); ctx.scale(1, 0.56); ctx.rotate(time * 0.75);
      ctx.strokeStyle = skillId === 'elemental-weakness' ? '#c78ef5' : '#e8d474'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.24, 0, Math.PI * 2); ctx.stroke();
      for (var rk = 0; rk < 6; rk++) {
        var ra = rk * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(Math.cos(ra) * Math.min(w, h) * 0.24, Math.sin(ra) * Math.min(w, h) * 0.24);
        ctx.lineTo(Math.cos(ra) * Math.min(w, h) * 0.34, Math.sin(ra) * Math.min(w, h) * 0.34); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Mount VFX canvases
  var vfxStates = [];
  document.querySelectorAll('.skill-vfx-box').forEach(function (box) {
    var cv = box.querySelector('canvas');
    var btn = box.querySelector('.vfx-toggle');
    var sk = box.getAttribute('data-vfx-skill') || 'spark';
    if (!cv) return;
    var st = { cv: cv, ctx: cv.getContext('2d'), sk: sk, t: Math.random() * 4, parts: [], paused: reduceMotion };
    if (btn) {
      btn.textContent = st.paused ? '▶' : '⏸';
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation(); ev.preventDefault();
        st.paused = !st.paused;
        btn.textContent = st.paused ? '▶' : '⏸';
      });
    }
    drawSpellEffect(st.ctx, cv.width, cv.height, sk, st.t, st.parts, 0.016);
    vfxStates.push(st);
  });

  // --- Radial Passive Tree (Home Mini + Full Interactive Pan/Zoom/Filter) ---
  function renderRadialTree(svgId, interactive, filterBranch, selectedId) {
    var svg = document.getElementById(svgId);
    if (!svg) return;
    var ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    function el(tag, attrs, parent) {
      var n = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      if (parent) parent.appendChild(n);
      return n;
    }
    el('circle', { cx: 500, cy: 292, r: 248, fill: 'none', stroke: '#6ec4f2', 'stroke-width': 0.9, 'stroke-opacity': 0.16 }, svg);
    el('circle', { cx: 500, cy: 292, r: 168, fill: 'none', stroke: '#e8d474', 'stroke-width': 0.7, 'stroke-opacity': 0.16, 'stroke-dasharray': '4 6' }, svg);

    var nodeMap = {};
    (data.radialNodes || []).forEach(function (n) { nodeMap[n.id] = n; });

    (data.radialEdges || []).forEach(function (ed) {
      var a = nodeMap[ed.from], b = nodeMap[ed.to];
      if (!a || !b) return;
      var hi = filterBranch === 'all' || filterBranch === ed.branch;
      var g = el('g', { opacity: hi ? 1 : 0.2 }, svg);
      var col = ed.branch === 'ne' ? '#e8d474' : '#6ec4f2';
      el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: col, 'stroke-width': 2.4, 'stroke-dasharray': ed.dashed ? '6 5' : '' }, g);
      if (hi) el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: '#fff', 'stroke-width': 1.4, 'stroke-opacity': 0.7, class: 'poe-edge-flow' }, g);
    });

    (data.radialNodes || []).forEach(function (n) {
      var r = n.kind === 'keystone' || n.kind === 'ascendancy' ? 24 : n.kind === 'start' ? 22 : n.kind === 'notable' ? 19 : 11;
      var dimmed = filterBranch !== 'all' && n.branch !== 'hub' && n.branch !== filterBranch;
      var sel = interactive && n.id === selectedId;
      var col = n.id === 'chaos-inoculation' ? '#c78ef5' : n.kind === 'ascendancy' ? '#6ec4f2' : n.element === 'fire' ? '#ee8450' : n.element === 'cold' ? '#6ec4f2' : '#e8d474';
      var g = el('g', { opacity: dimmed ? 0.28 : 1, style: interactive ? 'cursor:pointer' : '' }, svg);
      if (sel) el('circle', { cx: n.x, cy: n.y, r: r + 8, fill: 'none', stroke: col, 'stroke-width': 2.2, 'stroke-opacity': 0.85 }, g);
      el('circle', { cx: n.x, cy: n.y, r: r, fill: '#0d121f', stroke: sel ? '#fff' : col, 'stroke-width': sel ? 3 : 2.2 }, g);
      if (n.kind === 'minor') {
        el('circle', { cx: n.x, cy: n.y, r: 4, fill: col }, g);
      } else {
        var inn = (data.icons && data.icons[n.icon]) || '';
        var sub = el('svg', { x: n.x - 11, y: n.y - 11, width: 22, height: 22, viewBox: '0 0 24 24' }, g);
        sub.innerHTML = inn;
      }
      var lx = n.labelPos === 'left' ? n.x - r - 14 : n.labelPos === 'right' ? n.x + r + 14 : n.x;
      var ly = n.labelPos === 'top' ? (n.pts > 0 && n.kind !== 'minor' ? n.y - r - 22 : n.y - r - 11) : n.labelPos === 'bottom' ? n.y + r + 18 : n.y + 4;
      var anc = n.labelPos === 'left' ? 'end' : n.labelPos === 'right' ? 'start' : 'middle';
      var t = el('text', { x: lx, y: ly, 'text-anchor': anc, fill: sel ? '#fff' : '#eef2f9', 'font-size': n.kind === 'minor' ? 11 : 13, 'font-weight': sel || n.kind === 'keystone' || n.kind === 'ascendancy' ? 700 : 600 }, g);
      t.textContent = n.name;
      if (n.pts > 0 && n.kind !== 'minor' && interactive) {
        var tp = el('text', { x: lx, y: ly + 14, 'text-anchor': anc, fill: '#6ec4f2', 'font-size': 10.5 }, g);
        tp.textContent = n.pts + ' pkt';
      }
      if (interactive) {
        g.addEventListener('click', function () { selectTreeNode(n.id); });
      }
      g.addEventListener('pointerenter', function (ev) { if (findEntry(n.name)) showTip(n.name, ev.clientX, ev.clientY, n.name); });
      g.addEventListener('pointermove', function (ev) { moveTip(ev.clientX, ev.clientY); });
      g.addEventListener('pointerleave', hideTip);
    });
  }

  var curBranch = 'all', curNodeId = 'secrets-orb', treeZoom = 1, treePan = { x: 0, y: 0 };
  function updateTreeTransform() {
    var s = document.getElementById('radial-tree-svg');
    if (s) s.style.transform = 'translate(' + treePan.x + 'px,' + treePan.y + 'px) scale(' + treeZoom + ')';
    var zv = document.getElementById('tree-zoom-val');
    if (zv) zv.textContent = Math.round(treeZoom * 100) + '%';
  }
  function selectTreeNode(id) {
    curNodeId = id;
    var n = (data.radialNodes || []).find(function (x) { return x.id === id; }) || data.radialNodes[0];
    if (!n) return;
    document.getElementById('ti-ico').innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24">' + ((data.icons && data.icons[n.icon]) || '') + '</svg>';
    document.getElementById('ti-stage').textContent = (n.stage || 'Akt') + (n.pts ? ' · ' + n.pts + ' pkt' : '');
    var nEntry = findEntry(n.name);
    var tiName = document.getElementById('ti-name');
    tiName.innerHTML = '';
    var bEn = document.createElement('span'); bEn.className = 'em-badge em-badge-en'; bEn.textContent = 'EN';
    tiName.appendChild(bEn); tiName.appendChild(document.createTextNode(n.name));
    if (nEntry) {
      var plDiv = document.createElement('div'); plDiv.className = 'em-pl';
      var bPl = document.createElement('span'); bPl.className = 'em-badge em-badge-pl'; bPl.textContent = 'PL';
      plDiv.appendChild(bPl); plDiv.appendChild(document.createTextNode(nEntry.plName));
      tiName.appendChild(plDiv);
    }
    enrichElement(document.getElementById('ti-effect'), n.effect || '');
    enrichElement(document.getElementById('ti-stat'), n.statBoost || '');
    var dbBtn = document.getElementById('ti-open-db');
    var hasEntry = Boolean(nEntry);
    dbBtn.style.display = hasEntry ? 'block' : 'none';
    dbBtn.onclick = function () { openModal(n.name); };
    renderRadialTree('radial-tree-svg', true, curBranch, curNodeId);
    document.querySelectorAll('tr[data-node-row]').forEach(function (tr) {
      tr.style.background = tr.getAttribute('data-node-row') === id ? '#17223a' : '';
    });
  }
  // --- Offline Bilingual Encyclopedia Tooltip, Rich Text Enricher & Modal ---
  var bg = document.getElementById('entity-modal-bg'), box = document.getElementById('entity-modal-box');
  var tipEl = document.getElementById('poe-tip');
  var modalAnim = null;
  var termMap = {}, termList = [];
  (data.encyclopedia || []).forEach(function (e) {
    [e.name].concat(e.aliases || []).forEach(function (t) {
      var k = String(t || '').trim().toLowerCase();
      if (k && !termMap[k]) { termMap[k] = e; termList.push(t); }
    });
  });
  termList.sort(function (a, b) { return b.length - a.length; });
  function escRx(s) { return s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&'); }
  var entRx = termList.length ? new RegExp('(?<![A-Za-zÀ-ÿ0-9])(' + termList.map(escRx).join('|') + ')(?![A-Za-zÀ-ÿ0-9])', 'gi') : null;
  function findEntry(query) {
    var q = String(query || '').trim().toLowerCase();
    return termMap[q] || (data.encyclopedia || []).find(function (e) { return e.id.toLowerCase() === q; });
  }
  var polishMap = { 'greater runy': 'Greater Runes', 'es': 'Energy Shield', 'coea': 'Cast on Elemental Ailment', 'all res': 'All Resistances', '75% res': '75% Resistances' };
  (data.polishTokens || []).forEach(function (t) { polishMap[String(t).toLowerCase()] = true; });
  function getEnLabel(matched, entry) {
    if (!entry) return matched;
    var trimmed = String(matched || '').trim();
    var lower = trimmed.toLowerCase();
    var mapped = polishMap[lower];
    if (typeof mapped === 'string') return mapped;
    if (mapped === true) return entry.name;
    return trimmed;
  }
  function enrichElement(el, text) {
    if (!el) return;
    el.innerHTML = '';
    if (!text) return;
    if (!entRx) { el.textContent = text; return; }
    var parts = String(text).split(entRx);
    parts.forEach(function (part) {
      if (!part) return;
      var entry = termMap[part.toLowerCase()];
      if (!entry) { el.appendChild(document.createTextNode(part)); return; }
      var enLabel = getEnLabel(part, entry);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poe-ent';
      btn.setAttribute('data-open-entity', entry.name);
      btn.setAttribute('data-label', enLabel);
      btn.setAttribute('aria-label', enLabel + ' — ' + entry.plName);
      var inn = (data.icons && data.icons[entry.iconKind]) || '';
      btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" class="poe-ico" aria-hidden="true">' + inn + '</svg>';
      btn.appendChild(document.createTextNode(enLabel));
      el.appendChild(btn);
    });
  }
  renderRadialTree('home-mini-tree', false, 'all', '');
  selectTreeNode('secrets-orb');
  document.querySelectorAll('#tree-filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      curBranch = b.getAttribute('data-branch');
      document.querySelectorAll('#tree-filters button').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderRadialTree('radial-tree-svg', true, curBranch, curNodeId);
    });
  });
  document.querySelectorAll('tr[data-node-row]').forEach(function (tr) {
    tr.addEventListener('click', function () { selectTreeNode(tr.getAttribute('data-node-row')); });
  });
  document.getElementById('tree-zoom-in').addEventListener('click', function () { treeZoom = Math.min(1.6, treeZoom + 0.15); updateTreeTransform(); });
  document.getElementById('tree-zoom-out').addEventListener('click', function () { treeZoom = Math.max(0.85, treeZoom - 0.15); updateTreeTransform(); });
  document.getElementById('tree-reset').addEventListener('click', function () { treeZoom = 1; treePan = { x: 0, y: 0 }; updateTreeTransform(); });
  var tStage = document.getElementById('tree-stage'), drag = null;
  tStage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, ox: treePan.x, oy: treePan.y }; });
  window.addEventListener('pointermove', function (e) { if (!drag) return; treePan.x = Math.max(-220, Math.min(220, drag.ox + e.clientX - drag.x)); treePan.y = Math.max(-150, Math.min(150, drag.oy + e.clientY - drag.y)); updateTreeTransform(); });
  window.addEventListener('pointerup', function () { drag = null; });
  function positionTip(x, y) {
    if (!tipEl || !tipEl.classList.contains('show')) return;
    var w = tipEl.offsetWidth || 276, h = tipEl.offsetHeight || 104;
    var left = Math.max(10, Math.min(window.innerWidth - w - 10, x - w / 2));
    var above = y - h - 14;
    var top = above >= 10 ? above : Math.min(window.innerHeight - h - 10, y + 18);
    tipEl.style.left = left + 'px';
    tipEl.style.top = top + 'px';
  }
  function showTip(query, x, y, matchedLabel) {
    if (!tipEl || bg.classList.contains('open')) return;
    var e = findEntry(query);
    if (!e) return;
    var enText = (matchedLabel && matchedLabel !== e.name) ? matchedLabel + ' (' + e.name + ')' : e.name;
    var inn = (data.icons && data.icons[e.iconKind]) || '';
    tipEl.innerHTML = '';
    var row = document.createElement('div'); row.className = 'pt-row';
    var ic = document.createElement('div'); ic.className = 'pt-ico';
    ic.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" class="poe-ico" aria-hidden="true">' + inn + '</svg>';
    var body = document.createElement('div'); body.style.minWidth = '0'; body.style.flex = '1';
    var cat = document.createElement('div'); cat.className = 'pt-cat'; cat.textContent = e.categoryLabel || '';
    var lEn = document.createElement('div'); lEn.className = 'pt-line';
    var sEn = document.createElement('span'); sEn.className = 'em-badge em-badge-en'; sEn.textContent = 'EN';
    var tEn = document.createElement('strong'); tEn.textContent = enText;
    lEn.appendChild(sEn); lEn.appendChild(tEn);
    var lPl = document.createElement('div'); lPl.className = 'pt-line'; lPl.style.color = '#9ddbff';
    var sPl = document.createElement('span'); sPl.className = 'em-badge em-badge-pl'; sPl.textContent = 'PL';
    lPl.appendChild(sPl); lPl.appendChild(document.createTextNode(e.plName || ''));
    var hint = document.createElement('div'); hint.className = 'pt-hint'; hint.textContent = 'Kliknij ikonę po pełny opis i staty';
    body.appendChild(cat); body.appendChild(lEn); body.appendChild(lPl); body.appendChild(hint);
    row.appendChild(ic); row.appendChild(body); tipEl.appendChild(row);
    tipEl.classList.add('show');
    tipEl.setAttribute('aria-hidden', 'false');
    positionTip(x, y);
  }
  function moveTip(x, y) { positionTip(x, y); }
  function hideTip() { if (tipEl) { tipEl.classList.remove('show'); tipEl.setAttribute('aria-hidden', 'true'); } }
  window.addEventListener('scroll', hideTip, { passive: true });

  function openModal(query) {
    hideTip();
    var e = findEntry(query);
    if (!e) return;
    document.getElementById('em-cat').textContent = e.categoryLabel || '';
    var tEl = document.getElementById('em-title');
    tEl.innerHTML = '';
    var bEn = document.createElement('span'); bEn.className = 'em-badge em-badge-en'; bEn.textContent = 'EN';
    tEl.appendChild(bEn); tEl.appendChild(document.createTextNode(e.name));
    var plEl = document.getElementById('em-pl');
    if (plEl) {
      plEl.innerHTML = '';
      var bPl = document.createElement('span'); bPl.className = 'em-badge em-badge-pl'; bPl.textContent = 'PL';
      plEl.appendChild(bPl); plEl.appendChild(document.createTextNode(e.plName || ''));
    }
    enrichElement(document.getElementById('em-summary'), e.summary || '');
    var svgInner = (data.icons && data.icons[e.iconKind]) || (data.icons && data.icons['passive-lightning']) || '';
    document.getElementById('em-icon').innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24">' + svgInner + '</svg>';
    var mBg = document.getElementById('em-bg');
    var scKey = e.id === 'frost-bomb' || e.id === 'comet' ? 'sceneCold' : e.id === 'ember-fusillade' || e.id === 'flame-wall' || e.id === 'firestorm' ? 'sceneFire' : 'sceneLightning';
    if (data.sceneImages && data.sceneImages[scKey]) { mBg.src = data.sceneImages[scKey]; mBg.style.display = 'block'; } else { mBg.style.display = 'none'; }
    var mCv = document.getElementById('em-canvas');
    modalAnim = { cv: mCv, ctx: mCv.getContext('2d'), sk: e.id, t: 0, parts: [] };
    var stWrap = document.getElementById('em-stats'); stWrap.innerHTML = '';
    (e.stats || []).forEach(function (st) {
      var d = document.createElement('div'); d.className = 'stat-box';
      var l = document.createElement('div'); l.className = 'meta'; l.style.margin = '0'; l.textContent = st.label;
      var v = document.createElement('div'); v.className = 'mono small'; v.style.fontWeight = '600'; v.textContent = st.value;
      d.appendChild(l); d.appendChild(v); stWrap.appendChild(d);
    });
    var ul = document.getElementById('em-inter'); ul.innerHTML = '';
    (e.interactions || []).forEach(function (line) { var li = document.createElement('li'); enrichElement(li, line); ul.appendChild(li); });
    var tip = document.getElementById('em-tip'); tip.innerHTML = '';
    var ts = document.createElement('strong'); ts.className = 'gold'; ts.textContent = 'Wskazówka praktyczna: ';
    var tsp = document.createElement('span'); enrichElement(tsp, e.tip || '');
    tip.appendChild(ts); tip.appendChild(tsp);
    var tryBtn = document.getElementById('em-try');
    if (e.arenaSkillId) {
      tryBtn.style.display = 'inline-block';
      tryBtn.onclick = function () { skSel.value = e.arenaSkillId; updateCalc(); closeModal(); switchTab('calc'); };
    } else { tryBtn.style.display = 'none'; }
    var src = document.getElementById('em-src');
    if (e.sourceUrl) { src.href = e.sourceUrl; src.style.display = 'inline'; } else { src.style.display = 'none'; }
    bg.classList.add('open');
  }
  function closeModal() { bg.classList.remove('open'); modalAnim = null; }
  document.getElementById('em-close').addEventListener('click', closeModal);
  document.getElementById('em-close-2').addEventListener('click', closeModal);
  bg.addEventListener('click', closeModal);
  box.addEventListener('click', function (ev) { ev.stopPropagation(); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') closeModal();
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-open-entity') && ev.target.tagName === 'DIV') {
      ev.preventDefault();
      openModal(ev.target.getAttribute('data-open-entity'));
    }
  });
  document.addEventListener('click', function (ev) {
    var tgt = ev.target && ev.target.closest ? ev.target.closest('[data-open-entity]') : null;
    if (tgt && !tgt.closest('#entity-modal-bg .modal-head')) {
      ev.stopPropagation();
      openModal(tgt.getAttribute('data-open-entity'));
    }
  });
  document.addEventListener('pointerover', function (ev) {
    var tgt = ev.target && ev.target.closest ? ev.target.closest('[data-open-entity]') : null;
    if (tgt) showTip(tgt.getAttribute('data-open-entity'), ev.clientX, ev.clientY, tgt.getAttribute('data-label'));
  });
  document.addEventListener('pointermove', function (ev) {
    if (tipEl && tipEl.classList.contains('show')) moveTip(ev.clientX, ev.clientY);
  });
  document.addEventListener('pointerout', function (ev) {
    var tgt = ev.target && ev.target.closest ? ev.target.closest('[data-open-entity]') : null;
    if (tgt && (!ev.relatedTarget || !tgt.contains(ev.relatedTarget))) hideTip();
  });
  document.addEventListener('focusin', function (ev) {
    var tgt = ev.target && ev.target.closest ? ev.target.closest('[data-open-entity]') : null;
    if (tgt) {
      var r = tgt.getBoundingClientRect();
      showTip(tgt.getAttribute('data-open-entity'), r.left + r.width / 2, r.top, tgt.getAttribute('data-label'));
    }
  });
  document.addEventListener('focusout', function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest('[data-open-entity]')) hideTip();
  });

  // --- Leveling 5-90 ---
  var lvlSel = document.getElementById('lvl-select');
  for (var l = 5; l <= 90; l++) {
    var opt = document.createElement('option'); opt.value = String(l); opt.textContent = 'Poziom ' + l;
    if (l === data.characterLevel) opt.selected = true;
    lvlSel.appendChild(opt);
  }
  function renderLevel(lvl) {
    var stage = data.levelingStages.find(function (s) { return lvl >= s.minLvl && lvl <= s.maxLvl; }) || data.levelingStages[data.levelingStages.length - 1];
    document.getElementById('lvl-meta').textContent = stage.act + ' · zakres ' + stage.minLvl + '–' + stage.maxLvl;
    var card = document.getElementById('lvl-card'); card.innerHTML = '';
    [['Główne umiejętności', stage.skills], ['Klejnoty wsparcia', stage.supports], ['Priorytet ekwipunku', stage.gear], ['Zadanie na etapie', stage.task], ['Drzewko pasywne', stage.tree]].forEach(function (pair) {
      var div = document.createElement('div');
      var t = document.createElement('div'); t.className = 'meta cyan'; t.textContent = pair[0];
      var p = document.createElement('p'); p.className = 'small'; enrichElement(p, pair[1]);
      div.appendChild(t); div.appendChild(p); card.appendChild(div);
    });
  }
  lvlSel.addEventListener('change', function () { renderLevel(Number(lvlSel.value)); });
  renderLevel(Number(lvlSel.value));

  // --- Offline DPS Calculator + 2.5D Canvas Arena Simulator ---
  var skSel = document.getElementById('calc-skill');
  data.skills.forEach(function (sk) {
    var o = document.createElement('option'); o.value = sk.id; o.textContent = sk.name + ' (' + sk.plName + ')';
    skSel.appendChild(o);
  });
  var baselineDps = null, curDpsResult = { totalDps: 0, avgHit: 0, crit: 9, cps: 1.5, skillId: 'spark' };
  function baseGemForLvl(cl) {
    if (cl < 10) return 2; if (cl < 14) return 4; if (cl < 22) return 5; if (cl < 32) return 8;
    if (cl < 45) return 11; if (cl < 60) return 14; if (cl < 75) return 17; return 20;
  }
  function updateCalc() {
    var sk = data.skills.find(function (s) { return s.id === skSel.value; }) || data.skills[0];
    var cl = Number(document.getElementById('c-clvl').value);
    var sl = Number(document.getElementById('c-slvl').value);
    var inc = Number(document.getElementById('c-inc').value);
    var cs = Number(document.getElementById('c-cs').value);
    var pen = Number(document.getElementById('c-pen').value);
    var cr = Number(document.getElementById('c-crit').value);
    var ex = Number(document.getElementById('c-ext').value);
    document.getElementById('v-clvl').textContent = String(cl);
    document.getElementById('v-slvl').textContent = String(sl);
    document.getElementById('v-inc').textContent = inc + '%';
    document.getElementById('v-cs').textContent = cs + '%';
    document.getElementById('v-pen').textContent = pen + '%';
    document.getElementById('v-crit').textContent = cr + '%';
    document.getElementById('v-ext').textContent = ex + '%';
    var fw = document.getElementById('t-fw').checked, orb = document.getElementById('t-orb').checked;
    var exp = document.getElementById('t-exp').checked, ew = document.getElementById('t-ew').checked;
    var inf = document.getElementById('t-inf').checked, sig = document.getElementById('t-sig').checked;
    var sb = document.getElementById('t-sb').checked;

    var effLvl = Math.min(35, baseGemForLvl(cl) + sl);
    var baseAvg = ((sk.baseMin + sk.baseMax) / 2) * Math.pow(sk.levelScalingFactor, effLvl - 1);
    var fwAdd = (fw && (sk.id === 'spark' || sk.id === 'ember-fusillade')) ? 14 * Math.pow(1.09, effLvl - 1) : 0;
    var incMult = 1 + (inc + (inf ? 35 : 0) + (sig ? 40 : 0)) / 100;
    var extMult = 1 + ex / 100;
    var synMult = (sb ? 1.24 : 1) * (inf && sk.id === 'ember-fusillade' ? 1.18 : 1);
    var enemyBaseRes = cl >= 75 ? 50 : cl >= 40 ? 35 : 20;
    var effRes = Math.max(-50, Math.min(90, enemyBaseRes - (exp ? 20 : 0) - (ew ? 24 : 0) - pen));
    var mitMult = 1 - effRes / 100;
    var critChance = Math.min(100, sk.baseCritPct * (1 + cr / 100));
    var critMult = 1 + (critChance / 100) * 1.15;
    var avgHit = (baseAvg + fwAdd) * incMult * extMult * synMult * mitMult * critMult;
    var cps = (1 / sk.baseCastTime) * (1 + cs / 100);
    var orbBonus = (orb && sk.id !== 'orb-of-storms') ? (52 * Math.pow(1.11, effLvl - 1)) * incMult * mitMult * cps * 1.1 : 0;
    var total = Math.round(avgHit * cps * sk.hitsPerCast + orbBonus);

    curDpsResult = { totalDps: total, avgHit: Math.round(avgHit), crit: Number(critChance.toFixed(1)), cps: Number(cps.toFixed(2)), skillId: sk.id, name: sk.name, effLvl: effLvl };
    document.getElementById('k-dps').textContent = total.toLocaleString('pl-PL');
    document.getElementById('k-hit').textContent = Math.round(avgHit).toLocaleString('pl-PL');
    document.getElementById('k-cps').textContent = cps.toFixed(2);
    document.getElementById('k-res').textContent = Math.round(effRes) + '%';
    document.getElementById('arena-sk-meta').textContent = sk.name + ' · poz. klejnotu ' + effLvl;
    document.getElementById('arena-dps').textContent = total.toLocaleString('pl-PL') + ' DPS';
    document.getElementById('arena-sub').textContent = cps.toFixed(2) + ' rzutów/s · Crit ' + critChance.toFixed(1) + '%';
    var hd = document.getElementById('home-dps'); if (hd) hd.textContent = total.toLocaleString('pl-PL');
    var dl = document.getElementById('arena-delta');
    if (baselineDps !== null && baselineDps > 0) {
      var pct = (((total - baselineDps) / baselineDps) * 100).toFixed(1);
      dl.style.display = 'block';
      dl.style.color = total >= baselineDps ? '#7ec296' : '#e17c7c';
      dl.textContent = 'Δ vs baza: ' + (total >= baselineDps ? '+' : '') + pct + '%';
    }
  }
  ['calc-skill','c-clvl','c-slvl','c-inc','c-cs','c-pen','c-crit','c-ext','t-fw','t-orb','t-exp','t-ew','t-inf','t-sig','t-sb'].forEach(function (id) {
    var el = document.getElementById(id); if (el) el.addEventListener('input', updateCalc);
  });
  document.getElementById('btn-baseline').addEventListener('click', function () { baselineDps = curDpsResult.totalDps; updateCalc(); });
  document.querySelectorAll('[data-preset]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = data.presets[b.getAttribute('data-preset')]; if (!p) return;
      document.getElementById('c-clvl').value = p.characterLevel;
      document.getElementById('c-slvl').value = p.spellLevels;
      document.getElementById('c-inc').value = p.spellDamagePct;
      document.getElementById('c-cs').value = p.castSpeedPct;
      document.getElementById('c-pen').value = p.penetrationPct;
      document.getElementById('c-crit').value = p.critChancePct;
      document.getElementById('c-ext').value = p.extraElemPct;
      document.getElementById('t-fw').checked = p.hasFlameWall;
      document.getElementById('t-orb').checked = p.hasOrbOfStorms;
      document.getElementById('t-exp').checked = p.hasFrostBombExposure;
      document.getElementById('t-ew').checked = p.hasElementalWeakness;
      document.getElementById('t-inf').checked = p.hasEmpoweringInfusion;
      document.getElementById('t-sig').checked = p.hasSigilOfPower;
      document.getElementById('t-sb').checked = p.hasStormbreaker;
      updateCalc();
    });
  });
  updateCalc();

  // Canvas 2.5D Arena Loop
  var aCv = document.getElementById('arena-canvas'), aCtx = aCv.getContext('2d');
  var arenaPaused = reduceMotion, arenaParts = [], floatNums = [], castTimer = 0, aTime = 0, bossFlash = 0;
  function spawnSalvo(n) {
    var col = curDpsResult.skillId === 'frost-bomb' || curDpsResult.skillId === 'comet' ? '#6ec4f2' : curDpsResult.skillId === 'ember-fusillade' || curDpsResult.skillId === 'firestorm' ? '#ee8450' : '#e8d474';
    for (var i = 0; i < n; i++) {
      arenaParts.push({ x: 250, y: 185 + (Math.random() - 0.5) * 28, tx: 810, ty: 185 + (Math.random() - 0.5) * 44, t: 0, dur: 0.45 + Math.random() * 0.25, c: col, crit: Math.random() * 100 < curDpsResult.crit });
    }
  }
  document.getElementById('arena-burst').addEventListener('click', function () { spawnSalvo(6); });
  var aTog = document.getElementById('arena-toggle');
  aTog.textContent = arenaPaused ? '▶' : '⏸';
  aTog.addEventListener('click', function () { arenaPaused = !arenaPaused; aTog.textContent = arenaPaused ? '▶' : '⏸'; });

  function drawArena(dt) {
    var w = aCv.width, h = aCv.height;
    aTime += dt;
    bossFlash = Math.max(0, bossFlash - dt * 3);
    aCtx.clearRect(0, 0, w, h);

    // Subtle 2.5D perspective sanctum rings
    aCtx.save(); aCtx.translate(w * 0.5, h * 0.58); aCtx.scale(1, 0.34);
    aCtx.strokeStyle = 'rgba(110,196,242,0.22)'; aCtx.lineWidth = 3;
    aCtx.beginPath(); aCtx.arc(0, 0, 390, 0, Math.PI * 2); aCtx.stroke();
    aCtx.strokeStyle = 'rgba(232,212,116,0.2)'; aCtx.setLineDash([14, 10]); aCtx.rotate(aTime * 0.16);
    aCtx.beginPath(); aCtx.arc(0, 0, 260, 0, Math.PI * 2); aCtx.stroke();
    aCtx.setLineDash([]); aCtx.restore();

    // Arcane Sorceress Silhouette (left)
    aCtx.save(); aCtx.translate(230, 198);
    var sg = aCtx.createRadialGradient(0, -10, 6, 0, -10, 68);
    sg.addColorStop(0, 'rgba(110,196,242,0.5)'); sg.addColorStop(0.55, 'rgba(20,40,80,0.22)'); sg.addColorStop(1, 'rgba(9,13,22,0)');
    aCtx.fillStyle = sg; aCtx.beginPath(); aCtx.arc(0, -10, 68, 0, Math.PI * 2); aCtx.fill();
    // Runic pedestal rings
    aCtx.strokeStyle = 'rgba(110,196,242,0.85)'; aCtx.lineWidth = 2;
    aCtx.beginPath(); aCtx.ellipse(0, 32, 38, 12, 0, 0, Math.PI * 2); aCtx.stroke();
    aCtx.strokeStyle = 'rgba(232,212,116,0.45)'; aCtx.lineWidth = 1.2;
    aCtx.beginPath(); aCtx.ellipse(0, 32, 26, 8, 0, 0, Math.PI * 2); aCtx.stroke();
    // Flowing dark robe & shoulder mantle
    var cloakG = aCtx.createLinearGradient(0, -32, 0, 32);
    cloakG.addColorStop(0, '#1e2c4a'); cloakG.addColorStop(1, '#090d18');
    aCtx.fillStyle = cloakG; aCtx.strokeStyle = '#6ec4f2'; aCtx.lineWidth = 1.2;
    aCtx.beginPath(); aCtx.moveTo(-24, 32); aCtx.quadraticCurveTo(-18, -2, -12, -14); aCtx.lineTo(12, -14); aCtx.quadraticCurveTo(20, 0, 24, 32); aCtx.closePath(); aCtx.fill(); aCtx.stroke();
    // Trim & sigil sash
    aCtx.strokeStyle = '#e8d474'; aCtx.lineWidth = 1.5;
    aCtx.beginPath(); aCtx.moveTo(0, -12); aCtx.lineTo(0, 30); aCtx.stroke();
    // Hooded head & glowing eyes
    aCtx.fillStyle = '#0c1324'; aCtx.strokeStyle = '#6ec4f2'; aCtx.lineWidth = 1.3;
    aCtx.beginPath(); aCtx.moveTo(-12, -12); aCtx.quadraticCurveTo(0, -40, 12, -12); aCtx.closePath(); aCtx.fill(); aCtx.stroke();
    aCtx.fillStyle = '#b9eeff'; aCtx.shadowColor = '#6ec4f2'; aCtx.shadowBlur = 8;
    aCtx.beginPath(); aCtx.arc(-3.5, -21, 1.8, 0, Math.PI * 2); aCtx.arc(3.5, -21, 1.8, 0, Math.PI * 2); aCtx.fill();
    aCtx.shadowBlur = 0;
    // Ornate Arcane Staff + glowing storm crystal
    aCtx.strokeStyle = '#e8d474'; aCtx.lineWidth = 2.8; aCtx.lineCap = 'round';
    aCtx.beginPath(); aCtx.moveTo(18, 30); aCtx.lineTo(34, -36); aCtx.stroke();
    var orbG = aCtx.createRadialGradient(34, -38, 2, 34, -38, 16);
    orbG.addColorStop(0, '#ffffff'); orbG.addColorStop(0.35, '#6ec4f2'); orbG.addColorStop(1, 'rgba(110,196,242,0)');
    aCtx.fillStyle = orbG; aCtx.beginPath(); aCtx.arc(34, -38, 16, 0, Math.PI * 2); aCtx.fill();
    // Orbiting mini rune motes
    for (var sm = 0; sm < 3; sm++) {
      var sa = aTime * 2.2 + sm * 2.09;
      aCtx.fillStyle = sm % 2 ? '#e8d474' : '#6ec4f2';
      aCtx.beginPath(); aCtx.arc(Math.cos(sa) * 32, -8 + Math.sin(sa) * 10, 2.2, 0, Math.PI * 2); aCtx.fill();
    }
    aCtx.restore();

    // Flame Wall Gate when toggled
    if (document.getElementById('t-fw').checked) {
      aCtx.save();
      for (var fi = 0; fi < 7; fi++) {
        var fy = 122 + fi * 21;
        var fx = 445 + Math.sin(aTime * 6 + fi) * 3;
        var fg = aCtx.createRadialGradient(fx, fy, 2, fx, fy, 26);
        fg.addColorStop(0, 'rgba(255,235,175,0.85)'); fg.addColorStop(0.45, 'rgba(238,120,60,0.45)'); fg.addColorStop(1, 'rgba(238,132,80,0)');
        aCtx.fillStyle = fg; aCtx.beginPath(); aCtx.arc(fx, fy, 26, 0, Math.PI * 2); aCtx.fill();
      }
      aCtx.restore();
    }

    // Obsidian & Amethyst Boss Sentinel Monolith (right)
    aCtx.save(); aCtx.translate(820, 198);
    var bgG = aCtx.createRadialGradient(0, -10, 8, 0, -10, 76);
    bgG.addColorStop(0, bossFlash > 0.1 ? 'rgba(238,132,80,0.7)' : 'rgba(199,142,245,0.4)'); bgG.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = bgG; aCtx.beginPath(); aCtx.arc(0, -10, 76, 0, Math.PI * 2); aCtx.fill();
    // Base target rings
    aCtx.strokeStyle = bossFlash > 0.2 ? '#ee8450' : '#c78ef5'; aCtx.lineWidth = 2;
    aCtx.beginPath(); aCtx.ellipse(0, 34, 48, 15, 0, 0, Math.PI * 2); aCtx.stroke();
    aCtx.strokeStyle = 'rgba(199,142,245,0.4)'; aCtx.setLineDash([8, 6]);
    aCtx.beginPath(); aCtx.ellipse(0, 34, 34, 10, 0, 0, Math.PI * 2); aCtx.stroke();
    aCtx.setLineDash([]);
    // Floating sentinel crystal shards
    var shOff = Math.sin(aTime * 2.4) * 4;
    aCtx.fillStyle = bossFlash > 0.25 ? '#ffe3bd' : '#1f1833'; aCtx.strokeStyle = '#c78ef5'; aCtx.lineWidth = 1.6;
    aCtx.beginPath(); aCtx.moveTo(-42, -18 + shOff); aCtx.lineTo(-32, -38 + shOff); aCtx.lineTo(-26, -12 + shOff); aCtx.closePath(); aCtx.fill(); aCtx.stroke();
    aCtx.beginPath(); aCtx.moveTo(42, -18 - shOff); aCtx.lineTo(32, -38 - shOff); aCtx.lineTo(26, -12 - shOff); aCtx.closePath(); aCtx.fill(); aCtx.stroke();
    // Armored angular monolith torso
    var monoG = aCtx.createLinearGradient(-28, -48, 28, 30);
    monoG.addColorStop(0, bossFlash > 0.25 ? '#fff0d4' : '#31234d'); monoG.addColorStop(1, '#100c1e');
    aCtx.fillStyle = monoG; aCtx.strokeStyle = bossFlash > 0.25 ? '#ee8450' : '#c78ef5'; aCtx.lineWidth = 2;
    aCtx.beginPath(); aCtx.moveTo(-22, 30); aCtx.lineTo(-32, -8); aCtx.lineTo(-18, -36); aCtx.lineTo(0, -52); aCtx.lineTo(18, -36); aCtx.lineTo(32, -8); aCtx.lineTo(22, 30); aCtx.closePath(); aCtx.fill(); aCtx.stroke();
    // Inner glowing runic core & visor
    aCtx.strokeStyle = bossFlash > 0.2 ? '#ffe5a3' : '#e8d474'; aCtx.lineWidth = 1.4;
    aCtx.beginPath(); aCtx.moveTo(0, -34); aCtx.lineTo(10, -8); aCtx.lineTo(0, 14); aCtx.lineTo(-10, -8); aCtx.closePath(); aCtx.stroke();
    aCtx.fillStyle = '#ee8450'; aCtx.shadowColor = '#ee8450'; aCtx.shadowBlur = 10;
    aCtx.beginPath(); aCtx.arc(0, -8, 4.5, 0, Math.PI * 2); aCtx.fill();
    aCtx.beginPath(); aCtx.moveTo(-12, -24); aCtx.lineTo(-3, -22); aCtx.moveTo(12, -24); aCtx.lineTo(3, -22);
    aCtx.strokeStyle = '#ff9854'; aCtx.lineWidth = 2.4; aCtx.stroke();
    aCtx.shadowBlur = 0;
    aCtx.restore();

    // Auto cast
    castTimer += dt;
    var interval = Math.max(0.28, 1 / Math.max(0.5, curDpsResult.cps));
    if (castTimer >= interval && !arenaPaused) { castTimer = 0; spawnSalvo(curDpsResult.skillId === 'ember-fusillade' ? 3 : 2); }

    for (var i = arenaParts.length - 1; i >= 0; i--) {
      var pr = arenaParts[i]; pr.t += dt;
      var u = Math.min(1, pr.t / pr.dur);
      var px = pr.x + (pr.tx - pr.x) * u;
      var py = pr.y + (pr.ty - pr.y) * u - Math.sin(u * Math.PI) * 34;
      aCtx.save(); aCtx.fillStyle = pr.c; aCtx.shadowColor = pr.c; aCtx.shadowBlur = 14;
      aCtx.beginPath(); aCtx.arc(px, py, pr.crit ? 8 : 5.5, 0, Math.PI * 2); aCtx.fill();
      aCtx.fillStyle = '#fff'; aCtx.beginPath(); aCtx.arc(px, py, 2.5, 0, Math.PI * 2); aCtx.fill();
      aCtx.restore();
      if (u >= 1) {
        bossFlash = 1;
        var val = Math.round(curDpsResult.avgHit * (pr.crit ? 1.7 : 0.85 + Math.random() * 0.3));
        floatNums.push({ x: 810 + (Math.random() - 0.5) * 60, y: 145 + (Math.random() - 0.5) * 20, val: val.toLocaleString('pl-PL') + (pr.crit ? '!' : ''), crit: pr.crit, life: 0 });
        arenaParts.splice(i, 1);
      }
    }
    for (var f = floatNums.length - 1; f >= 0; f--) {
      var fn = floatNums[f]; fn.life += dt; fn.y -= dt * 42;
      aCtx.save(); aCtx.globalAlpha = Math.max(0, 1 - fn.life / 1.1);
      aCtx.font = (fn.crit ? '700 18px' : '600 14px') + ' ui-monospace,monospace';
      aCtx.fillStyle = fn.crit ? '#e8d474' : '#eef2f9'; aCtx.textAlign = 'center';
      aCtx.fillText(fn.val, fn.x, fn.y); aCtx.restore();
      if (fn.life >= 1.1) floatNums.splice(f, 1);
    }
  }
  drawArena(0.016);

  // Unified Animation Loop
  var lastTs = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    vfxStates.forEach(function (st) {
      if (st.paused) return;
      var sec = st.cv.closest('section');
      if (sec && !sec.classList.contains('active')) return;
      st.t += dt;
      drawSpellEffect(st.ctx, st.cv.width, st.cv.height, st.sk, st.t, st.parts, dt);
    });
    if (modalAnim && bg.classList.contains('open')) {
      modalAnim.t += dt;
      drawSpellEffect(modalAnim.ctx, modalAnim.cv.width, modalAnim.cv.height, modalAnim.sk, modalAnim.t, modalAnim.parts, dt);
    }
    if (!arenaPaused && document.getElementById('tab-calc').classList.contains('active')) {
      drawArena(dt);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // --- Checklist persisted in localStorage ---
  var savedChk = data.checkedIds.slice();
  try {
    var stored = JSON.parse(localStorage.getItem(LS_CHK) || 'null');
    if (Array.isArray(stored)) savedChk = stored;
  } catch (e) {}
  function renderChecklist() {
    var grid = document.getElementById('chk-grid'); grid.innerHTML = '';
    data.checklist.forEach(function (item) {
      var done = savedChk.indexOf(item.id) !== -1;
      var lab = document.createElement('label'); lab.className = 'chk-item' + (done ? ' done' : '');
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = done;
      cb.addEventListener('change', function () {
        if (cb.checked && savedChk.indexOf(item.id) === -1) savedChk.push(item.id);
        if (!cb.checked) savedChk = savedChk.filter(function (x) { return x !== item.id; });
        try { localStorage.setItem(LS_CHK, JSON.stringify(savedChk)); } catch (e) {}
        renderChecklist();
      });
      var sp = document.createElement('span'); enrichElement(sp, item.label);
      lab.appendChild(cb); lab.appendChild(sp); grid.appendChild(lab);
    });
    var pct = Math.round((savedChk.length / data.checklist.length) * 100);
    document.getElementById('chk-summary').textContent = savedChk.length + ' / ' + data.checklist.length + ' wykonane (' + pct + '%)';
    document.getElementById('chk-bar').style.width = pct + '%';
    var hchk = document.getElementById('home-chk'); if (hchk) hchk.textContent = savedChk.length + '/' + data.checklist.length;
  }
  document.getElementById('chk-clear').addEventListener('click', function () {
    savedChk = []; try { localStorage.setItem(LS_CHK, '[]'); } catch (e) {} renderChecklist();
  });
  renderChecklist();
})();
</script>
</body>
</html>`;
}
