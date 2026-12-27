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

  const routeCardsHtml = BUILD_ROUTES.map(
    (b) => `
      <div class="card${b.id === activeRoute ? ' card-active' : ''}">
        <div class="meta"><span style="color:${escapeHtml(b.accentColor)};font-weight:600">Tier ${escapeHtml(b.tier)}</span> · ${escapeHtml(b.subtitle)}</div>
        <h3>${escapeHtml(b.title)}</h3>
        <p>${escapeHtml(b.summary)}</p>
        <p class="mono muted">${escapeHtml(b.progression)}</p>
        <p class="small">${escapeHtml(b.advice)}</p>
      </div>`
  ).join('\n');

  const skillsHtml = COMPENDIUM_SKILLS.map((sk) => {
    const elPl = sk.element === 'cold' ? 'Lód' : sk.element === 'fire' ? 'Ogień' : 'Błyskawice';
    return `
      <details class="card skill-item">
        <summary>
          <span class="meta">${escapeHtml(elPl)} · ${escapeHtml(sk.role)}</span>
          <strong>${escapeHtml(sk.name)} — ${escapeHtml(sk.plName)}</strong>
        </summary>
        <div class="details-body">
          <p>${escapeHtml(sk.description)}</p>
          <p><span class="gold">Wczesne wsparcia:</span> ${escapeHtml(sk.supportsEarly)}</p>
          <p><span class="gold">Wsparcia rozwinięte / endgame:</span> ${escapeHtml(sk.supportsLate)}</p>
          <p class="muted"><span class="gold">Przedmioty i pasywy:</span> ${escapeHtml(sk.gearAndPassives)}</p>
          <p><a href="${escapeHtml(sk.poe2dbUrl)}" target="_blank" rel="noopener noreferrer">Zobacz w PoE2DB ↗</a></p>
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

  const passiveRowsHtml = PASSIVE_TREE_NODES.map(
    (n) => `<tr><td><strong>${escapeHtml(n.name)}</strong></td><td>${escapeHtml(n.stage)}</td><td class="mono gold">${n.points}</td><td>${escapeHtml(n.effect)} (${escapeHtml(n.statBoost)})</td></tr>`
  ).join('\n');

  const gearSlotsHtml = GEAR_SLOTS.map(
    (g) => `<tr><td><strong class="gold">${escapeHtml(g.slot)}</strong></td><td class="mono small">${escapeHtml(g.priority)}</td><td class="small muted">${escapeHtml(g.note)}</td></tr>`
  ).join('\n');

  const milestonesHtml = GEAR_MILESTONES.map(
    (m) => `<tr><td class="mono gold">${escapeHtml(m.stage)}</td><td>${escapeHtml(m.items)}</td><td class="muted">${escapeHtml(m.runes)}</td><td>${escapeHtml(m.goal)}</td></tr>`
  ).join('\n');

  const currenciesHtml = CURRENCIES.map(
    (c) => `<div class="card"><div class="meta">${escapeHtml(c.use)}</div><h4>${escapeHtml(c.name)}</h4><p class="small">${escapeHtml(c.tip)}</p></div>`
  ).join('\n');

  const bossHtml = BOSS_ROTATION.map(
    (r) => `<div class="card"><div class="meta gold">Krok ${r.step}</div><h4>${escapeHtml(r.title)}</h4><p class="small">${escapeHtml(r.detail)}</p></div>`
  ).join('\n');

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

  const embeddedData = safeJsonForScript({
    activeRoute,
    characterLevel,
    checkedIds,
    levelingStages: LEVELING_STAGES,
    skills: SIM_SKILLS,
    checklist: CHECKLIST_ITEMS,
  });

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PoE2 Czarodziejka Kompendium (Offline HTML)</title>
  <meta name="description" content="Samodzielny, działający offline poradnik Path of Exile 2 (Sorceress / Stormweaver) z kalkulatorem DPS, drzewkiem pasywnym, levelingiem 5-90 i checklistą." />
  <style>
    :root { --bg:#0d0f14; --s1:#141821; --s2:#1b2130; --bd:#2a3142; --tx:#f2efe9; --mu:#a6aec0; --gd:#d9b468; --ok:#7ec296; --bl:#8fc4f5; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--tx); line-height:1.55; }
    header { position:sticky; top:0; z-index:20; background:rgba(13,15,20,.96); border-bottom:1px solid var(--bd); padding:14px 20px; }
    .head-in { max-width:1180px; margin:0 auto; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
    .brand { font-family:Georgia,serif; font-size:20px; letter-spacing:.03em; font-weight:700; }
    .brand span { color:var(--gd); }
    nav { display:flex; flex-wrap:wrap; gap:6px; }
    nav button { background:var(--s1); color:var(--mu); border:1px solid var(--bd); border-radius:8px; padding:7px 12px; font-size:13px; cursor:pointer; }
    nav button.active, nav button:hover { color:#0d0f14; background:var(--gd); border-color:var(--gd); font-weight:600; }
    main { max-width:1180px; margin:0 auto; padding:24px 20px 60px; }
    section { display:none; animation:fade .16s ease; }
    section.active { display:block; }
    @keyframes fade { from { opacity:.2; transform:translateY(3px); } to { opacity:1; transform:none; } }
    h1,h2,h3,h4 { font-family:Georgia,serif; margin:0 0 8px; }
    h1 { font-size:32px; }
    h2 { font-size:24px; color:var(--tx); margin-bottom:14px; }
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
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:14px; }
    .card { background:var(--s1); border:1px solid var(--bd); border-radius:12px; padding:16px; }
    .card-active { border-color:var(--gd); }
    details.skill-item { cursor:pointer; }
    details.skill-item summary { list-style:none; display:flex; flex-direction:column; gap:2px; }
    details.skill-item summary::-webkit-details-marker { display:none; }
    .details-body { margin-top:12px; padding-top:12px; border-top:1px solid #222838; font-size:13px; }
    table { width:100%; border-collapse:collapse; font-size:13px; background:var(--s1); border:1px solid var(--bd); border-radius:12px; overflow:hidden; }
    th,td { padding:10px 12px; border-bottom:1px solid #222838; text-align:left; vertical-align:top; }
    th { background:var(--s2); color:var(--gd); font-weight:600; }
    .table-wrap { overflow-x:auto; margin-bottom:16px; }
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
    footer { max-width:1180px; margin:0 auto; padding:18px 20px 36px; border-top:1px solid var(--bd); font-size:12px; color:#7c8599; display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; }
    @media print { header, nav, .no-print { display:none !important; } section { display:block !important; page-break-inside:avoid; margin-bottom:24px; } }
  </style>
</head>
<body>
  <header>
    <div class="head-in">
      <div class="brand">PoE2 <span>Kompendium</span> · Offline</div>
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
        <p class="muted">Działa w całości offline bez serwera. Zawiera ścieżki buildów, kartę levelingu 5–90, 10 umiejętności, mapę drzewka pasywnego, priorytety ekwipunku, kalkulator DPS oraz checklistę zapisującą postęp w przeglądarce.</p>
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
      <h3>Rotacja na bossów</h3>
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
      <div class="table-wrap">
        <table>
          <thead><tr><th>Slot</th><th>Priorytet statystyk</th><th>Wskazówka</th></tr></thead>
          <tbody>${gearSlotsHtml}</tbody>
        </table>
      </div>
      <h3>Kamienie milowe ekwipunku</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Etap</th><th>Przykładowe bazy</th><th>Runy</th><th>Cel</th></tr></thead>
          <tbody>${milestonesHtml}</tbody>
        </table>
      </div>
      <h3>Waluty i crafting</h3>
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
          <label class="tog"><input id="t-fw" type="checkbox" checked /> Flame Wall</label>
          <label class="tog"><input id="t-orb" type="checkbox" checked /> Orb of Storms</label>
          <label class="tog"><input id="t-exp" type="checkbox" checked /> Frost Bomb Exposure (-20% Res)</label>
          <label class="tog"><input id="t-ew" type="checkbox" /> Elemental Weakness (-24% Res)</label>
          <label class="tog"><input id="t-inf" type="checkbox" /> Empowering Infusions (+35%)</label>
          <label class="tog"><input id="t-sig" type="checkbox" /> Sigil of Power (+40%)</label>
          <label class="tog"><input id="t-sb" type="checkbox" /> Stormbreaker (+24% More)</label>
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
