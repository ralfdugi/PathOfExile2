import React, { useMemo } from 'react';
import { ArrowRightLeft, Camera, Trash2 } from 'lucide-react';
import {
  computeABDiffs,
  type BuildSnapshotAB,
} from '../lib/poe2Defense';
import { calculatePoE2Dps, DEFAULT_GEAR_BY_STAGE } from '../lib/poe2Math';
import { createSnapshotFromState } from '../lib/poe2Defense';
import { findPoE2Class } from '../data/poe2Classes';

interface Props {
  slotA: BuildSnapshotAB | null;
  slotB: BuildSnapshotAB | null;
  currentSnapshot: BuildSnapshotAB;
  onSetSlotA: (snap: BuildSnapshotAB | null) => void;
  onSetSlotB: (snap: BuildSnapshotAB | null) => void;
  onSwap: () => void;
}

export const CompareABSection: React.FC<Props> = ({
  slotA,
  slotB,
  currentSnapshot,
  onSetSlotA,
  onSetSlotB,
  onSwap,
}) => {
  const diffs = useMemo(() => {
    if (!slotA || !slotB) return [];
    return computeABDiffs(slotA, slotB);
  }, [slotA, slotB]);

  const loadPreset = (slot: 'A' | 'B', stage: 'early' | 'mid' | 'endgame') => {
    const g = DEFAULT_GEAR_BY_STAGE[stage];
    const d = calculatePoE2Dps('spark', g);
    const label = stage === 'early' ? 'Preset Akt 1 (poz. 14)' : stage === 'mid' ? 'Preset Midgame (poz. 45)' : 'Preset Endgame CI (poz. 85)';
    const snap = createSnapshotFromState(label, 'sorceress', 'stormweaver', 'lightning', 'spark', g, d);
    if (slot === 'A') onSetSlotA(snap);
    else onSetSlotB(snap);
  };

  const renderSlotCard = (title: string, accent: string, slot: BuildSnapshotAB | null, which: 'A' | 'B') => (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>
          {title}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (which === 'A' ? onSetSlotA(currentSnapshot) : onSetSlotB(currentSnapshot))}
            className="px-2.5 py-1 text-[11px] font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-md hover:border-[#6ec4f2] flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Camera className="w-3 h-3" />
            Zapisz obecny
          </button>
          {slot && (
            <button
              type="button"
              onClick={() => (which === 'A' ? onSetSlotA(null) : onSetSlotB(null))}
              aria-label={`Wyczyść ${title}`}
              className="p-1 text-[#7f90b3] hover:text-[#e17c7c] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {slot ? (
        <div className="space-y-3">
          <div>
            <div className="font-display text-lg text-[#eef2f9]">{slot.label}</div>
            <div className="text-xs text-[#90a1c4]">
              {findPoE2Class(slot.classId).name} · poz. {slot.level} · {slot.skillId} · zapis {slot.savedAt}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono-num text-xs">
            <div className="bg-[#0d121f] border border-[#1f2c45] rounded-lg p-2.5">
              <div className="text-[10px] text-[#7f90b3]">DPS</div>
              <div className="text-sm font-semibold text-[#e8d474]">{slot.dps.toLocaleString('pl-PL')}</div>
            </div>
            <div className="bg-[#0d121f] border border-[#1f2c45] rounded-lg p-2.5">
              <div className="text-[10px] text-[#7f90b3]">Phys EHP</div>
              <div className="text-sm font-semibold text-[#eef2f9]">{slot.physEhp.toLocaleString('pl-PL')}</div>
            </div>
            <div className="bg-[#0d121f] border border-[#1f2c45] rounded-lg p-2.5">
              <div className="text-[10px] text-[#7f90b3]">ES / Life</div>
              <div className="text-sm font-semibold text-[#6ec4f2]">{slot.energyShield}/{slot.life}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-6 text-center space-y-3">
          <p className="text-xs text-[#7f90b3]">Slot jest pusty. Zapisz aktualny stan lub wczytaj szybki preset:</p>
          <div className="flex flex-wrap justify-center gap-1.5">
            <button type="button" onClick={() => loadPreset(which, 'early')} className="px-2.5 py-1 text-[11px] bg-[#141d31] border border-[#1f2c45] text-[#cfd8eb] rounded hover:border-[#6ec4f2] cursor-pointer">Akt 1</button>
            <button type="button" onClick={() => loadPreset(which, 'mid')} className="px-2.5 py-1 text-[11px] bg-[#141d31] border border-[#1f2c45] text-[#cfd8eb] rounded hover:border-[#6ec4f2] cursor-pointer">Midgame</button>
            <button type="button" onClick={() => loadPreset(which, 'endgame')} className="px-2.5 py-1 text-[11px] bg-[#141d31] border border-[#1f2c45] text-[#cfd8eb] rounded hover:border-[#6ec4f2] cursor-pointer">Endgame CI</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Analiza różnic · Baza vs Kandydat</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Porównywarka Buildu A / B</h2>
        </div>
        <button
          type="button"
          onClick={onSwap}
          disabled={!slotA && !slotB}
          className="px-3.5 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer self-start"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-[#6ec4f2]" />
          Zamień A ⇄ B
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderSlotCard('Slot A · Baza odniesienia', '#6ec4f2', slotA, 'A')}
        {renderSlotCard('Slot B · Kandydat / Zmiana', '#e8d474', slotB, 'B')}
      </div>

      {slotA && slotB ? (
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1f2c45] flex items-center justify-between">
            <h3 className="font-display text-base text-[#eef2f9]">Tabela różnic (B względem A)</h3>
            <span className="text-[11px] text-[#7f90b3]">Zielony = zysk · Czerwony = spadek</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1f2c45] text-[#7f90b3]">
                  <th className="text-left py-2.5 px-5 font-medium">Parametr</th>
                  <th className="text-right py-2.5 px-4 font-medium">Slot A</th>
                  <th className="text-right py-2.5 px-4 font-medium">Slot B</th>
                  <th className="text-right py-2.5 px-4 font-medium">Δ</th>
                  <th className="text-right py-2.5 px-5 font-medium">Δ%</th>
                </tr>
              </thead>
              <tbody className="font-mono-num">
                {diffs.map((row) => {
                  const isBetter = row.lowerIsBetter ? row.delta < 0 : row.delta > 0;
                  const isWorse = row.lowerIsBetter ? row.delta > 0 : row.delta < 0;
                  const colorClass = row.delta === 0 ? 'text-[#90a1c4]' : isBetter ? 'text-[#7ec296]' : isWorse ? 'text-[#e17c7c]' : 'text-[#90a1c4]';
                  const fmt = (v: number) =>
                    row.infiniteChaos && v >= 999999 ? 'Odporny (CI)' : `${v.toLocaleString('pl-PL')}${row.unit ?? ''}`;
                  return (
                    <tr key={row.key} className="border-b border-[#172136] last:border-b-0 hover:bg-[#141d31]/60">
                      <td className="py-2.5 px-5 text-[#e6edf8] font-sans font-medium">{row.label}</td>
                      <td className="py-2.5 px-4 text-right text-[#9fb0d1]">{fmt(row.aVal)}</td>
                      <td className="py-2.5 px-4 text-right text-[#eef2f9] font-semibold">{fmt(row.bVal)}</td>
                      <td className={`py-2.5 px-4 text-right font-semibold ${colorClass}`}>
                        {row.infiniteChaos ? '—' : `${row.delta > 0 ? '+' : ''}${row.delta.toLocaleString('pl-PL')}${row.unit ?? ''}`}
                      </td>
                      <td className={`py-2.5 px-5 text-right font-semibold ${colorClass}`}>
                        {row.infiniteChaos ? 'CI' : `${row.deltaPct > 0 ? '+' : ''}${row.deltaPct}%`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-[#0d121f] border border-dashed border-[#2c3f63] rounded-xl p-8 text-center text-xs text-[#90a1c4]">
          Wypełnij oba sloty (A i B), aby zobaczyć pełną tabelę różnic DPS, EHP, Crit, odporności oraz kosztów many.
        </div>
      )}
    </div>
  );
};
