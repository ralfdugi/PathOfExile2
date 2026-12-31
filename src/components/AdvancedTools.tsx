import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Compass,
  ExternalLink,
  Flame,
  Gauge,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  ATLAS_STRATEGIES,
  BOSS_ENCOUNTERS,
  CHASE_UNIQUES,
  ITEM_EVAL_SLOTS,
  POE2_GLOSSARY,
  QUICK_TIPS,
  ROTATION_SIM_STEPS,
  ROUTE_METRICS,
  SPIRIT_BUFFS,
} from '../data/poe2AdvancedData';
import type { BuildRoute } from '../lib/poe2Math';
import { PoE2EntityIcon } from './PoE2Icons';
import { RichPoEText } from './EntityInspector';

const ROUTE_NAMES: Record<BuildRoute, { title: string; color: string }> = {
  lightning: { title: 'Błyskawice / Stormweaver', color: '#e8d474' },
  cold: { title: 'Lód / Comet', color: '#6ec4f2' },
  fire: { title: 'Ogień / Firestorm', color: '#ee8450' },
};

/* --- Home: Cycling Tactical Quick Tip --- */
export const QuickTipBanner: React.FC<{ onGo: (page: string) => void }> = ({ onGo }) => {
  const [idx, setIdx] = useState(0);
  const tip = QUICK_TIPS[idx % QUICK_TIPS.length];

  return (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div className="p-2 rounded-xl bg-[#141d31] border border-[#2c3f63] text-[#e8d474] shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-semibold text-[#e8d474]">Wskazówka taktyczna</span>
            <span className="text-[#4a5c7d]">·</span>
            <span className="text-[#6ec4f2]">{tip.category}</span>
            <span className="font-mono-num text-[#7c8eb3]">
              ({idx + 1}/{QUICK_TIPS.length})
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#cfd8eb] leading-relaxed">
            <RichPoEText text={tip.text} />
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
        <button
          type="button"
          onClick={() => onGo(tip.targetSection)}
          className="px-3 py-1.5 text-xs font-medium text-[#6ec4f2] bg-[#141d31] border border-[#2c3f63] rounded-lg hover:border-[#6ec4f2] cursor-pointer whitespace-nowrap"
        >
          Przejdź →
        </button>
        <button
          type="button"
          onClick={() => setIdx((v) => (v + 1) % QUICK_TIPS.length)}
          aria-label="Następna wskazówka"
          className="px-3 py-1.5 text-xs font-medium text-[#eef2f9] bg-[#141d31] border border-[#2c3f63] rounded-lg hover:border-[#e8d474] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3 h-3" />
          Kolejna
        </button>
      </div>
    </div>
  );
};

