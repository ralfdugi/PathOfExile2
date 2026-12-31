import React, { useState } from 'react';
import { ASSET_IMAGES } from '../data/poe2Data';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import { findEncyclopediaEntry } from '../data/poe2Encyclopedia';
import { useEntityInspector } from './EntityInspector';

interface RadialNode {
  id: string;
  name: string;
  branch: 'hub' | 'nw' | 'ne' | 'center' | 'asc';
  kind: 'start' | 'minor' | 'notable' | 'keystone' | 'ascendancy';
  x: number; // 0..1000
  y: number; // 0..560
  icon: PoE2IconKind;
  pts: number;
  stat: string;
  labelPos?: 'top' | 'bottom' | 'left' | 'right';
}

interface RadialEdge {
  from: string;
  to: string;
  active?: boolean;
  dashed?: boolean;
}

/**
 * Radial passive tree layout inspired by poe2planner.app:
 * - Sorceress starts at the NORTH (Top / Intelligence) hub
 * - Northwest branch: Spell Damage, Cast Speed, Mana, Energy Shield -> Chaos Inoculation
 * - Northeast branch: Elemental Force, Shock/Crit, Stormcharged -> Branching Bolts
 * - Central/Inner wheel: Secrets of the Orb, Empowering Infusions -> Elemental Equilibrium
 * - Ascendancy cluster: Stormweaver inner ring
 */
const RADIAL_NODES: RadialNode[] = [
  // North Sorceress Starting Hub
  { id: 'start', name: 'Start: Sorceress (INT)', branch: 'hub', kind: 'start', x: 500, y: 120, icon: 'spirit', pts: 0, stat: '+Inteligencja · Strefa Północna', labelPos: 'top' },

  // Minor Travel / Highway Nodes
  { id: 'n-nw1', name: 'Spell Damage', branch: 'nw', kind: 'minor', x: 432, y: 155, icon: 'spell-damage', pts: 2, stat: '+10% Spell Damage', labelPos: 'bottom' },
  { id: 'n-ne1', name: 'Elemental Dmg', branch: 'ne', kind: 'minor', x: 568, y: 155, icon: 'passive-lightning', pts: 2, stat: '+10% Elemental Damage', labelPos: 'bottom' },
  { id: 'n-c1', name: 'Mana Flow', branch: 'center', kind: 'minor', x: 500, y: 205, icon: 'mana', pts: 3, stat: '+12% Mana Regen', labelPos: 'right' },

  // Northwest Branch (Spell / Cast Speed / Mana / ES / CI)
  { id: 'raw-power', name: 'Raw Power', branch: 'nw', kind: 'notable', x: 356, y: 168, icon: 'spell-damage', pts: 4, stat: '+20% Spell Dmg · +10 INT', labelPos: 'top' },
  { id: 'practiced-signs', name: 'Practiced Signs', branch: 'nw', kind: 'notable', x: 274, y: 138, icon: 'cast-speed', pts: 7, stat: '+14% Cast Speed', labelPos: 'top' },
  { id: 'potent-inc', name: 'Potent Incantation', branch: 'nw', kind: 'notable', x: 262, y: 235, icon: 'passive-fire', pts: 15, stat: '+35% Spell Dmg · +10% Cost', labelPos: 'left' },
  { id: 'open-mind', name: 'Open Mind', branch: 'nw', kind: 'notable', x: 342, y: 278, icon: 'mana', pts: 21, stat: '+25% Mana Regeneration', labelPos: 'bottom' },
  { id: 'ci', name: 'Chaos Inoculation', branch: 'nw', kind: 'keystone', x: 170, y: 288, icon: 'chaos-inoculation', pts: 90, stat: 'Life = 1 · Odporność na Chaos (≥3200 ES)', labelPos: 'bottom' },

  // Northeast Branch (Elemental / Penetration / Crit / Chain)
  { id: 'elem-force', name: 'Elemental Force', branch: 'ne', kind: 'notable', x: 644, y: 168, icon: 'passive-cold', pts: 11, stat: '+22% Elemental Dmg · +12% Res', labelPos: 'top' },
  { id: 'stormcharged', name: 'Stormcharged', branch: 'ne', kind: 'notable', x: 726, y: 142, icon: 'passive-lightning', pts: 44, stat: '+18% Penetration · +25% Crit', labelPos: 'top' },
  { id: 'stormbreaker', name: 'Stormbreaker', branch: 'ne', kind: 'notable', x: 742, y: 242, icon: 'spark', pts: 53, stat: '+24% More Dmg (3 ailments)', labelPos: 'right' },
  { id: 'branching-bolts', name: 'Branching Bolts', branch: 'ne', kind: 'notable', x: 830, y: 288, icon: 'orb-of-storms', pts: 73, stat: '+2 Chain / Spark bounce', labelPos: 'bottom' },

  // Center / South Radial Bridges
  { id: 'secrets-orb', name: 'Secrets of the Orb', branch: 'center', kind: 'notable', x: 430, y: 318, icon: 'orb-of-storms', pts: 26, stat: '+1 Orb Limit · +20% Duration', labelPos: 'bottom' },
  { id: 'empowering-inf', name: 'Empowering Infusions', branch: 'center', kind: 'notable', x: 570, y: 318, icon: 'passive-fire', pts: 30, stat: '+35% Spell Dmg on Infusion', labelPos: 'bottom' },
  { id: 'elem-eq', name: 'Elemental Equilibrium', branch: 'center', kind: 'keystone', x: 500, y: 392, icon: 'frost-bomb', pts: 62, stat: 'Zmiana generowanych Infusion Remnants', labelPos: 'left' },

  // Inner Ascendancy: Stormweaver
  { id: 'asc-core', name: 'Stormweaver', branch: 'asc', kind: 'ascendancy', x: 500, y: 476, icon: 'sigil-of-power', pts: 8, stat: 'Ścieżka Ascendancy · 8 pkt', labelPos: 'bottom' },
];

