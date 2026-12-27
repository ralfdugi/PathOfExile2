import React, { useState } from 'react';
import { PASSIVE_TREE_NODES, type PassiveNodeItem } from '../data/poe2Data';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import { RichPoEText, useEntityInspector } from './EntityInspector';
import { findEncyclopediaEntry } from '../data/poe2Encyclopedia';

interface Props {
  characterLevel: number;
  onSelectApplyBonus?: (node: PassiveNodeItem) => void;
}

export const PassiveTreeView: React.FC<Props> = ({ characterLevel, onSelectApplyBonus }) => {
  const [selectedId, setSelectedId] = useState<string>('secrets-orb');
  const { openEntry } = useEntityInspector();
  const selected =
    PASSIVE_TREE_NODES.find((n) => n.id === selectedId) ?? PASSIVE_TREE_NODES[0];

  const getColor = (node: PassiveNodeItem) => {
    if (node.element === 'lightning') return '#e8d474';
    if (node.element === 'cold') return '#7ad4ea';
    if (node.element === 'fire') return '#ee8450';
    return '#d9b468';
  };

  const getNodeIcon = (node: PassiveNodeItem): PoE2IconKind => {
    if (node.id === 'chaos-inoculation') return 'chaos-inoculation';
    if (node.id === 'secrets-orb') return 'orb-of-storms';
    if (node.id === 'branching-bolts') return 'spark';
    if (node.element === 'lightning') return 'passive-lightning';
    if (node.element === 'cold') return 'passive-cold';
    if (node.element === 'fire') return 'passive-fire';
    return 'passive-utility';
  };

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#d9b468] tracking-wide mb-1">Mapa progresji · Sorceress / Stormweaver</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#f2efe9]">Drzewko pasywne — kolejność węzłów</h2>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <a
            href="https://poe2planner.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] transition-colors whitespace-nowrap"
          >
            PoE2 Planner ↗
          </a>
          <a
            href="https://burn1n9m4n.github.io/poe2-tree-viewer/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] transition-colors whitespace-nowrap"
          >
            Tree Viewer ↗
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive SVG graph */}
        <div className="lg:col-span-8 bg-[#141821] border border-[#2a3142] rounded-xl p-4 overflow-x-auto">
          <svg
            viewBox="0 0 180 96"
            className="w-full min-w-[640px] h-[340px]"
            role="img"
            aria-label="Interaktywna mapa kolejności węzłów pasywnych Stormweaver"
          >
            {/* Subtle background grid rings */}
            <ellipse cx="90" cy="48" rx="76" ry="37" fill="none" stroke="#222938" strokeWidth="0.35" />
            <ellipse cx="90" cy="48" rx="40" ry="20" fill="none" stroke="#222938" strokeWidth="0.35" />

            {/* Edges */}
            {PASSIVE_TREE_NODES.map((node) => {
              if (!node.prereq) return null;
              const parent = PASSIVE_TREE_NODES.find((p) => p.id === node.prereq);
              if (!parent) return null;
              const unlocked = characterLevel + 10 >= node.points;
              const px = 8 + parent.x * 1.64;
              const py = 6 + parent.y * 0.84;
              const nx = 8 + node.x * 1.64;
              const ny = 6 + node.y * 0.84;
              return (
                <line
                  key={`edge-${node.id}`}
                  x1={px}
                  y1={py}
                  x2={nx}
                  y2={ny}
                  stroke={unlocked ? '#d9b468' : '#30384b'}
                  strokeWidth={unlocked ? 0.65 : 0.4}
                  strokeDasharray={node.id === 'chaos-inoculation' ? '1.8 1.2' : undefined}
                />
              );
            })}

            {/* Clickable Nodes */}
            {PASSIVE_TREE_NODES.map((node) => {
              const active = node.id === selected.id;
              const unlocked = characterLevel + 10 >= node.points;
              const col = getColor(node);
              const nx = 8 + node.x * 1.64;
              const ny = 6 + node.y * 0.84;
              const placeAbove =
                node.id === 'practiced-signs' ||
                node.id === 'potent-incantation' ||
                node.id === 'open-mind' ||
                node.id === 'stormcharged' ||
                node.id === 'branching-bolts' ||
                node.id === 'raw-power';
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedId(node.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.name} — ${node.stage}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                >
                  <circle
                    cx={nx}
                    cy={ny}
                    r={active ? 4.2 : 3.1}
                    fill={active ? '#242a39' : '#141821'}
                    stroke={active ? '#ffffff' : unlocked ? col : '#4a5368'}
                    strokeWidth={active ? 0.85 : 0.55}
                  />
                  <circle
                    cx={nx}
                    cy={ny}
                    r={active ? 1.5 : 1.15}
                    fill={unlocked ? col : '#566078'}
                  />
                  <text
                    x={nx}
                    y={placeAbove ? ny - 6.0 : ny + 7.0}
                    textAnchor="middle"
                    fill={active ? '#f2efe9' : '#c8cedb'}
                    fontSize="2.55"
                    fontWeight={active ? 700 : 500}
                  >
                    {node.name}
                  </text>
                  <text
                    x={nx}
                    y={placeAbove ? ny + 6.0 : ny - 5.0}
                    textAnchor="middle"
                    fill="#7c8599"
                    fontSize="2.0"
                  >
                    {node.points} pkt
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Inspector */}
        <div className="lg:col-span-4 bg-[#141821] border border-[#2a3142] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#1b202d] border border-[#2f384e] shrink-0">
                <PoE2EntityIcon kind={getNodeIcon(selected)} size={32} />
              </div>
              <div>
                <div className="text-xs text-[#a6aec0] flex items-center gap-2">
                  <span>{selected.stage}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{selected.points} pkt drzewa</span>
                </div>
                <h3 className="font-display text-2xl text-[#d9b468] leading-tight">{selected.name}</h3>
              </div>
            </div>
            <p className="text-sm text-[#e6e2d8] leading-relaxed">
              <RichPoEText text={selected.effect} />
            </p>
            <div className="pt-3 border-t border-[#2a3142]">
              <div className="text-xs text-[#a6aec0] mb-1">Wpływ na statystyki</div>
              <div className="font-mono-num text-sm text-[#f2efe9]">
                <RichPoEText text={selected.statBoost} />
              </div>
            </div>
            {selected.id === 'chaos-inoculation' && (
              <div className="p-3 bg-[#241b1e] border border-[#5c363e] rounded-lg text-xs text-[#f2c4c4] leading-relaxed">
                Ostrzeżenie: przejdź na Chaos Inoculation dopiero przy Energy Shield ≥ 3200 i wymaksowanych odpornościach żywiołów.
              </div>
            )}
          </div>

          <div className="space-y-2">
            {findEncyclopediaEntry(selected.name) && (
              <button
                type="button"
                onClick={() => openEntry(selected.name)}
                className="w-full px-4 py-2 text-xs font-medium border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] transition-colors cursor-pointer"
              >
                Pokaż pełny opis i statystyki
              </button>
            )}
            {onSelectApplyBonus && (
              <button
                type="button"
                onClick={() => onSelectApplyBonus(selected)}
                className="w-full px-4 py-2.5 text-sm font-medium bg-[#d9b468] text-[#0d0f14] rounded-lg hover:bg-[#e7c782] transition-colors cursor-pointer"
              >
                Przetestuj wpływ na Arenie 3D
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reference Table */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[600px]">
          <thead className="bg-[#1b202c] text-[#d9b468] text-xs">
            <tr>
              <th className="py-3 px-4 font-semibold">Węzeł</th>
              <th className="py-3 px-4 font-semibold">Etap</th>
              <th className="py-3 px-4 font-semibold text-right">Próg pkt</th>
              <th className="py-3 px-4 font-semibold">Działanie</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222838]">
            {PASSIVE_TREE_NODES.map((n) => (
              <tr
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className={`cursor-pointer transition-colors hover:bg-[#1c2230] ${
                  selected.id === n.id ? 'bg-[#1e2433]' : ''
                }`}
              >
                <td className="py-3 px-4 font-medium text-[#f2efe9]">
                  <span className="inline-flex items-center gap-2">
                    <PoE2EntityIcon kind={getNodeIcon(n)} size={18} />
                    {n.name}
                  </span>
                </td>
                <td className="py-3 px-4 text-[#a6aec0]">{n.stage}</td>
                <td className="py-3 px-4 text-right font-mono-num text-[#d9b468]">{n.points}</td>
                <td className="py-3 px-4 text-[#cdd3df]">
                  <RichPoEText text={n.effect} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
