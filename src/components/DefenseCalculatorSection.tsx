import React, { useMemo } from 'react';
import { CheckCircle2, AlertTriangle, Shield } from 'lucide-react';
import {
  calculateDefenseEhp,
  type DefenseInput,
} from '../lib/poe2Defense';
import { RichPoEText } from './EntityInspector';

interface Props {
  defense: DefenseInput;
  onChangeDefense: (next: DefenseInput) => void;
  onApplyCiToBuild?: () => void;
}

export const DefenseCalculatorSection: React.FC<Props> = ({
  defense,
  onChangeDefense,
  onApplyCiToBuild,
}) => {
  const result = useMemo(() => calculateDefenseEhp(defense), [defense]);

  const setField = <K extends keyof DefenseInput>(key: K, val: DefenseInput[K]) => {
    onChangeDefense({ ...defense, [key]: val });
  };

  const hitRows = [
    { label: 'Physical (Fizyczne)', maxHit: result.maxHitPhysical, ehp: result.ehpPhysical, color: '#cfd8eb', res: `${result.armourPhysReductionPct}% mit.` },
    { label: 'Fire (Ogień)', maxHit: result.maxHitFire, ehp: Math.round(result.maxHitFire * Math.min(4.2, 1 / Math.max(0.2, (1 - result.effectiveBlockPct / 100) * (1 - result.evasionChancePct / 100)))), color: '#ee8450', res: `${result.effectiveFireRes}%` },
    { label: 'Cold (Zimno)', maxHit: result.maxHitCold, ehp: Math.round(result.maxHitCold * Math.min(4.2, 1 / Math.max(0.2, (1 - result.effectiveBlockPct / 100) * (1 - result.evasionChancePct / 100)))), color: '#7ad4ea', res: `${result.effectiveColdRes}%` },
    { label: 'Lightning (Błyskawice)', maxHit: result.maxHitLightning, ehp: Math.round(result.maxHitLightning * Math.min(4.2, 1 / Math.max(0.2, (1 - result.effectiveBlockPct / 100) * (1 - result.evasionChancePct / 100)))), color: '#e8d474', res: `${result.effectiveLightningRes}%` },
    { label: 'Chaos', maxHit: result.maxHitChaos, ehp: result.ehpChaos, color: '#c78ef5', res: defense.isChaosInoculation ? 'ODPORNY (CI)' : `${result.effectiveChaosRes}%` },
  ];

  const maxBar = Math.max(
    1,
    ...hitRows.filter((r) => r.ehp < 999999).map((r) => r.ehp),
    result.overallEhp
  );

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Kalkulator przeżywalności · EHP & Max Hit</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Obrona, Odporności i Gotowość pod CI</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {([
            { label: 'Akt 1 (0%)', val: 0 },
            { label: 'Mid (-30%)', val: -30 },
            { label: 'Endgame (-60%)', val: -60 },
          ]).map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setField('resPenalty', p.val)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                defense.resPenalty === p.val
                  ? 'bg-[#6ec4f2] text-[#090d16] border-[#6ec4f2]'
                  : 'bg-[#141d31] text-[#cfd8eb] border-[#1f2c45] hover:border-[#2c3f63]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4">
          <div className="text-xs text-[#90a1c4]">Efektywna pula (EHP śr.)</div>
          <div className="font-mono-num text-2xl font-semibold text-[#7ec296] mt-1">
            {result.overallEhp.toLocaleString('pl-PL')}
          </div>
          <div className="text-[11px] text-[#7f90b3] mt-0.5 font-mono-num">
            Surowe HP+ES: {result.effectiveLifePool.toLocaleString('pl-PL')}
          </div>
        </div>
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4">
          <div className="text-xs text-[#90a1c4]">Brak do capa ({defense.maxElemRes}%)</div>
          <div className={`font-mono-num text-2xl font-semibold mt-1 ${result.resCapMissingTotal === 0 ? 'text-[#7ec296]' : 'text-[#e17c7c]'}`}>
            {result.resCapMissingTotal}%
          </div>
          <div className="text-[11px] text-[#7f90b3] mt-0.5 font-mono-num">
            F {result.effectiveFireRes}% · C {result.effectiveColdRes}% · L {result.effectiveLightningRes}%
          </div>
        </div>
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4">
          <div className="text-xs text-[#90a1c4]">Mitigacja & Uniki</div>
          <div className="font-mono-num text-2xl font-semibold text-[#eef2f9] mt-1">
            {result.evasionChancePct}% / {result.effectiveBlockPct}%
          </div>
          <div className="text-[11px] text-[#7f90b3] mt-0.5 font-mono-num">
            Armour PDR: {result.armourPhysReductionPct}% (hit {defense.enemyHitSize})
          </div>
        </div>
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4">
          <div className="text-xs text-[#90a1c4]">Werdykt pod Chaos Inoculation</div>
          <div className={`font-mono-num text-2xl font-semibold mt-1 ${result.ciReady ? 'text-[#c78ef5]' : 'text-[#e09f5a]'}`}>
            {result.ciReadinessScore}%
          </div>
          <div className="text-[11px] text-[#7f90b3] mt-0.5">
            {result.ciReady ? 'Gotowe do bezpiecznego przejścia' : 'Wymaga wzmocnienia obrony'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Input Sliders */}
        <div className="lg:col-span-7 bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg text-[#eef2f9]">Parametry obronne</h3>
            <label className="flex items-center gap-2 text-xs text-[#c78ef5] cursor-pointer">
              <input
                type="checkbox"
                checked={defense.isChaosInoculation}
                onChange={(e) => setField('isChaosInoculation', e.target.checked)}
                className="accent-[#c78ef5]"
              />
              <RichPoEText text="Chaos Inoculation (Life = 1)" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {([
              { label: 'Life', key: 'life', min: 1, max: 5000, step: 50, suffix: '' },
              { label: 'Energy Shield', key: 'energyShield', min: 0, max: 10000, step: 100, suffix: '' },
              { label: 'Mana', key: 'mana', min: 0, max: 5000, step: 50, suffix: '' },
              { label: 'Mind over Matter (%)', key: 'momPct', min: 0, max: 50, step: 5, suffix: '%' },
              { label: 'Armour', key: 'armour', min: 0, max: 18000, step: 200, suffix: '' },
              { label: 'Evasion Rating', key: 'evasion', min: 0, max: 18000, step: 200, suffix: '' },
              { label: 'Block Chance (%)', key: 'blockPct', min: 0, max: 75, step: 1, suffix: '%' },
              { label: 'Rozmiar ciosu wroga', key: 'enemyHitSize', min: 500, max: 8000, step: 100, suffix: '' },
              { label: 'Fire Res (surowa)', key: 'fireRes', min: 0, max: 165, step: 1, suffix: '%' },
              { label: 'Cold Res (surowa)', key: 'coldRes', min: 0, max: 165, step: 1, suffix: '%' },
              { label: 'Lightning Res (surowa)', key: 'lightningRes', min: 0, max: 165, step: 1, suffix: '%' },
              { label: 'Chaos Res (surowa)', key: 'chaosRes', min: -20, max: 105, step: 1, suffix: '%' },
            ] as const).map((s) => (
              <label key={s.key} className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#90a1c4]">{s.label}</span>
                  <span className="font-mono-num text-[#6ec4f2] font-medium">
                    {defense[s.key]}{s.suffix}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  disabled={s.key === 'life' && defense.isChaosInoculation}
                  value={defense[s.key]}
                  onChange={(e) => setField(s.key, Number(e.target.value))}
                  className="w-full accent-[#6ec4f2] cursor-pointer disabled:opacity-40"
                />
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-[#1f2c45] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {([
              { key: 'hasStunMitigation', label: 'Ochrona przed Stun (ES Threshold / Charm)' },
              { key: 'hasFreezeImmunity', label: 'Odporność na Freeze / Chill' },
              { key: 'hasBleedRemoval', label: 'Usuwanie Bleed / Corrupted Blood' },
              { key: 'hasEsRechargeSpeed', label: 'Szybsze odnawianie ES Recharge' },
            ] as const).map((f) => (
              <label key={f.key} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0d121f] border border-[#1f2c45] cursor-pointer">
                <input
                  type="checkbox"
                  checked={defense[f.key]}
                  onChange={(e) => setField(f.key, e.target.checked)}
                  className="accent-[#6ec4f2]"
                />
                <span className="text-[#cfd8eb]">{f.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Right: EHP Bars + CI Gate Checklist */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-4">
            <h3 className="font-display text-lg text-[#eef2f9] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#6ec4f2]" />
              Maksymalny cios i EHP według żywiołu
            </h3>
            <div className="space-y-3">
              {hitRows.map((row) => {
                const isInf = row.ehp >= 999999;
                const pct = isInf ? 100 : Math.min(100, Math.max(8, (row.ehp / maxBar) * 100));
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs gap-2">
                      <span className="text-[#cfd8eb]">{row.label}</span>
                      <span className="font-mono-num text-[#9fb0d1]">
                        {row.res} · MaxHit {isInf ? '∞' : row.maxHit.toLocaleString('pl-PL')}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#17223a] overflow-hidden">
                      <div className="h-full transition-all duration-200" style={{ width: `${pct}%`, backgroundColor: row.color }} />
                    </div>
                    <div className="text-[11px] font-mono-num text-right" style={{ color: row.color }}>
                      EHP: {isInf ? 'Odporność całkowita' : row.ehp.toLocaleString('pl-PL')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base text-[#eef2f9]">Checklista gotowości pod CI</h3>
              <span className={`font-mono-num text-xs font-semibold ${result.ciReady ? 'text-[#7ec296]' : 'text-[#e09f5a]'}`}>
                {result.ciReadinessScore}/100
              </span>
            </div>
            <div className="space-y-2">
              {result.ciChecks.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs ${
                    c.passed
                      ? 'bg-[#0f1d18] border-[#25493a]'
                      : c.critical
                        ? 'bg-[#211417] border-[#4f262d]'
                        : 'bg-[#191712] border-[#3d3420]'
                  }`}
                >
                  {c.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#7ec296] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${c.critical ? 'text-[#e17c7c]' : 'text-[#e09f5a]'}`} />
                  )}
                  <div>
                    <div className="font-medium text-[#eef2f9]">{c.label}</div>
                    <div className="text-[11px] text-[#90a1c4] mt-0.5">{c.detail}</div>
                  </div>
                </div>
              ))}
            </div>
            {result.ciReady && onApplyCiToBuild && (
              <button
                type="button"
                onClick={onApplyCiToBuild}
                className="w-full py-2 text-xs font-semibold bg-[#c78ef5] text-[#090d16] rounded-lg hover:opacity-90 cursor-pointer"
              >
                Zastosuj Chaos Inoculation w aktywnym buildzie
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
