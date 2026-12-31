import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, GitCompare, Save, Swords } from 'lucide-react';
import { POE2_CLASSES, findPoE2Ascendancy, findPoE2Class } from '../data/poe2Classes';
import {
  calculatePoE2Dps,
  SIM_SKILLS,
  type BuildRoute,
  type GearAndPassiveState,
} from '../lib/poe2Math';
import {
  calculateDefenseEhp,
  createDefenseFromGear,
  createSnapshotFromState,
  type BuildSnapshotAB,
} from '../lib/poe2Defense';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import type { PageId } from './AppSidebar';

interface Props {
  selectedClassId: string;
  selectedAscendancyId: string;
  activeRoute: BuildRoute;
  skillId: string;
  gearState: GearAndPassiveState;
  onSelectClass: (classId: string, ascId: string) => void;
  onSelectRoute: (r: BuildRoute) => void;
  onSelectSkill: (id: string) => void;
  onChangeGearState: (next: GearAndPassiveState) => void;
  onSaveBuild: (name: string, notes: string) => Promise<void>;
  onSendToCompare: (slot: 'A' | 'B', snap: BuildSnapshotAB) => void;
  onNavigate: (page: PageId) => void;
}

const STEPS = [
  { id: 1, title: 'Klasa i żywioł' },
  { id: 2, title: 'Główne zaklęcie' },
  { id: 3, title: 'Statystyki i Spirit' },
  { id: 4, title: 'Cel i zapis' },
];

