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
import { ENCYCLOPEDIA_ENTRIES } from '../data/poe2Encyclopedia.ts';
import { SIM_SKILLS, type BuildRoute } from './poe2Math.ts';

export interface HtmlExportOptions {
  activeRoute?: BuildRoute;
  characterLevel?: number;
  checkedIds?: string[];
  savedBuilds?: Array<{ name: string; route: BuildRoute; level: number; estimatedDps: number; notes?: string }>;
  benchmarks?: Array<{ label: string; skillName: string; dps: number; castsPerSec: number; effectiveCrit: number }>;
}

const ROUTE_PL: Record<BuildRoute, string> = {
  lightning: 'Błyskawice / Stormweaver',
  cold: 'Lód / Comet',
  fire: 'Ogień / Firestorm',
};

const SLOT_ICON_MAP: Record<string, { icon: string; entity: string }> = {
  'Broń główna (Kostur)': { icon: 'staff', entity: 'Druidic Staff' },
  'Weapon Set II (Chiming Staff)': { icon: 'chiming-staff', entity: 'Chiming Staff' },
  Hełm: { icon: 'helm', entity: 'Ancestral Tiara' },
  Napierśnik: { icon: 'chest', entity: 'Feathered Raiment' },
  Rękawice: { icon: 'gloves', entity: 'Rękawice' },
  Buty: { icon: 'boots', entity: 'Buty' },
  Amulet: { icon: 'amulet', entity: 'Amulet' },
  Pierścienie: { icon: 'ring', entity: 'Pierścienie' },
  Pas: { icon: 'belt', entity: 'Pas' },
  'Fokus / Off-hand': { icon: 'focus', entity: 'Fokus' },
};