const RADIAL_EDGES: RadialEdge[] = [
  { from: 'start', to: 'n-nw1', active: true },
  { from: 'start', to: 'n-ne1', active: true },
  { from: 'start', to: 'n-c1', active: true },
  // NW highway
  { from: 'n-nw1', to: 'raw-power', active: true },
  { from: 'raw-power', to: 'practiced-signs', active: true },
  { from: 'raw-power', to: 'potent-inc', active: true },
  { from: 'potent-inc', to: 'open-mind', active: true },
  { from: 'potent-inc', to: 'ci', dashed: true },
  // NE highway
  { from: 'n-ne1', to: 'elem-force', active: true },
  { from: 'elem-force', to: 'stormcharged', active: true },
  { from: 'elem-force', to: 'stormbreaker', active: true },
  { from: 'stormbreaker', to: 'branching-bolts', active: true },
  { from: 'stormcharged', to: 'branching-bolts' },
  // Center ring & bridges
  { from: 'n-c1', to: 'secrets-orb', active: true },
  { from: 'n-c1', to: 'empowering-inf', active: true },
  { from: 'open-mind', to: 'secrets-orb', active: true },
  { from: 'stormbreaker', to: 'empowering-inf' },
  { from: 'secrets-orb', to: 'elem-eq', active: true },
  { from: 'empowering-inf', to: 'elem-eq', active: true },
  { from: 'elem-eq', to: 'asc-core', active: true },
];