/* --- Home: 4 Quick Tools Bento Strip --- */
export const QuickToolsStrip: React.FC<{ onGo: (page: string) => void }> = ({ onGo }) => {
  const tools = [
    {
      title: 'Macierz Tier i porównanie',
      desc: 'Clear speed, boss DPS, przeżywalność i budżet dla 3 ścieżek.',
      icon: Gauge,
      color: '#e8d474',
      target: 'tier',
    },
    {
      title: 'Trener rotacji bossa',
      desc: 'Interaktywne combo krok po kroku z przelicznikiem obrażeń.',
      icon: Swords,
      color: '#6ec4f2',
      target: 'leveling',
    },
    {
      title: 'Kalkulator Spirit & Ocena itemu',
      desc: 'Sprawdź limit Spirit i oceń drop (Staff / Robe / Boots / Amulet).',
      icon: Shield,
      color: '#7ec296',
      target: 'skills',
    },
    {
      title: 'Atlas i glosariusz PoE2',
      desc: 'Strategie farmingu map, unikaty oraz słownik mechanik.',
      icon: Compass,
      color: '#c78ef5',
      target: 'progress',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {tools.map((t) => {
        const Icon = t.icon;
        return (
          <button
            key={t.title}
            type="button"
            onClick={() => onGo(t.target)}
            className="text-left bg-[#101727] border border-[#1f2c45] hover:border-[#6ec4f2] rounded-2xl p-4 flex flex-col justify-between gap-2.5 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className="p-2 rounded-lg bg-[#141d31] border border-[#2c3f63]"
                style={{ color: t.color }}
              >
                <Icon className="w-4 h-4" />
              </div>
              <ChevronRight className="w-4 h-4 text-[#7c8eb3] group-hover:text-[#6ec4f2] transition-colors" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#eef2f9] leading-snug">{t.title}</div>
              <p className="text-xs text-[#90a1c4] mt-1 leading-relaxed">{t.desc}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

/* --- Tier List: Visual Comparison Matrix --- */
export const TierMatrixPanel: React.FC<{ activeRoute: BuildRoute }> = ({ activeRoute }) => {
  const metricLabels: Array<{ key: keyof Pick<typeof ROUTE_METRICS[number], 'clearSpeed' | 'bossDps' | 'survivability' | 'budget' | 'ease'>; label: string }> = [
    { key: 'clearSpeed', label: 'Czyszczenie map' },
    { key: 'bossDps', label: 'Obrażenia bossów' },
    { key: 'survivability', label: 'Przeżywalność' },
    { key: 'budget', label: 'Przyjazny budżet' },
    { key: 'ease', label: 'Łatwość gry' },
  ];

  return (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-5 sm:p-6 space-y-5">
      <div>
        <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Porównanie parametrów</p>
        <h3 className="font-display text-xl text-[#eef2f9]">Macierz ścieżek Czarodziejki (1–10)</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {ROUTE_METRICS.map((m) => {
          const meta = ROUTE_NAMES[m.id];
          const isCurrent = m.id === activeRoute;
          return (
            <div
              key={m.id}
              className={`rounded-xl p-4 bg-[#0c1220] border space-y-3 ${
                isCurrent ? 'border-[#6ec4f2]' : 'border-[#1f2c45]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base text-[#eef2f9]">{meta.title}</span>
                {isCurrent && (
                  <span className="text-[10px] font-medium text-[#6ec4f2] whitespace-nowrap">Aktywna</span>
                )}
              </div>

              <div className="space-y-2.5">
                {metricLabels.map((ml) => {
                  const val = m[ml.key];
                  return (
                    <div key={ml.key} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#90a1c4]">{ml.label}</span>
                        <span className="font-mono-num text-[#eef2f9]">{val}/10</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#17223a] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${val * 10}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2.5 border-t border-[#1a253d] space-y-1 text-[11px]">
                <div className="text-[#cfd8eb]">
                  <span className="text-[#7c8eb3]">Najlepsza pod: </span>
                  {m.bestFor}
                </div>
                <div className="text-[#9ddbff]">
                  <RichPoEText text={m.keySynergy} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* --- Leveling: Interactive Rotation Combo Trainer --- */
export const RotationComboTrainer: React.FC = () => {
  const [activeSteps, setActiveSteps] = useState<string[]>(['orb', 'frost', 'wall', 'main']);

  const multiplier = useMemo(() => {
    return ROTATION_SIM_STEPS.reduce((acc, s) => {
      return activeSteps.includes(s.id) ? acc * (1 + s.multPct / 100) : acc;
    }, 1);
  }, [activeSteps]);

  const toggle = (id: string) => {
    setActiveSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-0.5">Interaktywny symulator</p>
          <h3 className="font-display text-xl text-[#eef2f9]">Trener rotacji bossowej (combo)</h3>
          <p className="text-xs text-[#90a1c4] mt-0.5">
            Klikaj kroki sekwencji, aby zobaczyć szacowany łączny mnożnik okna burstu:
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-[#0c1220] border border-[#2c3f63] text-right">
            <div className="text-[10px] text-[#90a1c4]">Mnożnik sekwencji</div>
            <div className="font-mono-num text-xl font-bold text-[#e8d474]">
              ×{multiplier.toFixed(2)}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setActiveSteps(ROTATION_SIM_STEPS.map((s) => s.id))}
              className="px-2.5 py-1 text-[11px] font-medium bg-[#141d31] border border-[#2c3f63] text-[#6ec4f2] rounded-md hover:border-[#6ec4f2] cursor-pointer whitespace-nowrap"
            >
              Pełne combo
            </button>
            <button
              type="button"
              onClick={() => setActiveSteps([])}
              className="px-2.5 py-1 text-[11px] font-medium bg-[#141d31] border border-[#2c3f63] text-[#90a1c4] rounded-md hover:border-[#e17c7c] cursor-pointer whitespace-nowrap"
            >
              Wyczyść
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {ROTATION_SIM_STEPS.map((step, idx) => {
          const on = activeSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => toggle(step.id)}
              aria-pressed={on}
              style={on ? { borderColor: step.color } : undefined}
              className={`text-left rounded-xl p-3 border transition-all cursor-pointer flex items-start gap-3 ${
                on
                  ? 'bg-[#162138]'
                  : 'bg-[#0c1220] border-[#1f2c45] opacity-75 hover:opacity-100 hover:border-[#2c3f63]'
              }`}
            >
              <div className="p-1.5 rounded-lg bg-[#0d121f] border border-[#2c3f63] shrink-0 mt-0.5">
                <PoE2EntityIcon kind={step.icon} size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono-num text-[#90a1c4]">Krok {idx + 1}</span>
                  <span
                    className="text-[10px] font-mono-num font-semibold"
                    style={{ color: on ? step.color : '#7c8eb3' }}
                  >
                    +{step.multPct}%
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#eef2f9] truncate">{step.name}</div>
                <div className="text-[11px] text-[#9ddbff] leading-tight">{step.plName}</div>
                <div className="text-[10.5px] text-[#90a1c4] mt-0.5 leading-snug">{step.role}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* --- Leveling: Act Boss Tactical Cheat-Sheet --- */
export const BossEncountersPanel: React.FC = () => (
  <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl overflow-hidden">
    <div className="p-5 sm:p-6 border-b border-[#1a253d]">
      <p className="text-xs text-[#6ec4f2] tracking-wide mb-0.5">Taktyka aktów i Atlasu</p>
      <h3 className="font-display text-xl text-[#eef2f9]">Kontry na kluczowych bossów kampanii</h3>
    </div>

    <div className="md:hidden divide-y divide-[#1a253d]">
      {BOSS_ENCOUNTERS.map((b) => (
        <div key={b.boss} className="p-4 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#eef2f9]">{b.boss}</span>
            <span className="font-mono-num text-[#e8d474]">{b.stage}</span>
          </div>
          <div className="text-[#90a1c4]">
            {b.damageType} · <span className="text-[#6ec4f2]">{b.resFocus}</span>
          </div>
          <p className="text-[#cfd8eb] leading-relaxed">
            <RichPoEText text={b.tip} />
          </p>
        </div>
      ))}
    </div>

    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-xs text-left min-w-[660px]">
        <thead className="bg-[#141d31] text-[#6ec4f2]">
          <tr>
            <th className="py-3 px-4 font-semibold">Boss</th>
            <th className="py-3 px-4 font-semibold">Etap</th>
            <th className="py-3 px-4 font-semibold">Typ obrażeń</th>
            <th className="py-3 px-4 font-semibold">Cel obronny</th>
            <th className="py-3 px-4 font-semibold">Wskazówka taktyczna</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1a253d]">
          {BOSS_ENCOUNTERS.map((b) => (
            <tr key={b.boss} className="hover:bg-[#141d31]">
              <td className="py-3 px-4 font-semibold text-[#eef2f9] whitespace-nowrap">{b.boss}</td>
              <td className="py-3 px-4 font-mono-num text-[#e8d474] whitespace-nowrap">{b.stage}</td>
              <td className="py-3 px-4 text-[#90a1c4] whitespace-nowrap">{b.damageType}</td>
              <td className="py-3 px-4 text-[#6ec4f2] whitespace-nowrap">{b.resFocus}</td>
              <td className="py-3 px-4 text-[#cfd8eb] leading-relaxed">
                <RichPoEText text={b.tip} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

/* --- Gear: Spirit Budget Calculator --- */
export const SpiritBudgetCalculator: React.FC = () => {
  const [totalSpirit, setTotalSpirit] = useState(100);
  const [selected, setSelected] = useState<string[]>(
    SPIRIT_BUFFS.filter((b) => b.defaultOn).map((b) => b.id)
  );

  const used = useMemo(
    () => SPIRIT_BUFFS.reduce((sum, b) => (selected.includes(b.id) ? sum + b.cost : sum), 0),
    [selected]
  );
  const remaining = totalSpirit - used;
  const pct = Math.min(100, Math.round((used / Math.max(1, totalSpirit)) * 100));
  const over = remaining < 0;

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-0.5">Planer stałych aur i buffów</p>
          <h3 className="font-display text-xl text-[#eef2f9]">Kalkulator budżetu Spirit</h3>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-[#90a1c4]">Pozostało Spirit</div>
          <div
            className={`font-mono-num text-xl font-bold ${
              over ? 'text-[#e17c7c]' : 'text-[#7ec296]'
            }`}
          >
            {remaining} / {totalSpirit}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#90a1c4]">
          <label htmlFor="spirit-slider">Twój łączny Spirit (questy + sprzęt):</label>
          <span className="font-mono-num text-[#e8d474] font-semibold">{totalSpirit} Spirit</span>
        </div>
        <input
          id="spirit-slider"
          type="range"
          min={60}
          max={240}
          step={5}
          value={totalSpirit}
          onChange={(e) => setTotalSpirit(Number(e.target.value))}
          className="w-full accent-[#6ec4f2]"
        />
        <div className="h-2 w-full bg-[#17223a] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${pct}%`,
              backgroundColor: over ? '#e17c7c' : '#6ec4f2',
            }}
          />
        </div>
        {over && (
          <p className="text-xs text-[#e17c7c]">
            Przekroczono limit Spirit o {Math.abs(remaining)} pkt — wyłącz jedną umiejętność lub dobierz +Spirit na Body Armour / Amulecie.
          </p>
        )}
      </div>

      <div className="space-y-2">
        {SPIRIT_BUFFS.map((b) => {
          const on = selected.includes(b.id);
          return (
            <label
              key={b.id}
              className={`flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                on ? 'bg-[#162138] border-[#6ec4f2]/70' : 'bg-[#0c1220] border-[#1f2c45] hover:border-[#2c3f63]'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(b.id)}
                  className="mt-1 accent-[#6ec4f2] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#eef2f9]">
                    {b.name} <span className="font-normal text-[#9ddbff]">({b.plName})</span>
                  </div>
                  <div className="text-[11px] text-[#90a1c4]">{b.role}</div>
                </div>
              </div>
              <span className="font-mono-num text-xs text-[#e8d474] shrink-0">{b.cost}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

/* --- Gear: Drop / Item Score Evaluator --- */
export const ItemScoreEvaluator: React.FC = () => {
  const [slotId, setSlotId] = useState<string>('staff');
  const [checkedAffixes, setCheckedAffixes] = useState<string[]>(['all-lvl', 'spell-dmg', 'cast-speed']);

  const slot = ITEM_EVAL_SLOTS.find((s) => s.id === slotId) ?? ITEM_EVAL_SLOTS[0];
  const score = useMemo(
    () => slot.affixes.reduce((sum, a) => (checkedAffixes.includes(a.id) ? sum + a.weight : sum), 0),
    [slot, checkedAffixes]
  );

  const verdict =
    score >= 70
      ? { text: 'Świetny przedmiot — zachowaj i użyj Exalted Orb / Runes', color: '#7ec296' }
      : score >= 40
        ? { text: 'Solidny na kampanię — dobry do ulepszenia lub tymczasowej zamiany', color: '#e8d474' }
        : { text: 'Słaby roll — lepiej sprzedać lub użyć jako bazę do dalszego craftingu', color: '#90a1c4' };

  const handleSelectSlot = (nextId: string) => {
    setSlotId(nextId);
    setCheckedAffixes([]);
  };

  const toggle = (id: string) => {
    setCheckedAffixes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-0.5">Asystent lootu</p>
          <h3 className="font-display text-xl text-[#eef2f9]">Szybka ocena przedmiotu</h3>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-[#90a1c4]">Wynik dropu</div>
          <div className="font-mono-num text-2xl font-bold" style={{ color: verdict.color }}>
            {score}/100
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ITEM_EVAL_SLOTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => handleSelectSlot(s.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
              slot.id === s.id
                ? 'bg-[#1a2844] border-[#6ec4f2] text-[#eef2f9]'
                : 'bg-[#0c1220] border-[#1f2c45] text-[#90a1c4] hover:text-[#eef2f9]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {slot.affixes.map((a) => {
          const on = checkedAffixes.includes(a.id);
          return (
            <label
              key={a.id}
              className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                on ? 'bg-[#162138] border-[#e8d474]/65 text-[#eef2f9]' : 'bg-[#0c1220] border-[#1f2c45] text-[#cfd8eb]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(a.id)}
                  className="accent-[#e8d474] shrink-0"
                />
                <span className="truncate">{a.label}</span>
              </span>
              <span className="font-mono-num text-[11px] text-[#e8d474] shrink-0">+{a.weight}</span>
            </label>
          );
        })}
      </div>

      <div
        className="px-3.5 py-2.5 rounded-xl bg-[#0c1220] border border-[#2c3f63] text-xs font-medium"
        style={{ color: verdict.color }}
      >
        {verdict.text}
      </div>
    </div>
  );
};

/* --- Gear: Chase Uniques Grid --- */
export const ChaseUniquesPanel: React.FC = () => (
  <div className="space-y-4 pt-4 border-t border-[#1f2c45]">
    <div>
      <p className="text-xs text-[#c88a4b] tracking-wide mb-0.5">Przedmioty docelowe (Unique)</p>
      <h3 className="font-display text-2xl text-[#eef2f9]">Najlepsze unikaty dla Stormweaver</h3>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {CHASE_UNIQUES.map((u) => (
        <div
          key={u.name}
          className="bg-[#101727] border border-[#6e4c2b] hover:border-[#c88a4b] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#c88a4b] font-semibold">{u.slot}</span>
              <span className="font-mono-num text-[#90a1c4]">{u.stage}</span>
            </div>
            <div>
              <div className="font-display text-base text-[#e6b37d]">{u.name}</div>
              <div className="text-[11px] text-[#9ddbff]">{u.plName}</div>
            </div>
            <p className="text-xs text-[#eef2f9] leading-relaxed">{u.effect}</p>
            <p className="text-[11px] text-[#90a1c4] leading-relaxed">
              <RichPoEText text={u.whyGood} />
            </p>
          </div>

          <a
            href={u.poe2dbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-[#c88a4b] hover:underline inline-flex items-center gap-1 pt-2 border-t border-[#2d241b] w-fit"
          >
            Sprawdź na PoE2DB <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      ))}
    </div>
  </div>
);

/* --- Progress: Endgame Atlas Farming Strategies --- */
export const AtlasStrategiesPanel: React.FC = () => (
  <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
    <div>
      <p className="text-xs text-[#6ec4f2] tracking-wide mb-0.5">Endgame Atlasu</p>
      <h3 className="font-display text-xl text-[#eef2f9]">Najlepsze aktywności do farmingu</h3>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {ATLAS_STRATEGIES.map((st) => (
        <div
          key={st.name}
          className="rounded-xl p-4 bg-[#0c1220] border border-[#1f2c45] space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-sm text-[#eef2f9] flex items-center gap-2">
              <Flame className="w-3.5 h-3.5" style={{ color: st.color }} />
              {st.name}
            </span>
            <span className="text-[10.5px] font-mono-num" style={{ color: st.color }}>
              {st.fit}
            </span>
          </div>
          <div className="text-[11px] text-[#90a1c4]">{st.focus}</div>
          <p className="text-xs text-[#cfd8eb] leading-relaxed">
            <RichPoEText text={st.tip} />
          </p>
        </div>
      ))}
    </div>
  </div>
);

/* --- Progress: Expandable PoE2 Mechanics Glossary --- */
export const GlossaryPanel: React.FC = () => {
  const [openTerm, setOpenTerm] = useState<string>(POE2_GLOSSARY[0].term);

  return (
    <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
      <div>
        <p className="text-xs text-[#6ec4f2] tracking-wide mb-0.5">Kompendium mechanik</p>
        <h3 className="font-display text-xl text-[#eef2f9]">Słownik kluczowych pojęć PoE2</h3>
      </div>

      <div className="divide-y divide-[#1a253d]">
        {POE2_GLOSSARY.map((item) => {
          const isOpen = openTerm === item.term;
          return (
            <div key={item.term} className="py-2.5">
              <button
                type="button"
                onClick={() => setOpenTerm(isOpen ? '' : item.term)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3 text-left py-1 cursor-pointer hover:text-[#6ec4f2] transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-[#eef2f9]">{item.term}</span>
                  <span className="text-xs text-[#9ddbff] ml-2">({item.plTitle})</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#90a1c4] shrink-0 transition-transform ${
                    isOpen ? 'rotate-180 text-[#6ec4f2]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="text-xs sm:text-sm text-[#cfd8eb] leading-relaxed pt-2 pb-1">
                  <RichPoEText text={item.desc} />
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
