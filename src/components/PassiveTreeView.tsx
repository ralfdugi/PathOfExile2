import React, { useRef, useState } from 'react';
import { Maximize2, Minus, Plus, RotateCcw, Search } from 'lucide-react';
import { ASSET_IMAGES, PASSIVE_TREE_NODES, type PassiveNodeItem } from '../data/poe2Data';
import { STORMWEAVER_ASCENDANCY_STEPS } from '../data/poe2AdvancedData';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import { RichPoEText, useEntityInspector } from './EntityInspector';
import { findEncyclopediaEntry } from '../data/poe2Encyclopedia';
import { PassiveTree3DCanvas } from './PassiveTree3DCanvas';

interface Props {
  characterLevel: number;
  focusNodeId?: string | null;
  onSelectApplyBonus?: (node: PassiveNodeItem) => void;
}

type BranchFilter = 'all' | 'nw' | 'ne' | 'center';

interface RadialPos {
  x: number;
  y: number;
  branch: 'hub' | 'nw' | 'ne' | 'center' | 'asc';
  kind: 'start' | 'minor' | 'notable' | 'keystone' | 'ascendancy';
  labelPos: 'top' | 'bottom' | 'left' | 'right';
}

const NODE_LAYOUT: Record<string, RadialPos> = {
  'raw-power': { x: 356, y: 168, branch: 'nw', kind: 'notable', labelPos: 'top' },
  'practiced-signs': { x: 266, y: 138, branch: 'nw', kind: 'notable', labelPos: 'top' },
  'potent-incantation': { x: 256, y: 238, branch: 'nw', kind: 'notable', labelPos: 'left' },
  'open-mind': { x: 342, y: 282, branch: 'nw', kind: 'notable', labelPos: 'bottom' },
  'chaos-inoculation': { x: 164, y: 294, branch: 'nw', kind: 'keystone', labelPos: 'bottom' },
  'elemental-force': { x: 644, y: 168, branch: 'ne', kind: 'notable', labelPos: 'top' },
  stormcharged: { x: 734, y: 138, branch: 'ne', kind: 'notable', labelPos: 'top' },
  stormbreaker: { x: 744, y: 242, branch: 'ne', kind: 'notable', labelPos: 'right' },
  'branching-bolts': { x: 836, y: 294, branch: 'ne', kind: 'notable', labelPos: 'bottom' },
  'secrets-orb': { x: 426, y: 320, branch: 'center', kind: 'notable', labelPos: 'bottom' },
  'empowering-infusions': { x: 574, y: 320, branch: 'center', kind: 'notable', labelPos: 'bottom' },
  'elemental-equilibrium': { x: 500, y: 396, branch: 'center', kind: 'keystone', labelPos: 'left' },
};

const ANCHOR_NODES: Array<{
  id: string;
  name: string;
  x: number;
  y: number;
  kind: 'start' | 'minor' | 'ascendancy';
  branch: 'hub' | 'nw' | 'ne' | 'center' | 'asc';
  icon: PoE2IconKind;
  labelPos: 'top' | 'bottom' | 'right';
}> = [
  { id: 'start', name: 'Start: Sorceress (INT)', x: 500, y: 112, kind: 'start', branch: 'hub', icon: 'spirit', labelPos: 'top' },
  { id: 'm-nw', name: 'Spell Dmg', x: 432, y: 148, kind: 'minor', branch: 'nw', icon: 'spell-damage', labelPos: 'bottom' },
  { id: 'm-ne', name: 'Elem Dmg', x: 568, y: 148, kind: 'minor', branch: 'ne', icon: 'passive-lightning', labelPos: 'bottom' },
  { id: 'm-mid', name: 'Mana Flow', x: 500, y: 204, kind: 'minor', branch: 'center', icon: 'mana', labelPos: 'right' },
  { id: 'asc-storm', name: 'Stormweaver', x: 500, y: 484, kind: 'ascendancy', branch: 'asc', icon: 'sigil-of-power', labelPos: 'bottom' },
];