const CURRENCY_ICON_MAP: Record<string, string> = {
  'Orb of Transmutation': 'orb-transmutation',
  'Orb of Augmentation': 'orb-augmentation',
  'Regal Orb': 'regal-orb',
  'Exalted Orb': 'exalted-orb',
  Runy: 'rune',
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
  spark: '<circle cx="12" cy="12" r="9" fill="#231f10" stroke="#e8d474" stroke-width="1.2"/><path d="M13 3L7 13h5l-1 8 6-10h-5l1-8z" fill="#f7e78b" class="poe-glint"/>',
  'orb-of-storms': '<circle cx="12" cy="12" r="9" fill="#101a28" stroke="#6db6f5" stroke-width="1.2"/><ellipse cx="12" cy="12" rx="8" ry="3.4" fill="none" stroke="#e8d474" stroke-width="1.2" class="poe-spin"/><circle cx="12" cy="12" r="3.4" fill="#9cd3ff" class="poe-pulse"/>',
  'ember-fusillade': '<circle cx="12" cy="12" r="9" fill="#24130d" stroke="#ee8450" stroke-width="1.2"/><path d="M5 17l6-10 1 2-5 9z" fill="#ffbe6b"/><path d="M10 18l6-12 1.2 2.2-5.4 10.6z" fill="#ff7f3b"/><circle cx="16.5" cy="7.5" r="2.2" fill="#ffe19e" class="poe-pulse"/>',
  'frost-bomb': '<circle cx="12" cy="12" r="9" fill="#0f1d28" stroke="#7ad4ea" stroke-width="1.2"/><polygon points="12,4 15.5,8.5 20,12 15.5,15.5 12,20 8.5,15.5 4,12 8.5,8.5" fill="#7ad4ea" opacity="0.88" class="poe-pulse"/><polygon points="12,7.5 14.5,12 12,16.5 9.5,12" fill="#e6f9ff"/>',
  'flame-wall': '<rect x="3" y="4" width="18" height="16" rx="3" fill="#26120c" stroke="#ee8450" stroke-width="1.1"/><path d="M7 18c-.5-3 1.2-4.8 1-7 1.8 1 2.2 2.5 2.4 4 .5-2.6 1.8-5.6 1.6-8 2.2 1.8 3.2 4.3 2.8 7 1-1.3 1.6-2.8 1.5-4.3 1.7 1.7 2.2 4.8 1 8.3z" fill="#ff984a" class="poe-pulse"/><path d="M10 18c0-2 1-3.5 2-5 1 1.5 2 3 2 5z" fill="#ffe49e"/>',
  firestorm: '<circle cx="12" cy="12" r="9" fill="#26120b" stroke="#f07840" stroke-width="1.2"/><ellipse cx="12" cy="7.5" rx="5.5" ry="2.2" fill="#462015" stroke="#ee8450" stroke-width="0.9"/><path d="M8.5 10l-1.5 6M12.5 10l-1 7.5M16 10l-1.2 5.5" stroke="#ffbe66" stroke-width="1.8" stroke-linecap="round"/>',
  comet: '<circle cx="12" cy="12" r="9" fill="#0d1926" stroke="#7ad4ea" stroke-width="1.2"/><path d="M18 5L10 13" stroke="#93e2ff" stroke-width="2.8" stroke-linecap="round" opacity="0.6"/><polygon points="8.5,11 13,12.5 11.5,17.5 6.8,16.5" fill="#7ad4ea" stroke="#e4f9ff" stroke-width="0.7" class="poe-glint"/>',
  'mana-tempest': '<circle cx="12" cy="12" r="9" fill="#10182a" stroke="#72b6ff" stroke-width="1.2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#9bd0ff" stroke-width="1.2" stroke-dasharray="3 2" class="poe-spin"/><path d="M13 6l-3 6h3l-2 6" fill="none" stroke="#f2e28d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  'elemental-weakness': '<circle cx="12" cy="12" r="9" fill="#1a1426" stroke="#b98cf0" stroke-width="1.2"/><polygon points="12,5 18,16 6,16" fill="none" stroke="#d7b6ff" stroke-width="1.3" class="poe-spin"/><circle cx="12" cy="12.5" r="2.2" fill="#e87979" class="poe-pulse"/>',
  'mana-remnants': '<circle cx="12" cy="12" r="9" fill="#0f1829" stroke="#6aa6f7" stroke-width="1.2"/><path d="M12 5c3 4 4.5 6.5 4.5 9a4.5 4.5 0 01-9 0c0-2.5 1.5-5 4.5-9z" fill="#5da6ff" stroke="#cce4ff" stroke-width="0.8"/>',
  'sigil-of-power': '<circle cx="12" cy="12" r="9" fill="#1d180e" stroke="#d9b468" stroke-width="1.3"/><rect x="7.5" y="7.5" width="9" height="9" fill="none" stroke="#f2d388" stroke-width="1.1" transform="rotate(45 12 12)" class="poe-spin"/><circle cx="12" cy="12" r="2.5" fill="#fff0b8" class="poe-pulse"/>',
  'orb-transmutation': '<circle cx="12" cy="12" r="9" fill="#2c211a" stroke="#9e7f63" stroke-width="1.4"/><path d="M6 12c2.5-3 5-1.5 6 0s3.5 3 6 0" fill="none" stroke="#8ad4ff" stroke-width="1.5" class="poe-glint"/><circle cx="12" cy="12" r="3" fill="#4f9ed6" opacity="0.7"/>',
  'orb-augmentation': '<circle cx="12" cy="12" r="9" fill="#102133" stroke="#6bb8f5" stroke-width="1.4"/><path d="M12 5v14M5 12h14" stroke="#b6e2ff" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="3.4" fill="#4a9ee8" class="poe-pulse"/>',
  'regal-orb': '<circle cx="12" cy="12" r="9" fill="#2b200e" stroke="#e3b659" stroke-width="1.4"/><polygon points="12,5 14.5,10 19,12 14.5,14 12,19 9.5,14 5,12 9.5,10" fill="#f5d37f" class="poe-glint"/><circle cx="12" cy="12" r="2.1" fill="#4e340e"/>',
  'exalted-orb': '<circle cx="12" cy="12" r="9" fill="#30200b" stroke="#f0a83a" stroke-width="1.5"/><circle cx="9.2" cy="9.5" r="1.7" fill="#ffe194"/><circle cx="14.8" cy="9.5" r="1.7" fill="#ffe194"/><circle cx="12" cy="14.5" r="2" fill="#ffe194" class="poe-pulse"/><path d="M12 5.2L12 8M6.5 16.5l2.5-1.5M17.5 16.5l-2.5-1.5" stroke="#ffbd59" stroke-width="1.3" stroke-linecap="round"/>',
  rune: '<polygon points="12,3 19,8 17,20 7,20 5,8" fill="#1e2430" stroke="#7ad4ea" stroke-width="1.2"/><path d="M12 6.5v11M12 8l3.5 3-3.5 3" fill="none" stroke="#96ebff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="poe-glint"/>',
  'jewellers-orb': '<circle cx="12" cy="12" r="9" fill="#1a1f2d" stroke="#d9b468" stroke-width="1.4"/><circle cx="9" cy="10" r="2.2" fill="#0d0f14" stroke="#7ad4ea" stroke-width="1.2"/><circle cx="15" cy="10" r="2.2" fill="#0d0f14" stroke="#ee8450" stroke-width="1.2"/><circle cx="12" cy="15.5" r="2.2" fill="#0d0f14" stroke="#e8d474" stroke-width="1.2" class="poe-pulse"/>',
  staff: '<path d="M6 19L16 9" stroke="#b7a98a" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="7.5" r="3.4" fill="none" stroke="#d9b468" stroke-width="1.3"/><circle cx="17.5" cy="7.5" r="1.6" fill="#7ad4ea" class="poe-glint"/>',
  'chiming-staff': '<path d="M6 19L16 9" stroke="#d9b468" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="7.5" r="3.4" fill="none" stroke="#d9b468" stroke-width="1.3"/><circle cx="17.5" cy="7.5" r="1.6" fill="#f2d388" class="poe-glint"/>',
  helm: '<path d="M4 17l2.5-8.5 3.5 3.5 2-6 2 6 3.5-3.5L20 17z" fill="#23293a" stroke="#d9b468" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.8" fill="#7ad4ea"/>',
  chest: '<path d="M8 4h8l4 4-3 3v9H7v-9L4 8z" fill="#1e273a" stroke="#8fc4f5" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 7v12" stroke="#d9b468" stroke-width="1.2"/><circle cx="12" cy="10" r="1.5" fill="#7ad4ea"/>',
  gloves: '<path d="M7 19V9a1 1 0 012 0v3V6a1 1 0 012 0v6V5a1 1 0 012 0v7V7a1 1 0 012 0v6l2-2c.8-.7 2 .3 1.4 1.3L15 19z" fill="#232a3b" stroke="#d9b468" stroke-width="1.1" stroke-linejoin="round"/>',
  boots: '<path d="M7 4h6v9l5 3a2 2 0 01-1 3.7H6V5a1 1 0 011-1z" fill="#1f2536" stroke="#e8d474" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 9l2.5 2-1.5 1.5" fill="none" stroke="#7ad4ea" stroke-width="1.2" stroke-linecap="round"/>',
  amulet: '<path d="M7 4a5 5 0 0010 0" fill="none" stroke="#d9b468" stroke-width="1.3"/><polygon points="12,11 16,15 12,20 8,15" fill="#63b5f5" stroke="#d9b468" stroke-width="1.1"/>',
  ring: '<circle cx="12" cy="13.5" r="6" fill="none" stroke="#d9b468" stroke-width="2.1"/><polygon points="12,4 14.8,7.2 12,10.2 9.2,7.2" fill="#7ad4ea" stroke="#f2efe9" stroke-width="0.6"/>',
  belt: '<rect x="3" y="9" width="18" height="6" rx="1.5" fill="#28231c" stroke="#c9a45a" stroke-width="1.2"/><rect x="9" y="8" width="6" height="8" rx="1" fill="#181c26" stroke="#e8d474" stroke-width="1.3"/>',
  focus: '<polygon points="12,3 17,9 15,20 9,20 7,9" fill="#1b2640" stroke="#7ad4ea" stroke-width="1.2"/><polygon points="12,6 14.5,11 12,17 9.5,11" fill="#a8e8ff"/>',
  'chaos-inoculation': '<circle cx="12" cy="12" r="9" fill="#181224" stroke="#c78ef5" stroke-width="1.3"/><path d="M12 5l6 4v5c0 3.2-2.6 5.2-6 6.2-3.4-1-6-3-6-6.2V9z" fill="#2c1d40" stroke="#d9b468" stroke-width="1"/><circle cx="12" cy="12" r="2.2" fill="#e8c8ff"/>',
  'energy-shield': '<path d="M12 3l8 3.5v5.5c0 4.8-3.4 8-8 9.2C7.4 20 4 16.8 4 12V6.5z" fill="#122334" stroke="#7ad4ea" stroke-width="1.3"/>',
  'spell-damage': '<polygon points="12,3 14.6,9 21,9.6 16,13.8 17.5,20 12,16.8 6.5,20 8,13.8 3,9.6 9.4,9" fill="#2c2312" stroke="#d9b468" stroke-width="1.2"/>',
  'cast-speed': '<path d="M4 12h12m-4-5l5 5-5 5" fill="none" stroke="#e8d474" stroke-width="2" stroke-linecap="round"/><path d="M19 6v12" stroke="#7ad4ea" stroke-width="1.4" stroke-linecap="round"/>',
  spirit: '<circle cx="12" cy="12" r="8.5" fill="#242014" stroke="#e6d28f" stroke-width="1.2"/><circle cx="12" cy="12" r="3.8" fill="#f7e9b5"/>',
  exposure: '<circle cx="12" cy="12" r="8.5" fill="#122230" stroke="#7ad4ea" stroke-width="1.2"/><path d="M12 6v9m-3.5-3.5L12 15l3.5-3.5" fill="none" stroke="#d4f6ff" stroke-width="1.8" stroke-linecap="round"/>',
  mana: '<circle cx="12" cy="12" r="8.5" fill="#111e33" stroke="#6aa6f7" stroke-width="1.3"/><path d="M12 6.5c2.2 3 3.6 5.2 3.6 7a3.6 3.6 0 01-7.2 0c0-1.8 1.4-4 3.6-7z" fill="#6ab5ff"/>',
  'passive-cold': '<polygon points="12,3 20,12 12,21 4,12" fill="#171d29" stroke="#7ad4ea" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#7ad4ea"/>',
  'passive-fire': '<polygon points="12,3 20,12 12,21 4,12" fill="#171d29" stroke="#ee8450" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#ee8450"/>',
  'passive-lightning': '<polygon points="12,3 20,12 12,21 4,12" fill="#171d29" stroke="#e8d474" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="#e8d474"/>',
};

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
  const generatedAt = new Date().toLocaleDateString('pl-PL');

  const routeCardsHtml = BUILD_ROUTES.map((b) => {
    const icon = b.id === 'cold' ? 'comet' : b.id === 'fire' ? 'firestorm' : 'spark';
    return `
      <div class="card${b.id === activeRoute ? ' card-active' : ''}">
        <div class="row-ico">
          <div class="ico-box">${renderIconSvg(icon, 28)}</div>
          <div>
            <div class="meta"><span style="color:${escapeHtml(b.accentColor)};font-weight:600">Tier ${escapeHtml(b.tier)}</span> · ${escapeHtml(b.subtitle)}</div>
            <h3>${escapeHtml(b.title)}</h3>
          </div>
        </div>
        <p>${escapeHtml(b.summary)}</p>
        <p class="mono muted small">${escapeHtml(b.progression)}</p>
        <p class="small muted">${escapeHtml(b.advice)}</p>
      </div>`;
  }).join('\n');

  const skillsHtml = COMPENDIUM_SKILLS.map((sk) => {
    const elPl = sk.element === 'cold' ? 'Lód' : sk.element === 'fire' ? 'Ogień' : 'Błyskawice';
    return `
      <details class="card skill-item"${sk.id === 'frost-bomb' ? ' open' : ''}>
        <summary>
          <div class="row-ico">
            <div class="ico-box">${renderIconSvg(sk.id, 30)}</div>
            <div>
              <span class="meta">${escapeHtml(elPl)} · ${escapeHtml(sk.role)}</span>
              <strong>${escapeHtml(sk.name)} — ${escapeHtml(sk.plName)}</strong>
            </div>
          </div>
        </summary>
        <div class="details-body">
          <p>${escapeHtml(sk.description)}</p>
          <p><span class="gold">Wczesne wsparcia:</span> ${escapeHtml(sk.supportsEarly)}</p>
          <p><span class="gold">Wsparcia rozwinięte / endgame:</span> ${escapeHtml(sk.supportsLate)}</p>
          <p class="muted"><span class="gold">Przedmioty i pasywy:</span> ${escapeHtml(sk.gearAndPassives)}</p>
          <p style="margin-top:10px">
            <button type="button" class="btn-gold" data-open-entity="${escapeHtml(sk.name)}">Podsumowanie i statystyki (PoE2DB)</button>
          </p>
        </div>
      </details>`;
  }).join('\n');

  const passiveEdgesSvg = PASSIVE_TREE_NODES.map((node) => {
    if (!node.prereq) return '';
    const parent = PASSIVE_TREE_NODES.find((p) => p.id === node.prereq);
    if (!parent) return '';
    const px = 8 + parent.x * 1.64;
    const py = 6 + parent.y * 0.84;
    const nx = 8 + node.x * 1.64;
    const ny = 6 + node.y * 0.84;
    const dash = node.id === 'chaos-inoculation' ? ' stroke-dasharray="1.8 1.2"' : '';
    return `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#d9b468" stroke-width="0.6"${dash} />`;
  }).join('\n');

  const passiveNodesSvg = PASSIVE_TREE_NODES.map((node) => {
    const nx = 8 + node.x * 1.64;
    const ny = 6 + node.y * 0.84;
    const col = node.element === 'cold' ? '#7ad4ea' : node.element === 'fire' ? '#ee8450' : '#e8d474';
    const above =
      node.id === 'practiced-signs' ||
      node.id === 'potent-incantation' ||
      node.id === 'open-mind' ||
      node.id === 'stormcharged' ||
      node.id === 'branching-bolts' ||
      node.id === 'raw-power';
    const labelY = above ? ny - 6.0 : ny + 7.0;
    const ptsY = above ? ny + 6.0 : ny - 5.0;
    return `
      <g>
        <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3.1" fill="#141821" stroke="${col}" stroke-width="0.65" />
        <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="1.2" fill="${col}" />
        <text x="${nx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="#f2efe9" font-size="2.6" font-weight="600">${escapeHtml(node.name)}</text>
        <text x="${nx.toFixed(1)}" y="${ptsY.toFixed(1)}" text-anchor="middle" fill="#8f98ad" font-size="2.0">${node.points} pkt</text>
      </g>`;
  }).join('\n');

  const passiveRowsHtml = PASSIVE_TREE_NODES.map((n) => {
    const icon = n.id === 'chaos-inoculation' ? 'chaos-inoculation' : n.element === 'cold' ? 'passive-cold' : n.element === 'fire' ? 'passive-fire' : 'passive-lightning';
    return `<tr><td><span class="inline-ico">${renderIconSvg(icon, 16)}<strong>${escapeHtml(n.name)}</strong></span></td><td>${escapeHtml(n.stage)}</td><td class="mono gold">${n.points}</td><td>${escapeHtml(n.effect)} (${escapeHtml(n.statBoost)})</td></tr>`;
  }).join('\n');

  const gearSlotsHtml = GEAR_SLOTS.map((g) => {
    const meta = SLOT_ICON_MAP[g.slot] ?? { icon: 'staff', entity: 'Kostur (Staff)' };
    return `
      <button type="button" class="card card-btn" data-open-entity="${escapeHtml(meta.entity)}">
        <div class="row-ico">
          <div class="ico-box">${renderIconSvg(meta.icon, 28)}</div>
          <div style="min-width:0">
            <div class="gold" style="font-weight:600;font-size:14px">${escapeHtml(g.slot)}</div>
            <div class="mono small" style="margin-top:2px">${escapeHtml(g.priority)}</div>
            <div class="small muted" style="margin-top:2px">${escapeHtml(g.note)}</div>
          </div>
        </div>
      </button>`;
  }).join('\n');

  const milestonesHtml = GEAR_MILESTONES.map(
    (m) => `<tr><td data-label="Etap" class="mono gold">${escapeHtml(m.stage)}</td><td data-label="Przykładowe bazy"><span class="inline-ico">${renderIconSvg('staff', 15)}<span>${escapeHtml(m.items)}</span></span></td><td data-label="Runy" class="muted"><span class="inline-ico">${renderIconSvg('rune', 15)}<span>${escapeHtml(m.runes)}</span></span></td><td data-label="Cel">${escapeHtml(m.goal)}</td></tr>`
  ).join('\n');

  const currenciesHtml = CURRENCIES.map((c) => {
    const icon = CURRENCY_ICON_MAP[c.name] ?? 'regal-orb';
    return `
      <button type="button" class="card card-btn" data-open-entity="${escapeHtml(c.name)}">
        <div class="row-ico">
          <div class="ico-box">${renderIconSvg(icon, 32)}</div>
          <div>
            <div class="meta">${escapeHtml(c.use)}</div>
            <h4>${escapeHtml(c.name)}</h4>
            <p class="small muted" style="margin:0">${escapeHtml(c.tip)}</p>
          </div>
        </div>
      </button>`;
  }).join('\n');

  const bossHtml = BOSS_ROTATION.map((r) => {
    const meta = BOSS_MAP[r.step] ?? { icon: 'spark', entity: 'Frost Bomb' };
    return `
      <button type="button" class="card card-btn" data-open-entity="${escapeHtml(meta.entity)}">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <div class="ico-box">${renderIconSvg(meta.icon, 24)}</div>
          <span class="meta gold mono">Krok ${r.step}</span>
        </div>
        <h4>${escapeHtml(r.title)}</h4>
        <p class="small muted" style="margin:0">${escapeHtml(r.detail)}</p>
      </button>`;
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

  // Trim encyclopedia to pure offline JSON (no local image paths required)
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
  }));

  const embeddedData = safeJsonForScript({
    activeRoute,
    characterLevel,
    checkedIds,
    levelingStages: LEVELING_STAGES,
    skills: SIM_SKILLS,
    checklist: CHECKLIST_ITEMS,
    encyclopedia: offlineEncyclopedia,
    icons: ICON_SVG_INNER,
  });

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230d0f14'/%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%23d9b468' stroke-width='1.5'/%3E%3Cpath d='M17 6l-6 11h5l-1 9 6-11h-5z' fill='%23f5d37f'/%3E%3C/svg%3E" />
  <title>PoE2 Czarodziejka Kompendium (Offline HTML)</title>
  <meta name="description" content="Samodzielny, działający offline poradnik Path of Exile 2 (Sorceress / Stormweaver) z grafikami, podsumowaniami PoE2DB, kalkulatorem DPS, drzewkiem pasywnym i levelingiem 5-90." />
  <style>
    :root { --bg:#0d0f14; --s1:#141821; --s2:#1b2130; --bd:#2a3142; --tx:#f2efe9; --mu:#a6aec0; --gd:#d9b468; --ok:#7ec296; --bl:#8fc4f5; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--tx); line-height:1.55; }
    header { position:sticky; top:0; z-index:20; background:rgba(13,15,20,.96); border-bottom:1px solid var(--bd); padding:14px 20px; }
    .head-in { max-width:1180px; margin:0 auto; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
    .brand { font-family:Georgia,serif; font-size:20px; letter-spacing:.03em; font-weight:700; display:flex; align-items:center; gap:8px; }
    .brand span { color:var(--gd); }
    nav { display:flex; flex-wrap:wrap; gap:6px; }
    nav button { background:var(--s1); color:var(--mu); border:1px solid var(--bd); border-radius:8px; padding:7px 12px; font-size:13px; cursor:pointer; }
    nav button.active, nav button:hover { color:#0d0f14; background:var(--gd); border-color:var(--gd); font-weight:600; }
    main { max-width:1180px; margin:0 auto; padding:24px 20px 60px; }
    section { display:none; animation:fade .16s ease; }
    section.active { display:block; }
    @keyframes fade { from { opacity:.2; transform:translateY(3px); } to { opacity:1; transform:none; } }
    @keyframes poePulse { 0%,100% { transform:scale(1); opacity:.92; } 50% { transform:scale(1.07); opacity:1; } }
    @keyframes poeSpin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
    @keyframes poeGlint { 0%,100% { filter:brightness(1); } 50% { filter:brightness(1.28); } }
    .poe-ico { display:inline-block; vertical-align:middle; flex-shrink:0; }
    .poe-pulse { transform-origin:center; animation:poePulse 2.6s ease-in-out infinite; }
    .poe-spin { transform-origin:center; animation:poeSpin 14s linear infinite; }
    .poe-glint { animation:poeGlint 2.8s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .poe-pulse,.poe-spin,.poe-glint { animation:none !important; } }
    h1,h2,h3,h4 { font-family:Georgia,serif; margin:0 0 8px; }
    h1 { font-size:32px; }
    h2 { font-size:24px; color:var(--tx); margin-bottom:14px; }
    h3 { margin-top:18px; }
    p { margin:0 0 10px; }
    a { color:var(--bl); text-decoration:none; }
    a:hover { text-decoration:underline; }
    .muted { color:var(--mu); }
    .gold { color:var(--gd); }
    .small { font-size:13px; }
    .mono { font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-variant-numeric:tabular-nums; }
    .meta { font-size:12px; color:var(--mu); margin-bottom:4px; }
    .hero { background:linear-gradient(135deg,#181e2c 0%,#0f131b 100%); border:1px solid var(--bd); border-radius:16px; padding:28px; margin-bottom:20px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:14px; }
    .card { background:var(--s1); border:1px solid var(--bd); border-radius:12px; padding:16px; }
    .card-active { border-color:var(--gd); }
    .card-btn { width:100%; text-align:left; color:inherit; font:inherit; cursor:pointer; transition:border-color .15s, background .15s; }
    .card-btn:hover { border-color:var(--gd); background:#181e2b; }
    .row-ico { display:flex; align-items:flex-start; gap:12px; }
    .inline-ico { display:inline-flex; align-items:center; gap:6px; }
    .ico-box { background:#1a202e; border:1px solid #2e3850; border-radius:10px; padding:7px; flex-shrink:0; display:flex; align-items:center; justify-content:center; }
    .btn-gold { background:var(--gd); color:#0d0f14; border:none; border-radius:8px; padding:8px 14px; font-size:12px; font-weight:600; cursor:pointer; }
    .btn-gold:hover { background:#e6c57f; }
    .btn-ghost { background:transparent; color:var(--mu); border:1px solid #3d465c; border-radius:8px; padding:8px 14px; font-size:12px; cursor:pointer; }
    .btn-ghost:hover { border-color:var(--gd); color:var(--tx); }
    details.skill-item { cursor:pointer; }
    details.skill-item summary { list-style:none; }
    details.skill-item summary::-webkit-details-marker { display:none; }
    .details-body { margin-top:12px; padding-top:12px; border-top:1px solid #222838; font-size:13px; }
    table { width:100%; border-collapse:collapse; font-size:13px; background:var(--s1); border:1px solid var(--bd); border-radius:12px; overflow:hidden; }
    th,td { padding:10px 12px; border-bottom:1px solid #222838; text-align:left; vertical-align:top; }
    th { background:var(--s2); color:var(--gd); font-weight:600; }
    .table-wrap { overflow-x:auto; margin-bottom:16px; }
    @media (max-width:680px) {
      .resp-table thead { display:none; }
      .resp-table, .resp-table tbody, .resp-table tr, .resp-table td { display:block; width:100%; }
      .resp-table tr { border-bottom:1px solid var(--bd); padding:10px 12px; }
      .resp-table td { border:none; padding:4px 0; }
      .resp-table td::before { content:attr(data-label); display:block; font-size:11px; color:var(--mu); margin-bottom:2px; }
    }
    .controls { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:14px; margin-bottom:16px; }
    label.ctrl { display:block; font-size:12px; color:var(--mu); }
    label.ctrl input[type="range"], label.ctrl select { width:100%; margin-top:6px; accent-color:var(--gd); }
    select, input[type="number"] { background:#0f131b; color:var(--tx); border:1px solid var(--bd); border-radius:8px; padding:8px 10px; font-size:14px; }
    .kpi-row { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:12px; margin:16px 0; }
    .kpi { background:var(--s2); border:1px solid var(--bd); border-radius:10px; padding:12px; }
    .kpi .val { font-size:24px; font-weight:700; color:var(--gd); font-family:ui-monospace,monospace; margin-top:2px; }
    .chk-item { display:flex; align-items:flex-start; gap:10px; background:var(--s2); border:1px solid #262d3d; border-radius:10px; padding:10px 12px; font-size:13px; cursor:pointer; }
    .chk-item input { margin-top:3px; accent-color:var(--gd); }
    .chk-item.done { color:var(--ok); text-decoration:line-through; }
    .bar { height:8px; background:#222836; border-radius:999px; overflow:hidden; margin:10px 0 16px; }
    .bar-fill { height:100%; background:var(--gd); transition:width .15s; }
    .svg-box { background:var(--s1); border:1px solid var(--bd); border-radius:12px; padding:14px; overflow-x:auto; margin-bottom:16px; }
    .toggles { display:flex; flex-wrap:wrap; gap:10px; margin:12px 0; }
    .tog { background:var(--s2); border:1px solid var(--bd); border-radius:8px; padding:7px 11px; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:7px; }
    .tog input { accent-color:var(--gd); }
    ul.clean { margin:0; padding-left:18px; }
    ul.clean li { margin-bottom:8px; font-size:13px; }
    .modal-bg { position:fixed; inset:0; background:rgba(0,0,0,.78); display:none; align-items:center; justify-content:center; padding:16px; z-index:60; }
    .modal-bg.open { display:flex; }
    .modal { background:var(--s1); border:1px solid #3d465c; border-radius:16px; max-width:620px; width:100%; max-height:88vh; overflow-y:auto; padding:22px; }
    .stat-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:8px; margin:12px 0; }
    .stat-box { background:var(--s2); border:1px solid #262d3d; border-radius:8px; padding:8px 10px; }
    .tip-box { background:#1a202c; border:1px solid #2e384e; border-radius:10px; padding:10px 12px; font-size:12px; margin-top:12px; }
    footer { max-width:1180px; margin:0 auto; padding:18px 20px 36px; border-top:1px solid var(--bd); font-size:12px; color:#7c8599; display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; }
    @media print { header, nav, .no-print { display:none !important; } section { display:block !important; page-break-inside:avoid; margin-bottom:24px; } }
  </style>
</head>
<body>
  <header>
    <div class="head-in">
      <div class="brand">${renderIconSvg('spark', 22)}<span>PoE2 <span>Kompendium</span> · Offline</span></div>
      <nav aria-label="Sekcje kompendium">
        <button type="button" data-tab="start" class="active">Start &amp; Buildy</button>
        <button type="button" data-tab="leveling">Leveling 5–90</button>
        <button type="button" data-tab="skills">Umiejętności</button>
        <button type="button" data-tab="tree">Drzewko pasywne</button>
        <button type="button" data-tab="gear">Ekwipunek</button>
        <button type="button" data-tab="calc">Kalkulator DPS</button>
        <button type="button" data-tab="progress">Postęp &amp; Źródła</button>
      </nav>
    </div>
  </header>

  <main>
    <section id="tab-start" class="active">
      <div class="hero">
        <div class="meta gold">Path of Exile 2 · Sorceress → Stormweaver · Dane 1.0 / 1.0.1 · Wygenerowano: ${escapeHtml(generatedAt)}</div>
        <h1>Kompendium Czarodziejki — wersja samodzielna (.html)</h1>
        <p class="muted">Działa w całości offline bez serwera. Każda umiejętność, waluta craftingu, runa i slot ekwipunku ma własną animowaną ikonę oraz klikalne okno z podsumowaniem statystyk (PoE2DB).</p>
        <p class="small">Aktywny kierunek: <strong class="gold">${escapeHtml(ROUTE_PL[activeRoute])}</strong> · Poziom startowy: <strong class="mono gold">${characterLevel}</strong> · Checklista: <strong class="mono">${checkedIds.length}/${CHECKLIST_ITEMS.length}</strong></p>
      </div>
      <h2>Katalog buildów i Tier lista</h2>
      <div class="grid">${routeCardsHtml}</div>
    </section>

    <section id="tab-leveling">
      <h2>Leveling 5–90 i rotacja na bossów</h2>
      <div class="card" style="margin-bottom:16px">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-bottom:14px">
          <label class="ctrl" style="min-width:180px">Wybierz poziom postaci:
            <select id="lvl-select"></select>
          </label>
          <div class="meta" id="lvl-meta"></div>
        </div>
        <div id="lvl-card" class="grid-2"></div>
      </div>
      <h3>Rotacja na bossów (kliknij krok po statystyki)</h3>
      <div class="grid">${bossHtml}</div>
    </section>

    <section id="tab-skills">
      <h2>Umiejętności Czarodziejki (10 klejnotów)</h2>
      <div class="grid-2">${skillsHtml}</div>
    </section>

    <section id="tab-tree">
      <h2>Drzewko pasywne — kolejność węzłów (Stormweaver)</h2>
      <div class="svg-box">
        <svg viewBox="0 0 180 96" style="width:100%;min-width:640px;height:330px" role="img" aria-label="Mapa węzłów pasywnych Stormweaver">
          <ellipse cx="90" cy="48" rx="76" ry="37" fill="none" stroke="#222938" stroke-width="0.35" />
          <ellipse cx="90" cy="48" rx="40" ry="20" fill="none" stroke="#222938" stroke-width="0.35" />
          ${passiveEdgesSvg}
          ${passiveNodesSvg}
        </svg>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Węzeł</th><th>Etap</th><th>Próg pkt</th><th>Działanie</th></tr></thead>
          <tbody>${passiveRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section id="tab-gear">
      <h2>Priorytety ekwipunku i crafting</h2>
      <p class="small muted" style="margin-bottom:12px">Kliknij dowolny slot, kulę craftingu lub runę, aby otworzyć podsumowanie działania i wskazówki.</p>
      <div class="grid-2" style="margin-bottom:18px">${gearSlotsHtml}</div>
      <h3>Kamienie milowe ekwipunku</h3>
      <div class="table-wrap">
        <table class="resp-table">
          <thead><tr><th>Etap</th><th>Przykładowe bazy</th><th>Runy</th><th>Cel</th></tr></thead>
          <tbody>${milestonesHtml}</tbody>
        </table>
      </div>
      <h3>Waluty craftingu, orby i runy</h3>
      <div class="grid">${currenciesHtml}</div>
    </section>

    <section id="tab-calc">
      <h2>Interaktywny kalkulator DPS (offline)</h2>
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
        </div>
        <div class="toggles">
          <label class="tog"><input id="t-fw" type="checkbox" checked /> ${renderIconSvg('flame-wall', 16)} Flame Wall</label>
          <label class="tog"><input id="t-orb" type="checkbox" checked /> ${renderIconSvg('orb-of-storms', 16)} Orb of Storms</label>
          <label class="tog"><input id="t-exp" type="checkbox" checked /> ${renderIconSvg('frost-bomb', 16)} Frost Bomb Exposure (-20% Res)</label>
          <label class="tog"><input id="t-ew" type="checkbox" /> ${renderIconSvg('elemental-weakness', 16)} Elemental Weakness (-24% Res)</label>
          <label class="tog"><input id="t-inf" type="checkbox" /> ${renderIconSvg('passive-fire', 16)} Empowering Infusions (+35%)</label>
          <label class="tog"><input id="t-sig" type="checkbox" /> ${renderIconSvg('sigil-of-power', 16)} Sigil of Power (+40%)</label>
          <label class="tog"><input id="t-sb" type="checkbox" /> ${renderIconSvg('passive-lightning', 16)} Stormbreaker (+24% More)</label>
        </div>
        <div class="kpi-row">
          <div class="kpi"><div class="meta">Łączny DPS</div><div class="val" id="k-dps">0</div></div>
          <div class="kpi"><div class="meta">Średnie trafienie (z Crit)</div><div class="val" id="k-hit">0</div></div>
          <div class="kpi"><div class="meta">Rzuty / sek</div><div class="val" id="k-cps">0</div></div>
          <div class="kpi"><div class="meta">Odporność wroga po debuffach</div><div class="val" id="k-res">0%</div></div>
        </div>
      </div>
    </section>

    <section id="tab-progress">
      <h2>Checklista postępu kampanii</h2>
      <div class="card" style="margin-bottom:16px">
        <div class="meta mono" id="chk-summary"></div>
        <div class="bar"><div class="bar-fill" id="chk-bar" style="width:0%"></div></div>
        <div class="grid-2" id="chk-grid"></div>
      </div>
      <div class="grid-2" style="margin-bottom:16px">
        <div class="card"><h3>Zapisane buildy (migawka)</h3><ul class="clean">${savedBuildsHtml}</ul></div>
        <div class="card"><h3>Wyniki testów DPS (migawka)</h3><ul class="clean">${benchHtml}</ul></div>
      </div>
      <div class="card">
        <h3>Źródła i wiarygodność</h3>
        <ul class="clean">${sourcesHtml}</ul>
      </div>
    </section>
  </main>

  <div class="modal-bg" id="entity-modal-bg" role="dialog" aria-modal="true" aria-labelledby="em-title">
    <div class="modal" id="entity-modal-box">
      <div class="row-ico" style="align-items:center;margin-bottom:12px">
        <div class="ico-box" id="em-icon"></div>
        <div style="min-width:0;flex:1">
          <div class="meta gold" id="em-cat"></div>
          <h2 id="em-title" style="margin:0;font-size:21px"></h2>
        </div>
        <button type="button" class="btn-ghost" id="em-close" aria-label="Zamknij">Zamknij</button>
      </div>
      <p id="em-summary" class="small"></p>
      <div id="em-stats" class="stat-grid"></div>
      <ul id="em-inter" class="clean small muted"></ul>
      <div id="em-tip" class="tip-box"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid #222838;font-size:12px">
        <button type="button" class="btn-ghost" id="em-close-2">Zamknij opis</button>
        <a id="em-src" href="#" target="_blank" rel="noopener noreferrer" class="muted" style="display:none">Źródło danych: PoE2DB ↗</a>
      </div>
    </div>
  </div>

  <footer>
    <span>PoE2 Kompendium Czarodziejki · Eksport samodzielny HTML</span>
    <span>Nieoficjalny poradnik fanowski Path of Exile 2</span>
  </footer>

  <script id="poe2-data" type="application/json">${embeddedData}</script>
  <script>
    (function () {
      var data = JSON.parse(document.getElementById('poe2-data').textContent || '{}');
      var LS_CHK = 'poe2_offline_checklist_v1';

      // Tabs
      var tabBtns = document.querySelectorAll('nav button[data-tab]');
      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-tab');
          tabBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
          document.querySelectorAll('main section').forEach(function (s) {
            s.classList.toggle('active', s.id === 'tab-' + id);
          });
        });
      });

      // Entity summary modal (offline PoE2DB encyclopedia)
      var bg = document.getElementById('entity-modal-bg');
      var box = document.getElementById('entity-modal-box');
      function findEntry(query) {
        var q = String(query || '').trim().toLowerCase();
        return (data.encyclopedia || []).find(function (e) {
          if (e.name.toLowerCase() === q || e.id.toLowerCase() === q) return true;
          return (e.aliases || []).some(function (a) { return a.toLowerCase() === q; });
        });
      }
      function openModal(query) {
        var e = findEntry(query);
        if (!e) return;
        document.getElementById('em-cat').textContent = e.categoryLabel || '';
        document.getElementById('em-title').textContent = e.name + ' — ' + e.plName;
        document.getElementById('em-summary').textContent = e.summary || '';
        var svgInner = (data.icons && data.icons[e.iconKind]) || (data.icons && data.icons['passive-lightning']) || '';
        document.getElementById('em-icon').innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">' + svgInner + '</svg>';
        var stWrap = document.getElementById('em-stats');
        stWrap.innerHTML = '';
        (e.stats || []).forEach(function (st) {
          var d = document.createElement('div');
          d.className = 'stat-box';
          var l = document.createElement('div');
          l.className = 'meta';
          l.style.margin = '0';
          l.textContent = st.label;
          var v = document.createElement('div');
          v.className = 'mono small';
          v.style.fontWeight = '600';
          v.textContent = st.value;
          d.appendChild(l); d.appendChild(v); stWrap.appendChild(d);
        });
        var ul = document.getElementById('em-inter');
        ul.innerHTML = '';
        (e.interactions || []).forEach(function (line) {
          var li = document.createElement('li');
          li.textContent = line;
          ul.appendChild(li);
        });
        var tip = document.getElementById('em-tip');
        tip.innerHTML = '';
        var ts = document.createElement('strong');
        ts.className = 'gold';
        ts.textContent = 'Wskazówka praktyczna: ';
        tip.appendChild(ts);
        tip.appendChild(document.createTextNode(e.tip || ''));
        var src = document.getElementById('em-src');
        if (e.sourceUrl) { src.href = e.sourceUrl; src.style.display = 'inline'; } else { src.style.display = 'none'; }
        bg.classList.add('open');
      }
      function closeModal() { bg.classList.remove('open'); }
      document.getElementById('em-close').addEventListener('click', closeModal);
      document.getElementById('em-close-2').addEventListener('click', closeModal);
      bg.addEventListener('click', closeModal);
      box.addEventListener('click', function (ev) { ev.stopPropagation(); });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeModal(); });
      document.querySelectorAll('[data-open-entity]').forEach(function (el) {
        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          openModal(el.getAttribute('data-open-entity'));
        });
      });

      // Leveling 5-90
      var lvlSel = document.getElementById('lvl-select');
      for (var l = 5; l <= 90; l++) {
        var opt = document.createElement('option');
        opt.value = String(l);
        opt.textContent = 'Poziom ' + l;
        if (l === data.characterLevel) opt.selected = true;
        lvlSel.appendChild(opt);
      }
      function renderLevel(lvl) {
        var stage = data.levelingStages.find(function (s) { return lvl >= s.minLvl && lvl <= s.maxLvl; }) || data.levelingStages[data.levelingStages.length - 1];
        document.getElementById('lvl-meta').textContent = stage.act + ' · zakres ' + stage.minLvl + '–' + stage.maxLvl;
        var card = document.getElementById('lvl-card');
        card.innerHTML = '';
        [
          ['Główne umiejętności', stage.skills],
          ['Klejnoty wsparcia', stage.supports],
          ['Priorytet ekwipunku', stage.gear],
          ['Zadanie na etapie', stage.task],
          ['Drzewko pasywne', stage.tree],
        ].forEach(function (pair) {
          var div = document.createElement('div');
          var t = document.createElement('div');
          t.className = 'meta gold';
          t.textContent = pair[0];
          var p = document.createElement('p');
          p.className = 'small';
          p.textContent = pair[1];
          div.appendChild(t);
          div.appendChild(p);
          card.appendChild(div);
        });
      }
      lvlSel.addEventListener('change', function () { renderLevel(Number(lvlSel.value)); });
      renderLevel(Number(lvlSel.value));

      // Offline DPS Calculator
      var skSel = document.getElementById('calc-skill');
      data.skills.forEach(function (sk) {
        var o = document.createElement('option');
        o.value = sk.id;
        o.textContent = sk.name + ' (' + sk.plName + ')';
        skSel.appendChild(o);
      });
      function baseGemForLvl(cl) {
        if (cl < 10) return 2;
        if (cl < 14) return 4;
        if (cl < 22) return 5;
        if (cl < 32) return 8;
        if (cl < 45) return 11;
        if (cl < 60) return 14;
        if (cl < 75) return 17;
        return 20;
      }
      function updateCalc() {
        var sk = data.skills.find(function (s) { return s.id === skSel.value; }) || data.skills[0];
        var cl = Number(document.getElementById('c-clvl').value);
        var sl = Number(document.getElementById('c-slvl').value);
        var inc = Number(document.getElementById('c-inc').value);
        var cs = Number(document.getElementById('c-cs').value);
        var pen = Number(document.getElementById('c-pen').value);
        document.getElementById('v-clvl').textContent = String(cl);
        document.getElementById('v-slvl').textContent = String(sl);
        document.getElementById('v-inc').textContent = inc + '%';
        document.getElementById('v-cs').textContent = cs + '%';
        document.getElementById('v-pen').textContent = pen + '%';
        var fw = document.getElementById('t-fw').checked;
        var orb = document.getElementById('t-orb').checked;
        var exp = document.getElementById('t-exp').checked;
        var ew = document.getElementById('t-ew').checked;
        var inf = document.getElementById('t-inf').checked;
        var sig = document.getElementById('t-sig').checked;
        var sb = document.getElementById('t-sb').checked;

        var effLvl = Math.min(35, baseGemForLvl(cl) + sl);
        var baseAvg = ((sk.baseMin + sk.baseMax) / 2) * Math.pow(sk.levelScalingFactor, effLvl - 1);
        var fwAdd = fw && (sk.id === 'spark' || sk.id === 'ember-fusillade') ? 14 * Math.pow(1.09, effLvl - 1) : 0;
        var incMult = 1 + (inc + (inf ? 35 : 0) + (sig ? 40 : 0)) / 100;
        var synMult = (sb ? 1.24 : 1) * (inf && sk.id === 'ember-fusillade' ? 1.18 : 1);
        var enemyRes = Math.max(-50, Math.min(90, 20 - (exp ? 20 : 0) - (ew ? 24 : 0) - pen));
        var resMult = 1 - enemyRes / 100;
        var critMult = 1 + (sk.baseCritPct / 100) * 1.0;
        var avgHit = (baseAvg + fwAdd) * incMult * synMult * resMult * critMult;
        var cps = (1 / sk.baseCastTime) * (1 + cs / 100);
        var direct = avgHit * cps * sk.hitsPerCast;
        var orbBonus = orb && sk.id !== 'orb-of-storms' ? 52 * Math.pow(1.11, effLvl - 1) * incMult * resMult * cps * 1.1 : 0;
        document.getElementById('k-dps').textContent = Math.round(direct + orbBonus).toLocaleString('pl-PL');
        document.getElementById('k-hit').textContent = Math.round(avgHit).toLocaleString('pl-PL');
        document.getElementById('k-cps').textContent = cps.toFixed(2);
        document.getElementById('k-res').textContent = enemyRes + '%';
      }
      ['calc-skill','c-clvl','c-slvl','c-inc','c-cs','c-pen','t-fw','t-orb','t-exp','t-ew','t-inf','t-sig','t-sb'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', updateCalc);
        document.getElementById(id).addEventListener('change', updateCalc);
      });
      updateCalc();

      // Persistent checklist
      var checked = Array.isArray(data.checkedIds) ? data.checkedIds.slice() : [];
      try {
        var saved = JSON.parse(localStorage.getItem(LS_CHK) || 'null');
        if (Array.isArray(saved) && saved.length > 0) checked = saved;
      } catch (e) {}
      var chkGrid = document.getElementById('chk-grid');
      function renderChecklist() {
        chkGrid.innerHTML = '';
        var pct = Math.round((checked.length / data.checklist.length) * 100);
        document.getElementById('chk-summary').textContent = checked.length + ' / ' + data.checklist.length + ' wykonane (' + pct + '%)';
        document.getElementById('chk-bar').style.width = pct + '%';
        data.checklist.forEach(function (item) {
          var isDone = checked.indexOf(item.id) >= 0;
          var lbl = document.createElement('label');
          lbl.className = 'chk-item' + (isDone ? ' done' : '');
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = isDone;
          cb.addEventListener('change', function () {
            if (cb.checked && checked.indexOf(item.id) < 0) checked.push(item.id);
            if (!cb.checked) checked = checked.filter(function (x) { return x !== item.id; });
            try { localStorage.setItem(LS_CHK, JSON.stringify(checked)); } catch (e) {}
            renderChecklist();
          });
          var span = document.createElement('span');
          span.textContent = item.label;
          lbl.appendChild(cb);
          lbl.appendChild(span);
          chkGrid.appendChild(lbl);
        });
      }
      renderChecklist();
    })();
  </script>
</body>
</html>`;
}