export const RadialPoE2TreePreview: React.FC<{
  accentHex?: string;
  compact?: boolean;
  onSelectNode?: (name: string) => void;
}> = ({ accentHex = '#d9b468', compact = false, onSelectNode }) => {
  const [selectedId, setSelectedId] = useState<string>('secrets-orb');
  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
  const active = RADIAL_NODES.find((n) => n.id === selectedId) ?? RADIAL_NODES[0];
  const activeEntry = findEncyclopediaEntry(active.name);

  const getCoords = (id: string) => RADIAL_NODES.find((n) => n.id === id)!;

  const compactLandmarks = new Set(['start', 'ci', 'branching-bolts', 'asc-core']);

  return (
    <div className="relative rounded-xl overflow-hidden border border-[#1f2c45] bg-[#090d16]">
      {/* Authentic bronze astrolabe radial tree backdrop */}
      <img
        src={ASSET_IMAGES.astrolabe}
        alt="Radialne tło drzewka pasywnego Path of Exile 2"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover ${compact ? 'opacity-40' : 'opacity-55'}`}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#090b10]/55 via-[#090b10]/35 to-[#090b10]/85" />

      {/* Top subtle direction legend (full mode only; Home card already has a header) */}
      {!compact && (
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 pt-3 text-[10.5px] text-[#cfd4df]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <span className="font-medium whitespace-nowrap" style={{ color: accentHex }}>Północ: Strefa Inteligencji</span>
            <span className="text-[#697387]">·</span>
            <span className="whitespace-nowrap">NW: Zaklęcia / ES / CI</span>
            <span className="text-[#697387]">·</span>
            <span className="whitespace-nowrap">NE: Żywioły / Crit / Chain</span>
          </div>
          <span className="font-mono-num text-[#a6aec0] whitespace-nowrap">Układ radialny · Stormweaver</span>
        </div>
      )}

      {/* SVG Tree */}
      <div className={`relative z-10 ${compact ? 'px-2 py-2' : 'px-2 pb-2'}`}>
        <svg
          viewBox={compact ? '60 52 880 500' : '0 0 1000 552'}
          className={`w-full ${compact ? 'h-[245px] sm:h-[275px]' : 'h-[360px] md:h-[420px]'} select-none`}
          role="img"
          aria-label="Radialne drzewko pasywne Sorceress i Stormweaver jak w Path of Exile 2"
        >
          {/* Subtle concentric ring guides */}
          <circle cx="500" cy="285" r="245" fill="none" stroke={accentHex} strokeWidth={compact ? '1.1' : '0.8'} strokeOpacity="0.18" />
          <circle cx="500" cy="285" r="165" fill="none" stroke="#8fc4f5" strokeWidth={compact ? '0.9' : '0.7'} strokeOpacity="0.14" strokeDasharray="4 6" />

          {/* Edges */}
          {RADIAL_EDGES.map((edge, idx) => {
            const a = getCoords(edge.from);
            const b = getCoords(edge.to);
            return (
              <g key={idx}>
                {edge.active && (
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={accentHex}
                    strokeWidth={compact ? '7' : '6'}
                    strokeOpacity="0.18"
                  />
                )}
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={edge.active ? accentHex : '#384866'}
                  strokeWidth={edge.active ? (compact ? '2.8' : '2.4') : '1.4'}
                  strokeDasharray={edge.dashed ? '6 5' : undefined}
                />
                {edge.active && (
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#ffffff"
                    strokeWidth="1.4"
                    strokeOpacity="0.65"
                    className="poe-edge-flow"
                  />
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {RADIAL_NODES.map((node) => {
            const isSel = node.id === selectedId;
            const r = compact
              ? node.kind === 'keystone' || node.kind === 'ascendancy'
                ? 28
                : node.kind === 'start'
                  ? 26
                  : node.kind === 'notable'
                    ? 22
                    : 9
              : node.kind === 'keystone' || node.kind === 'ascendancy'
                ? 24
                : node.kind === 'start'
                  ? 22
                  : node.kind === 'notable'
                    ? 19
                    : 12;
            const strokeCol = isSel
              ? '#ffffff'
              : node.kind === 'keystone'
                ? '#c78ef5'
                : node.kind === 'ascendancy'
                  ? '#7ad4ea'
                  : accentHex;

            const showLabel = !compact || compactLandmarks.has(node.id);
            const shortLabel =
              compact && node.id === 'start'
                ? 'Start: Sorceress'
                : node.name;

            const lx =
              node.labelPos === 'left'
                ? node.x - r - (compact ? 12 : 16)
                : node.labelPos === 'right'
                  ? node.x + r + (compact ? 12 : 16)
                  : node.x;
            const ly =
              node.labelPos === 'top'
                ? !compact && node.pts > 0 && node.kind !== 'minor'
                  ? node.y - r - 24
                  : node.y - r - (compact ? 11 : 13)
                : node.labelPos === 'bottom'
                  ? node.y + r + (compact ? 21 : 20)
                  : node.y + 5;
            const anchor =
              node.labelPos === 'left'
                ? 'end'
                : node.labelPos === 'right'
                  ? 'start'
                  : 'middle';

            const iconSize = compact ? (node.kind === 'notable' ? 24 : 26) : 22;
            const foSize = iconSize + 4;
            const nodeEntry = findEncyclopediaEntry(node.name);
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedId(node.id);
                  if (onSelectNode) onSelectNode(node.name);
                }}
                onMouseEnter={nodeEntry ? (e) => showTooltip(nodeEntry, e.clientX, e.clientY, node.name) : undefined}
                onMouseMove={nodeEntry ? (e) => moveTooltip(e.clientX, e.clientY) : undefined}
                onMouseLeave={nodeEntry ? hideTooltip : undefined}
              >
                {isSel && (
                  <circle cx={node.x} cy={node.y} r={r + 8} fill="none" stroke={accentHex} strokeWidth="2.4" strokeOpacity="0.8" />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={r}
                  fill="#0f131b"
                  stroke={strokeCol}
                  strokeWidth={node.kind === 'notable' || node.kind === 'keystone' ? 2.6 : 1.9}
                />
                {node.kind === 'minor' ? (
                  <circle cx={node.x} cy={node.y} r={compact ? 3.5 : 4.2} fill={accentHex} />
                ) : (
                  <foreignObject
                    x={node.x - foSize / 2}
                    y={node.y - foSize / 2}
                    width={foSize}
                    height={foSize}
                    className="pointer-events-none"
                  >
                    <div className="w-full h-full flex items-center justify-center">
                      <PoE2EntityIcon kind={node.icon} size={iconSize} />
                    </div>
                  </foreignObject>
                )}
                {showLabel && (
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    fill={isSel ? '#ffffff' : '#eef2f9'}
                    stroke="#090d16"
                    strokeWidth={compact ? 5 : 3}
                    strokeLinejoin="round"
                    style={{ paintOrder: 'stroke' }}
                    fontSize={compact ? (isSel ? 16 : 15) : node.kind === 'minor' ? 11.5 : 13}
                    fontWeight={isSel || node.kind === 'keystone' || node.kind === 'ascendancy' || node.kind === 'start' ? 700 : 600}
                  >
                    {shortLabel}
                  </text>
                )}
                {!compact && node.pts > 0 && node.kind !== 'minor' && (
                  <text
                    x={lx}
                    y={ly + 14}
                    textAnchor={anchor}
                    fill="#9aa4b8"
                    fontSize={10.5}
                  >
                    {node.pts} pkt
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Node Summary Footer Strip */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#0d121f]/92 border-t border-[#1f2c45]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#141d31] border border-[#2c3f63] shrink-0">
            <PoE2EntityIcon kind={active.icon} size={compact ? 22 : 24} />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-semibold text-[#eef2f9] truncate">
              <button
                type="button"
                onClick={() => activeEntry && openEntry(activeEntry)}
                onMouseEnter={activeEntry ? (e) => showTooltip(activeEntry, e.clientX, e.clientY, active.name) : undefined}
                onMouseMove={activeEntry ? (e) => moveTooltip(e.clientX, e.clientY) : undefined}
                onMouseLeave={activeEntry ? hideTooltip : undefined}
                className={activeEntry ? 'hover:text-[#9ddbff] underline decoration-[#6ec4f2]/45 underline-offset-2 cursor-pointer' : ''}
              >
                {active.name}
              </button>{' '}
              {activeEntry && (
                <span className="text-xs font-normal text-[#9ddbff]">({activeEntry.plName})</span>
              )}{' '}
              {active.pts > 0 && (
                <span className="text-xs font-mono-num font-normal" style={{ color: accentHex }}>
                  · {active.pts} pkt
                </span>
              )}
            </div>
            <div className="text-[11px] sm:text-xs text-[#90a1c4] truncate">{active.stat}</div>
          </div>
        </div>
        {!compact && (
          <span className="text-[11px] text-[#7c8eb3] shrink-0">
            Kliknij dowolny węzeł, aby podejrzeć efekt i kierunek ścieżki
          </span>
        )}
      </div>
    </div>
  );
};