export const BuildCreatorSection: React.FC<Props> = ({
  selectedClassId,
  selectedAscendancyId,
  activeRoute,
  skillId,
  gearState,
  onSelectClass,
  onSelectRoute,
  onSelectSkill,
  onChangeGearState,
  onSaveBuild,
  onSendToCompare,
  onNavigate,
}) => {
  const [step, setStep] = useState(1);
  const [buildName, setBuildName] = useState('Mój Build Endgame');
  const [buildGoal, setBuildGoal] = useState<'campaign' | 'mapping' | 'bossing' | 'ci'>('mapping');
  const [buildNotes, setBuildNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const cls = useMemo(() => findPoE2Class(selectedClassId), [selectedClassId]);
  const asc = useMemo(() => findPoE2Ascendancy(cls, selectedAscendancyId), [cls, selectedAscendancyId]);
  const dps = useMemo(() => calculatePoE2Dps(skillId, gearState), [skillId, gearState]);
  const def = useMemo(() => calculateDefenseEhp(createDefenseFromGear(gearState)), [gearState]);
  const activeSkill = SIM_SKILLS.find((s) => s.id === skillId) ?? SIM_SKILLS[0];

  const applyGoalPreset = (goal: typeof buildGoal) => {
    setBuildGoal(goal);
    if (goal === 'campaign') {
      onChangeGearState({ ...gearState, characterLevel: 38, spellLevels: 3, spellDamagePct: 145, castSpeedPct: 32, life: 880, energyShield: 620, fireRes: 55, coldRes: 50, lightningRes: 58, spirit: 60 });
    } else if (goal === 'mapping') {
      onChangeGearState({ ...gearState, characterLevel: 72, spellLevels: 5, spellDamagePct: 260, castSpeedPct: 62, life: 1250, energyShield: 2400, fireRes: 75, coldRes: 75, lightningRes: 75, spirit: 130 });
    } else if (goal === 'bossing') {
      onChangeGearState({ ...gearState, characterLevel: 85, spellLevels: 7, spellDamagePct: 330, castSpeedPct: 70, penetrationPct: 42, critChancePct: 190, hasFrostBombExposure: true, hasElementalWeakness: true, hasSigilOfPower: true, hasStormbreaker: true });
    } else {
      onChangeGearState({ ...gearState, characterLevel: 88, spellLevels: 7, spellDamagePct: 360, castSpeedPct: 78, life: 1, energyShield: 4800, fireRes: 75, coldRes: 75, lightningRes: 75, spirit: 165, hasStormbreaker: true });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveBuild(
        buildName.trim() || `${cls.name} · ${activeSkill.name}`,
        `Cel: ${buildGoal}. ${buildNotes}`.trim()
      );
    } finally {
      setSaving(false);
    }
  };

  const pushSnapshot = (slot: 'A' | 'B') => {
    const snap = createSnapshotFromState(
      buildName.trim() || `${cls.name} · ${activeSkill.name}`,
      selectedClassId,
      selectedAscendancyId,
      activeRoute,
      skillId,
      gearState,
      dps,
      def
    );
    onSendToCompare(slot, snap);
  };

  return (
    <div className="space-y-6 animate-panel">
      <div>
        <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Narzędzie planowania · 4 kroki</p>
        <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Kreator Buildu krok po kroku</h2>
        <p className="text-sm text-[#90a1c4] mt-1 max-w-2xl">
          Skonfiguruj postać od podstaw, podejrzyj realny DPS i EHP, a następnie zapisz wynik do biblioteki, porównywarki A/B lub uruchom go na Arenie 3D.
        </p>
      </div>

      {/* Step Indicator Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const isCurrent = s.id === step;
          const isDone = s.id < step;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                isCurrent
                  ? 'bg-[#17233b] border-[#6ec4f2] text-[#eef2f9]'
                  : isDone
                    ? 'bg-[#10192b] border-[#2c466e] text-[#9fb0d1]'
                    : 'bg-[#0d121f] border-[#1f2c45] text-[#7f90b3] hover:border-[#2c3f63]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono-num font-semibold shrink-0 ${
                  isCurrent
                    ? 'bg-[#6ec4f2] text-[#090d16]'
                    : isDone
                      ? 'bg-[#7ec296]/20 text-[#7ec296]'
                      : 'bg-[#141d31] text-[#7f90b3]'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : s.id}
              </span>
              <span className="text-xs font-medium truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Wizard Card */}
        <div className="lg:col-span-8 bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg text-[#eef2f9]">1. Wybierz klasę i podklasę</h3>
                <p className="text-xs text-[#90a1c4] mt-0.5">Wyświetlane są wszystkie klasy Path of Exile 2 wraz z polskimi tłumaczeniami.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {POE2_CLASSES.map((c) => {
                  const selected = c.id === cls.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectClass(c.id, c.ascendancies[0]?.id ?? '')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#17233b] border-[#6ec4f2]'
                          : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <svg width="20" height="20" viewBox="0 0 24 24" className="shrink-0" dangerouslySetInnerHTML={{ __html: c.iconSvgInner }} />
                        <span className="text-xs font-semibold text-[#eef2f9] truncate">{c.name}</span>
                      </div>
                      <div className="text-[11px] text-[#7f90b3] mt-1 truncate">{c.plName}</div>
                    </button>
                  );
                })}
              </div>

              {cls.ascendancies.length > 0 && (
                <div className="pt-4 border-t border-[#1f2c45] space-y-2.5">
                  <div className="text-xs font-medium text-[#6ec4f2]">Podklasa (Ascendancy) dla {cls.name}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {cls.ascendancies.map((a) => {
                      const active = asc?.id === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onSelectClass(cls.id, a.id)}
                          className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#17233b] border-[#e8d474]'
                              : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                          }`}
                        >
                          <div className="text-xs font-semibold text-[#eef2f9]">{a.name}</div>
                          <div className="text-[11px] text-[#90a1c4]">{a.plName}</div>
                          <div className="text-[10px] text-[#64789e] mt-1">{a.playstyle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#1f2c45] space-y-2.5">
                <div className="text-xs font-medium text-[#6ec4f2]">Dominujący żywioł / ścieżka</div>
                <div className="flex flex-wrap gap-2">
                  {([
                    { id: 'lightning', label: 'Lightning (Błyskawice)' },
                    { id: 'cold', label: 'Cold (Lód)' },
                    { id: 'fire', label: 'Fire (Ogień)' },
                  ] as Array<{ id: BuildRoute; label: string }>).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectRoute(r.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                        activeRoute === r.id
                          ? 'bg-[#6ec4f2] text-[#090d16] border-[#6ec4f2]'
                          : 'bg-[#0d121f] text-[#cfd8eb] border-[#1f2c45] hover:border-[#2c3f63]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg text-[#eef2f9]">2. Główne zaklęcie i synergie</h3>
                <p className="text-xs text-[#90a1c4] mt-0.5">Wybierz umiejętność, wokół której zbudujesz rotację oraz aktywne efekty pomocnicze.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SIM_SKILLS.map((sk) => {
                  const selected = sk.id === skillId;
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => onSelectSkill(sk.id)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#17233b] border-[#6ec4f2]'
                          : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                      }`}
                    >
                      <PoE2EntityIcon kind={sk.id as PoE2IconKind} size={28} animated={selected} />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#eef2f9]">{sk.name}</div>
                        <div className="text-[11px] text-[#90a1c4]">{sk.plName} · Crit {sk.baseCritPct}% · {sk.baseCastTime}s</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#1f2c45] space-y-2.5">
                <div className="text-xs font-medium text-[#6ec4f2]">Aktywne wsparcia i debuffy w rotacji</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {([
                    { k: 'hasFlameWall', label: 'Flame Wall (dodaje obrażenia ognia)' },
                    { k: 'hasOrbOfStorms', label: 'Orb of Storms (dodatkowe pioruny)' },
                    { k: 'hasFrostBombExposure', label: 'Frost Bomb (-20% Res)' },
                    { k: 'hasElementalWeakness', label: 'Elemental Weakness (-24% Res)' },
                    { k: 'hasEmpoweringInfusion', label: 'Empowering Infusions (+35% / More)' },
                    { k: 'hasSigilOfPower', label: 'Sigil of Power (+40% Spell)' },
                    { k: 'hasStormbreaker', label: 'Stormbreaker (+24% More)' },
                  ] as const).map((item) => (
                    <label
                      key={item.k}
                      className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0d121f] border border-[#1f2c45] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={gearState[item.k]}
                        onChange={(e) => onChangeGearState({ ...gearState, [item.k]: e.target.checked })}
                        className="accent-[#6ec4f2]"
                      />
                      <span className="text-[#cfd8eb]">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg text-[#eef2f9]">3. Priorytety statystyk, obrona i Spirit</h3>
                <p className="text-xs text-[#90a1c4] mt-0.5">Dostosuj założenia docelowego ekwipunku — wynik DPS i EHP aktualizuje się na żywo.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {([
                  { label: 'Poziom postaci', key: 'characterLevel', min: 5, max: 95, step: 1, suffix: '' },
                  { label: '+Poziomy zaklęć', key: 'spellLevels', min: 0, max: 12, step: 1, suffix: '' },
                  { label: 'Increased Spell Damage', key: 'spellDamagePct', min: 0, max: 600, step: 5, suffix: '%' },
                  { label: 'Cast Speed', key: 'castSpeedPct', min: 0, max: 160, step: 2, suffix: '%' },
                  { label: 'Penetracja żywiołów', key: 'penetrationPct', min: 0, max: 80, step: 1, suffix: '%' },
                  { label: 'Spirit (rezerwacja aur)', key: 'spirit', min: 0, max: 250, step: 5, suffix: '' },
                  { label: 'Energy Shield', key: 'energyShield', min: 0, max: 8000, step: 100, suffix: '' },
                  { label: 'Life', key: 'life', min: 1, max: 4500, step: 50, suffix: '' },
                ] as const).map((s) => (
                  <label key={s.key} className="block space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#90a1c4]">{s.label}</span>
                      <span className="font-mono-num text-[#6ec4f2] font-medium">
                        {gearState[s.key]}{s.suffix}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={s.step}
                      value={gearState[s.key]}
                      onChange={(e) => onChangeGearState({ ...gearState, [s.key]: Number(e.target.value) })}
                      className="w-full accent-[#6ec4f2] cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg text-[#eef2f9]">4. Cel endgame, nazwa i zapis</h3>
                <p className="text-xs text-[#90a1c4] mt-0.5">Wybierz profil docelowy (opcjonalnie zastosuje sugerowane wartości) i zapisz build.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([
                  { id: 'campaign', label: 'Kampania' },
                  { id: 'mapping', label: 'Mapy T1–T15' },
                  { id: 'bossing', label: 'Bossing' },
                  { id: 'ci', label: 'Endgame CI' },
                ] as const).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => applyGoalPreset(g.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                      buildGoal === g.id
                        ? 'bg-[#6ec4f2] text-[#090d16] border-[#6ec4f2]'
                        : 'bg-[#0d121f] text-[#cfd8eb] border-[#1f2c45] hover:border-[#2c3f63]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs text-[#90a1c4]">Nazwa buildu</span>
                  <input
                    type="text"
                    value={buildName}
                    onChange={(e) => setBuildName(e.target.value)}
                    maxLength={80}
                    className="w-full bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3 py-2 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-[#90a1c4]">Notatki taktyczne</span>
                  <textarea
                    rows={3}
                    value={buildNotes}
                    onChange={(e) => setBuildNotes(e.target.value)}
                    placeholder="np. Przejście na CI po zdobyciu 3 500 ES i charmów na Freeze/Stun..."
                    className="w-full bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3 py-2 text-xs text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="px-4 py-2 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Zapisywanie...' : 'Zapisz w bibliotece'}
                </button>
                <button
                  type="button"
                  onClick={() => pushSnapshot('A')}
                  className="px-3.5 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] flex items-center gap-1.5 cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5 text-[#6ec4f2]" />
                  Wyślij jako Slot A
                </button>
                <button
                  type="button"
                  onClick={() => pushSnapshot('B')}
                  className="px-3.5 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#e8d474] flex items-center gap-1.5 cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5 text-[#e8d474]" />
                  Wyślij jako Slot B
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('arena')}
                  className="px-3.5 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] flex items-center gap-1.5 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5 text-[#ee8450]" />
                  Testuj na Arenie 3D
                </button>
              </div>
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="pt-4 border-t border-[#1f2c45] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-3.5 py-2 text-xs font-medium border border-[#2c3f63] text-[#cfd8eb] rounded-lg hover:border-[#6ec4f2] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Wstecz
            </button>
            <button
              type="button"
              disabled={step === 4}
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="px-4 py-2 text-xs font-semibold bg-[#17233b] border border-[#6ec4f2] text-[#6ec4f2] rounded-lg hover:bg-[#1e2e4d] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              Dalej
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Preview Summary Column */}
        <aside className="lg:col-span-4 bg-[#0d121f] border border-[#1f2c45] rounded-xl p-5 space-y-4">
          <div className="text-xs text-[#6ec4f2] font-medium">Podgląd na żywo</div>
          <div className="space-y-1">
            <div className="font-display text-lg text-[#eef2f9]">{buildName || 'Nowy build'}</div>
            <div className="text-xs text-[#90a1c4]">
              {cls.name} ({cls.plName}){asc ? ` · ${asc.name}` : ''}
            </div>
            <div className="text-xs text-[#7f90b3] flex items-center gap-1.5 pt-1">
              <PoE2EntityIcon kind={activeSkill.id as PoE2IconKind} size={16} />
              <span>{activeSkill.name} ({activeSkill.plName})</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="bg-[#101727] border border-[#1f2c45] rounded-lg p-3">
              <div className="text-[11px] text-[#7f90b3]">Szac. DPS</div>
              <div className="font-mono-num text-lg font-semibold text-[#e8d474]">
                {dps.totalDps.toLocaleString('pl-PL')}
              </div>
            </div>
            <div className="bg-[#101727] border border-[#1f2c45] rounded-lg p-3">
              <div className="text-[11px] text-[#7f90b3]">Ogólne EHP</div>
              <div className="font-mono-num text-lg font-semibold text-[#7ec296]">
                {def.overallEhp.toLocaleString('pl-PL')}
              </div>
            </div>
            <div className="bg-[#101727] border border-[#1f2c45] rounded-lg p-3">
              <div className="text-[11px] text-[#7f90b3]">Crit / Casts</div>
              <div className="font-mono-num text-sm font-medium text-[#eef2f9]">
                {dps.effectiveCritChance}% · {dps.castsPerSec}/s
              </div>
            </div>
            <div className="bg-[#101727] border border-[#1f2c45] rounded-lg p-3">
              <div className="text-[11px] text-[#7f90b3]">Gotowość CI</div>
              <div className={`font-mono-num text-sm font-medium ${def.ciReady ? 'text-[#7ec296]' : 'text-[#e09f5a]'}`}>
                {def.ciReadinessScore}% ({def.ciReady ? 'OK' : 'Braki'})
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