const RADIAL_EDGES: Array<{ from: string; to: string; dashed?: boolean; branch: BranchFilter }> = [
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

export const PassiveTreeView: React.FC<Props> = ({ characterLevel, focusNodeId, onSelectApplyBonus }) => {
  const [selectedId, setSelectedId] = useState<string>(focusNodeId || 'secrets-orb');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('all');
  const [nodeSearch, setNodeSearch] = useState<string>('');
  const [onlyUnlocked, setOnlyUnlocked] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  React.useEffect(() => {
    if (focusNodeId) {
      setSelectedId(focusNodeId);
    }
  }, [focusNodeId]);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; ox: number; oy: number }>({
    active: false,
    startX: 0,
    startY: 0,
    ox: 0,
    oy: 0,
  });

  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
  const selected =
    PASSIVE_TREE_NODES.find((n) => n.id === selectedId) ?? PASSIVE_TREE_NODES[0];
  const selectedEntry = findEncyclopediaEntry(selected.name);

  const getColor = (node: PassiveNodeItem) => {
    if (node.id === 'chaos-inoculation') return '#c78ef5';
    if (node.element === 'lightning') return '#e8d474';
    if (node.element === 'cold') return '#6ec4f2';
    if (node.element === 'fire') return '#ee8450';
    return '#6ec4f2';
  };

  const getNodeIcon = (node: PassiveNodeItem): PoE2IconKind => {
    if (node.id === 'chaos-inoculation') return 'chaos-inoculation';
    if (node.id === 'secrets-orb') return 'orb-of-storms';
    if (node.id === 'branching-bolts') return 'spark';
    if (node.id === 'elemental-equilibrium') return 'frost-bomb';
    if (node.id === 'raw-power') return 'spell-damage';
    if (node.id === 'practiced-signs') return 'cast-speed';
    if (node.id === 'open-mind') return 'mana';
    if (node.element === 'lightning') return 'passive-lightning';
    if (node.element === 'cold') return 'passive-cold';
    if (node.element === 'fire') return 'passive-fire';
    return 'passive-utility';
  };

  const getCoords = (id: string) => {
    const anchor = ANCHOR_NODES.find((a) => a.id === id);
    if (anchor) return { x: anchor.x, y: anchor.y, branch: anchor.branch };
    const lay = NODE_LAYOUT[id];
    if (lay) return { x: lay.x, y: lay.y, branch: lay.branch };
    return { x: 500, y: 280, branch: 'center' as const };
  };

  const unlockedCount = PASSIVE_TREE_NODES.filter((n) => characterLevel + 10 >= n.points).length;
  const unlockPct = Math.round((unlockedCount / PASSIVE_TREE_NODES.length) * 100);
  const normalizedSearch = nodeSearch.trim().toLowerCase();

  const matchesNodeFilters = (node: PassiveNodeItem) => {
    const unlocked = characterLevel + 10 >= node.points;
    if (onlyUnlocked && !unlocked) return false;
    if (!normalizedSearch) return true;
    const entry = findEncyclopediaEntry(node.name);
    const hay = [node.name, entry?.plName ?? '', node.stage, node.effect, node.statBoost]
      .join(' ')
      .toLowerCase();
    return hay.includes(normalizedSearch);
  };

  const filteredTableNodes = PASSIVE_TREE_NODES.filter(matchesNodeFilters);

  const isEdgeHighlighted = (branch: BranchFilter) =>
    branchFilter === 'all' || branchFilter === branch;

  const isNodeDimmed = (branch: string, node?: PassiveNodeItem) => {
    if (branchFilter !== 'all' && branch !== 'hub' && branch !== branchFilter) return true;
    if (node && !matchesNodeFilters(node)) return true;
    return false;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, ox: pan.x, oy: pan.y };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    setPan({
      x: Math.max(-220, Math.min(220, dragRef.current.ox + (e.clientX - dragRef.current.startX))),
      y: Math.max(-160, Math.min(160, dragRef.current.oy + (e.clientY - dragRef.current.startY))),
    });
  };
  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div>
            <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">
              Strefa Północna Inteligencji · Sorceress → Stormweaver · Odblokowano {unlockedCount}/{PASSIVE_TREE_NODES.length} ({unlockPct}%)
            </p>
            <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9] text-balance">
              Radialne Drzewko Pasywne (układ jak w grze)
            </h2>
          </div>
          <div className="h-1.5 max-w-sm bg-[#17223a] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#6ec4f2] transition-all duration-200"
              style={{ width: `${unlockPct}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 p-1 bg-[#101727] border border-[#1f2c45] rounded-lg">
            {[
              { id: 'all' as BranchFilter, label: 'Całe' },
              { id: 'nw' as BranchFilter, label: 'NW: ES / CI' },
              { id: 'ne' as BranchFilter, label: 'NE: Żywioły' },
              { id: 'center' as BranchFilter, label: 'Środek / Asc' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBranchFilter(f.id)}
                className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  branchFilter === f.id
                    ? 'bg-[#6ec4f2] text-[#090d16]'
                    : 'text-[#90a1c4] hover:text-[#eef2f9]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <a
            href="https://poe2planner.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] transition-colors whitespace-nowrap"
          >
            PoE2 Planner ↗
          </a>
        </div>
      </div>

      {/* Node Search & Unlock Toggle Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101727] border border-[#1f2c45] rounded-xl px-4 py-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[#7c8eb3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={nodeSearch}
            onChange={(e) => setNodeSearch(e.target.value)}
            placeholder="Szukaj węzła pasywnego (np. Chaos, Crit, Mana)..."
            aria-label="Szukaj węzła pasywnego"
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#0c1220] border border-[#1f2c45] rounded-lg text-[#eef2f9] placeholder:text-[#7c8eb3] focus:outline-none focus:border-[#6ec4f2]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#2c3f63] bg-[#0c1220] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                viewMode === '2d' ? 'bg-[#6ec4f2] text-[#090d16]' : 'text-[#9fb0d1] hover:text-[#eef2f9]'
              }`}
            >
              Mapa 2D
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                viewMode === '3d' ? 'bg-[#e8d474] text-[#090d16]' : 'text-[#9fb0d1] hover:text-[#eef2f9]'
              }`}
            >
              Astrolabium 3D
            </button>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#cfd8eb] cursor-pointer whitespace-nowrap select-none">
            <input
              type="checkbox"
              checked={onlyUnlocked}
              onChange={(e) => setOnlyUnlocked(e.target.checked)}
              className="accent-[#6ec4f2]"
            />
            Tylko odblokowane (poz. {characterLevel})
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Radial Astrolabe Canvas (2D SVG or 3D Three.js) */}
        {viewMode === '3d' ? (
          <div className="lg:col-span-8">
            <PassiveTree3DCanvas
              nodes={PASSIVE_TREE_NODES}
              selectedNodeId={selectedId}
              onSelectNode={(n) => setSelectedId(n.id)}
            />
          </div>
        ) : (
        <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#1f2c45] bg-[#090d16] flex flex-col">
          <img
            src={ASSET_IMAGES.astrolabe}
            alt="Astrolabium drzewka pasywnego Path of Exile 2"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#090d16]/55 via-[#090d16]/30 to-[#090d16]/85 pointer-events-none" />

          {/* Top legend + Zoom controls */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-3 text-[11px] text-[#cfd8eb]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#e8d474] font-medium whitespace-nowrap">Północ: Start (INT)</span>
              <span className="text-[#4a5c7d]">·</span>
              <span className="whitespace-nowrap">NW: Zaklęcia / Mana / CI</span>
              <span className="text-[#4a5c7d]">·</span>
              <span className="whitespace-nowrap">NE: Żywioły / Crit / Chain</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Oddal drzewko"
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 rounded bg-[#0d121f]/90 border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 font-mono-num text-[11px] text-[#90a1c4]">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                aria-label="Przybliż drzewko"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 rounded bg-[#0d121f]/90 border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Resetuj widok drzewka"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded bg-[#0d121f]/90 border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pan/Zoom SVG surface */}
          <div
            className="relative z-10 flex-1 overflow-hidden cursor-grab active:cursor-grabbing px-2 py-1"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
          >
            <svg
              viewBox="0 0 1000 560"
              className="w-full h-[380px] md:h-[460px] select-none transition-transform duration-150"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '50% 50%' }}
              role="img"
              aria-label="Interaktywne radialne drzewko pasywne Sorceress i Stormweaver"
            >
              <circle cx="500" cy="292" r="248" fill="none" stroke="#6ec4f2" strokeWidth="0.9" strokeOpacity="0.16" />
              <circle cx="500" cy="292" r="168" fill="none" stroke="#e8d474" strokeWidth="0.7" strokeOpacity="0.16" strokeDasharray="4 6" />
              <circle cx="500" cy="292" r="90" fill="none" stroke="#c78ef5" strokeWidth="0.7" strokeOpacity="0.14" strokeDasharray="2 5" />

              {/* Edges with subtle animated energy pulse */}
              {RADIAL_EDGES.map((edge, idx) => {
                const a = getCoords(edge.from);
                const b = getCoords(edge.to);
                const hi = isEdgeHighlighted(edge.branch);
                const targetNode = PASSIVE_TREE_NODES.find((n) => n.id === edge.to);
                const unlocked = !targetNode || characterLevel + 10 >= targetNode.points;
                const strokeCol = unlocked ? (edge.branch === 'ne' ? '#e8d474' : '#6ec4f2') : '#384866';
                return (
                  <g key={idx} opacity={hi ? 1 : 0.2}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={strokeCol}
                      strokeWidth={unlocked ? 2.4 : 1.4}
                      strokeDasharray={edge.dashed ? '6 5' : undefined}
                    />
                    {unlocked && hi && (
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="#ffffff"
                        strokeWidth={1.6}
                        strokeOpacity={0.75}
                        className="poe-edge-flow"
                      />
                    )}
                  </g>
                );
              })}

              {/* Anchor Hub / Minor / Ascendancy Nodes */}
              {ANCHOR_NODES.map((a) => {
                const r = a.kind === 'ascendancy' ? 24 : a.kind === 'start' ? 22 : 12;
                const lx = a.labelPos === 'right' ? a.x + r + 15 : a.x;
                const ly = a.labelPos === 'top' ? a.y - r - 12 : a.labelPos === 'bottom' ? a.y + r + 19 : a.y + 4;
                const anchor = a.labelPos === 'right' ? 'start' : 'middle';
                const dimmed = isNodeDimmed(a.branch);
                const anchorEntry = findEncyclopediaEntry(a.name);
                return (
                  <g
                    key={a.id}
                    opacity={dimmed ? 0.35 : 1}
                    className={anchorEntry ? 'cursor-pointer' : undefined}
                    onClick={anchorEntry ? () => openEntry(anchorEntry) : undefined}
                    onMouseEnter={anchorEntry ? (e) => showTooltip(anchorEntry, e.clientX, e.clientY, a.name) : undefined}
                    onMouseMove={anchorEntry ? (e) => moveTooltip(e.clientX, e.clientY) : undefined}
                    onMouseLeave={anchorEntry ? hideTooltip : undefined}
                  >
                    <circle
                      cx={a.x}
                      cy={a.y}
                      r={r}
                      fill="#0d121f"
                      stroke={a.kind === 'ascendancy' ? '#6ec4f2' : '#e8d474'}
                      strokeWidth={a.kind === 'minor' ? 1.6 : 2.5}
                    />
                    {a.kind === 'minor' ? (
                      <circle cx={a.x} cy={a.y} r={4.2} fill="#e8d474" />
                    ) : (
                      <foreignObject x={a.x - 13} y={a.y - 13} width={26} height={26} className="pointer-events-none">
                        <div className="w-full h-full flex items-center justify-center">
                          <PoE2EntityIcon kind={a.icon} size={22} />
                        </div>
                      </foreignObject>
                    )}
                    <text
                      x={lx}
                      y={ly}
                      textAnchor={anchor}
                      fill="#eef2f9"
                      fontSize={a.kind === 'minor' ? 11 : 13}
                      fontWeight={a.kind === 'minor' ? 500 : 700}
                    >
                      {a.name}
                    </text>
                  </g>
                );
              })}

              {/* Interactive Build Notable & Keystone Nodes */}
              {PASSIVE_TREE_NODES.map((node) => {
                const lay = NODE_LAYOUT[node.id];
                if (!lay) return null;
                const active = node.id === selected.id;
                const unlocked = characterLevel + 10 >= node.points;
                const col = getColor(node);
                const r = lay.kind === 'keystone' ? 24 : 19;
                const lx =
                  lay.labelPos === 'left'
                    ? lay.x - r - 16
                    : lay.labelPos === 'right'
                      ? lay.x + r + 16
                      : lay.x;
                const ly =
                  lay.labelPos === 'top'
                    ? lay.y - r - 24
                    : lay.labelPos === 'bottom'
                      ? lay.y + r + 20
                      : lay.y + 4;
                const anchor =
                  lay.labelPos === 'left' ? 'end' : lay.labelPos === 'right' ? 'start' : 'middle';
                const dimmed = isNodeDimmed(lay.branch, node);

                const nodeEntry = findEncyclopediaEntry(node.name);
                return (
                  <g
                    key={node.id}
                    opacity={dimmed ? 0.3 : 1}
                    onClick={() => setSelectedId(node.id)}
                    onMouseEnter={nodeEntry ? (e) => showTooltip(nodeEntry, e.clientX, e.clientY, node.name) : undefined}
                    onMouseMove={nodeEntry ? (e) => moveTooltip(e.clientX, e.clientY) : undefined}
                    onMouseLeave={nodeEntry ? hideTooltip : undefined}
                    onFocus={nodeEntry ? (e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      showTooltip(nodeEntry, rect.left + rect.width / 2, rect.top, node.name);
                    } : undefined}
                    onBlur={nodeEntry ? hideTooltip : undefined}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.name}${nodeEntry ? ` (${nodeEntry.plName})` : ''} — ${node.stage}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                  >
                    {active && (
                      <circle cx={lay.x} cy={lay.y} r={r + 8} fill="none" stroke={col} strokeWidth="2" strokeOpacity="0.8" />
                    )}
                    <circle
                      cx={lay.x}
                      cy={lay.y}
                      r={r}
                      fill={unlocked ? '#101727' : '#0b0f18'}
                      stroke={active ? '#ffffff' : unlocked ? col : '#4a5a78'}
                      strokeWidth={active ? 3 : 2.2}
                    />
                    <foreignObject x={lay.x - 13} y={lay.y - 13} width={26} height={26} className="pointer-events-none">
                      <div className="w-full h-full flex items-center justify-center">
                        <PoE2EntityIcon kind={getNodeIcon(node)} size={21} />
                      </div>
                    </foreignObject>
                    <text
                      x={lx}
                      y={ly}
                      textAnchor={anchor}
                      fill={active ? '#ffffff' : unlocked ? '#eef2f9' : '#90a1c4'}
                      fontSize={12.5}
                      fontWeight={active || lay.kind === 'keystone' ? 700 : 600}
                    >
                      {node.name}
                    </text>
                    <text
                      x={lx}
                      y={ly + 14}
                      textAnchor={anchor}
                      fill={unlocked ? '#6ec4f2' : '#6c7c9c'}
                      fontSize={10.5}
                    >
                      {node.points} pkt
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="relative z-10 px-4 py-2.5 bg-[#0d121f]/90 border-t border-[#1f2c45] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#90a1c4]">
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#6ec4f2]" />
              Przeciągaj mapę lub użyj przycisków + / −, aby obejrzeć szczegóły węzłów
            </span>
            <span className="font-mono-num text-[#eef2f9]">Poziom postaci: {characterLevel}</span>
          </div>
        </div>
        )}

        {/* Selected Node Inspector */}
        <div className="lg:col-span-4 bg-[#101727] border border-[#1f2c45] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-[#141d31] border border-[#2c3f63] shrink-0">
                <PoE2EntityIcon kind={getNodeIcon(selected)} size={34} />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#90a1c4] flex items-center gap-2">
                  <span>{selected.stage}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#6ec4f2]">{selected.points} pkt</span>
                </div>
                <h3 className="font-display text-xl text-[#eef2f9] leading-tight">
                  <span className="text-[10px] font-mono-num uppercase text-[#e8d474] mr-1.5 align-middle">EN</span>
                  {selected.name}
                </h3>
                {selectedEntry && (
                  <div className="text-xs text-[#9ddbff] mt-0.5">
                    <span className="text-[10px] font-mono-num uppercase text-[#6ec4f2] mr-1.5">PL</span>
                    {selectedEntry.plName}
                  </div>
                )}
              </div>
            </div>

            <p className="text-sm text-[#cfd8eb] leading-relaxed">
              <RichPoEText text={selected.effect} />
            </p>

            <div className="pt-3 border-t border-[#1f2c45]">
              <div className="text-xs text-[#90a1c4] mb-1">Wpływ na parametry</div>
              <div className="font-mono-num text-sm text-[#e8d474]">
                <RichPoEText text={selected.statBoost} />
              </div>
            </div>

            {selected.id === 'chaos-inoculation' && (
              <div className="p-3.5 bg-[#231424] border border-[#6e3a73] rounded-xl text-xs text-[#f0d0f5] leading-relaxed">
                Ostrzeżenie: przejdź na Chaos Inoculation dopiero przy Energy Shield ≥ 3200 i wymaksowanych odpornościach żywiołów (75%).
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {selectedEntry && (
              <button
                type="button"
                onClick={() => openEntry(selectedEntry)}
                className="w-full px-4 py-2 text-xs font-medium border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] transition-colors cursor-pointer"
              >
                Pokaż pełny opis i statystyki (PoE2DB)
              </button>
            )}
            {onSelectApplyBonus && (
              <button
                type="button"
                onClick={() => onSelectApplyBonus(selected)}
                className="w-full px-4 py-2.5 text-sm font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] transition-colors cursor-pointer"
              >
                Przetestuj wpływ na Arenie 3D
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reference Table */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[600px]">
          <thead className="bg-[#141d31] text-[#6ec4f2] text-xs">
            <tr>
              <th className="py-3 px-4 font-semibold">Węzeł</th>
              <th className="py-3 px-4 font-semibold">Etap</th>
              <th className="py-3 px-4 font-semibold text-right">Próg pkt</th>
              <th className="py-3 px-4 font-semibold">Działanie</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1a253d]">
            {filteredTableNodes.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 px-4 text-center text-xs text-[#90a1c4]">
                  Brak węzłów pasujących do wybranych filtrów.
                </td>
              </tr>
            ) : (
            filteredTableNodes.map((n) => {
              const entry = findEncyclopediaEntry(n.name);
              const unlocked = characterLevel + 10 >= n.points;
              return (
              <tr
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                onMouseEnter={entry ? (e) => showTooltip(entry, e.clientX, e.clientY, n.name) : undefined}
                onMouseMove={entry ? (e) => moveTooltip(e.clientX, e.clientY) : undefined}
                onMouseLeave={entry ? hideTooltip : undefined}
                className={`cursor-pointer transition-colors hover:bg-[#141d31] ${
                  selected.id === n.id ? 'bg-[#17223a]' : ''
                }`}
              >
                <td className="py-3 px-4 font-medium text-[#eef2f9]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (entry) openEntry(entry);
                      else setSelectedId(n.id);
                    }}
                    className="inline-flex items-center gap-2 text-left hover:text-[#9ddbff] cursor-pointer"
                  >
                    <PoE2EntityIcon kind={getNodeIcon(n)} size={18} />
                    <span className="underline decoration-[#6ec4f2]/45 underline-offset-2">{n.name}</span>
                  </button>
                </td>
                <td className="py-3 px-4 text-[#90a1c4]">
                  {n.stage}
                  {unlocked && <span className="ml-2 text-[10px] text-[#7ec296]">✓</span>}
                </td>
                <td className="py-3 px-4 text-right font-mono-num text-[#e8d474]">{n.points}</td>
                <td className="py-3 px-4 text-[#cfd8eb]">
                  <RichPoEText text={n.effect} />
                </td>
              </tr>
              );
            }))}
          </tbody>
        </table>
      </div>

      {/* Stormweaver Ascendancy Trial Order (4 Steps) */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs text-[#e8d474] tracking-wide mb-0.5">Ascendancy · 8 punktów</p>
          <h3 className="font-display text-xl text-[#eef2f9]">Kolejność prób Stormweaver (1.–4. Próba)</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {STORMWEAVER_ASCENDANCY_STEPS.map((st) => (
            <div
              key={st.order}
              className="rounded-xl p-4 bg-[#0c1220] border border-[#1f2c45] space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1">
                <div className="text-[11px] font-mono-num font-semibold" style={{ color: st.color }}>
                  {st.order}
                </div>
                <div className="font-display text-base text-[#eef2f9] leading-snug">{st.name}</div>
                <div className="text-[11px] text-[#9ddbff]">{st.plName}</div>
                <p className="text-xs text-[#cfd8eb] leading-relaxed pt-1">{st.effect}</p>
              </div>
              <p className="text-[11px] text-[#90a1c4] pt-2 border-t border-[#1a253d]">{st.why}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
