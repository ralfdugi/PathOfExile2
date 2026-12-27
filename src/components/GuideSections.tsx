import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Download, ExternalLink, LogOut, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ASSET_IMAGES,
  BOSS_ROTATION,
  BUILD_ROUTES,
  CHECKLIST_ITEMS,
  COMPENDIUM_SKILLS,
  CURRENCIES,
  GEAR_MILESTONES,
  GEAR_SLOTS,
  getLevelingStageForLevel,
  SOURCES_LIST,
} from '../data/poe2Data';
import type { BuildRoute, DpsResult, GearAndPassiveState } from '../lib/poe2Math';
import type { DpsBenchmarkRecord, SavedBuildRecord } from '../lib/firebase';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import { RichPoEText, useEntityInspector } from './EntityInspector';

const SLOT_ICON_MAP: Record<string, PoE2IconKind> = {
  'Broń główna (Kostur)': 'staff',
  'Weapon Set II (Chiming Staff)': 'chiming-staff',
  Hełm: 'helm',
  Napierśnik: 'chest',
  Rękawice: 'gloves',
  Buty: 'boots',
  Amulet: 'amulet',
  Pierścienie: 'ring',
  Pas: 'belt',
  'Fokus / Off-hand': 'focus',
};

const SLOT_ENTITY_MAP: Record<string, string> = {
  'Broń główna (Kostur)': 'Druidic Staff',
  'Weapon Set II (Chiming Staff)': 'Chiming Staff',
  Hełm: 'Ancestral Tiara',
  Napierśnik: 'Feathered Raiment',
  Rękawice: 'Rękawice',
  Buty: 'Buty',
  Amulet: 'Amulet',
  Pierścienie: 'Pierścienie',
  Pas: 'Pas',
  'Fokus / Off-hand': 'Fokus',
};

const CURRENCY_ICON_MAP: Record<string, PoE2IconKind> = {
  'Orb of Transmutation': 'orb-transmutation',
  'Orb of Augmentation': 'orb-augmentation',
  'Regal Orb': 'regal-orb',
  'Exalted Orb': 'exalted-orb',
  Runy: 'rune',
  'Lesser Jeweller’s Orb': 'jewellers-orb',
};

const BOSS_ICON_MAP: Record<number, PoE2IconKind> = {
  1: 'sigil-of-power',
  2: 'orb-of-storms',
  3: 'frost-bomb',
  4: 'elemental-weakness',
  5: 'ember-fusillade',
  6: 'firestorm',
  7: 'mana-tempest',
};

const BOSS_ENTITY_MAP: Record<number, string> = {
  1: 'Sigil of Power',
  2: 'Orb of Storms',
  3: 'Frost Bomb',
  4: 'Elemental Weakness',
  5: 'Ember Fusillade',
  6: 'Firestorm',
  7: 'Mana Tempest',
};

export const HomeSection: React.FC<{
  activeRoute: BuildRoute;
  onSelectRoute: (r: BuildRoute) => void;
  onGo: (page: string) => void;
}> = ({ activeRoute, onSelectRoute, onGo }) => (
  <div className="space-y-12 animate-panel">
    {/* Cinematic Hero */}
    <div className="relative rounded-2xl overflow-hidden border border-[#2a3142] min-h-[380px] flex items-end">
      <img
        src={ASSET_IMAGES.hero}
        alt="Sanktuarium Stormweaver w Path of Exile 2"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f14] via-[#0d0f14]/65 to-[#0d0f14]/20" />
      <div className="relative z-10 p-7 md:p-12 max-w-3xl space-y-4">
        <p className="text-xs text-[#d9b468] tracking-wide flex items-center gap-1.5">
          <PoE2EntityIcon kind="spark" size={14} />
          <span>Path of Exile 2 · Sorceress → Stormweaver · Dane 1.0 / 1.0.1</span>
        </p>
        <h1 className="font-display text-3xl md:text-5xl text-[#f2efe9] leading-[1.08] text-balance">
          Kompendium Czarodziejki i Arena DPS 3D
        </h1>
        <p className="text-sm md:text-base text-[#cfd4df] max-w-xl leading-relaxed">
          Wybierz żywioł, klikaj w dowolną ikonę zaklęcia, runy lub ekwipunku po podsumowanie statystyk i testuj realne zmiany na żywej scenie 3D.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onGo('arena')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#d9b468] text-[#0d0f14] rounded-lg hover:bg-[#e6c57f] transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <PoE2EntityIcon kind="orb-of-storms" size={18} />
            Uruchom Arenę 3D
          </button>
          <button
            type="button"
            onClick={() => onGo('leveling')}
            className="px-5 py-2.5 text-sm font-medium bg-[#181d28]/90 border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] transition-colors cursor-pointer"
          >
            Plan Levelingu 5–90
          </button>
        </div>
      </div>
    </div>

    {/* 3 Build Route Cards */}
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-[#f2efe9]">Wybierz kierunek żywiołu</h2>
        <p className="text-sm text-[#a6aec0] mt-1">
          Wybór dostosowuje zalecenia na ekranach Leveling, Planer oraz domyślne umiejętności.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {BUILD_ROUTES.map((b) => {
          const active = b.id === activeRoute;
          const iconKind: PoE2IconKind =
            b.id === 'cold' ? 'comet' : b.id === 'fire' ? 'firestorm' : 'spark';
          return (
            <div
              key={b.id}
              className={`bg-[#141821] border rounded-xl overflow-hidden flex flex-col justify-between transition-colors ${
                active ? 'border-[#d9b468]' : 'border-[#2a3142] hover:border-[#3d465c]'
              }`}
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-[#0f131b]">
                  <img
                    src={b.image}
                    alt={b.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141821] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 p-1.5 rounded-lg bg-[#0d0f14]/90 border border-[#2f384e]">
                    <PoE2EntityIcon kind={iconKind} size={26} />
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-[#a6aec0] flex items-center gap-2">
                    <span className="font-medium" style={{ color: b.accentColor }}>
                      {b.tierLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{b.subtitle}</span>
                  </div>
                  <h3 className="font-display text-lg text-[#f2efe9]">{b.title}</h3>
                  <p className="text-xs text-[#a6aec0] leading-relaxed">
                    <RichPoEText text={b.summary} />
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute(b.id);
                    onGo('leveling');
                  }}
                  className={`w-full px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#d9b468] text-[#0d0f14]'
                      : 'bg-[#1d2331] border border-[#323b50] text-[#f2efe9] hover:border-[#d9b468]'
                  }`}
                >
                  {active ? 'Aktywny kierunek — zobacz plan' : 'Wybieram ten kierunek'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Compact Feature Index Row with Graphics */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-[#2a3142] pt-8">
      {[
        { title: 'Poziomy 5–90', desc: 'Karta akcji dla każdego poziomu kampanii i endgame.', icon: 'spell-damage' as PoE2IconKind },
        { title: '10 umiejętności', desc: 'Podsumowania statystyk, wsparcia i interaktywne karty.', icon: 'frost-bomb' as PoE2IconKind },
        { title: 'Arena 3D + DPS', desc: 'Interaktywne testy ekwipunku i nagrywanie krótkich klipów.', icon: 'sigil-of-power' as PoE2IconKind },
        { title: 'Sprzęt & Runy', desc: 'Ikony każdego slotu, walut craftingu i kamieni milowych.', icon: 'regal-orb' as PoE2IconKind },
      ].map((item) => (
        <div key={item.title} className="space-y-1.5">
          <div className="flex items-center gap-2 font-display text-sm text-[#d9b468]">
            <PoE2EntityIcon kind={item.icon} size={18} />
            <span>{item.title}</span>
          </div>
          <p className="text-xs text-[#a6aec0] leading-relaxed">{item.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const BuildsTierSection: React.FC<{
  activeRoute: BuildRoute;
  onSelectRoute: (r: BuildRoute) => void;
  onGo: (page: string) => void;
}> = ({ activeRoute, onSelectRoute, onGo }) => (
  <div className="space-y-8 animate-panel">
    <div>
      <p className="text-xs text-[#d9b468] tracking-wide mb-1">Katalog buildów i ranking kampanijny</p>
      <h2 className="font-display text-2xl md:text-3xl text-[#f2efe9]">Tier lista Czarodziejki</h2>
      <p className="text-sm text-[#a6aec0] mt-2 max-w-2xl">
        Ranking określa kompletność opisanej ścieżki i łatwość przejścia kampanii bez kupowania drogich unikatów. Pełne, zweryfikowane drzewko pasywne posiada wariant S (Błyskawice / Stormweaver).
      </p>
    </div>

    <div className="space-y-4">
      {BUILD_ROUTES.map((b) => {
        const iconKind: PoE2IconKind =
          b.id === 'cold' ? 'comet' : b.id === 'fire' ? 'firestorm' : 'spark';
        return (
          <div
            key={b.id}
            className={`bg-[#141821] border rounded-xl p-5 flex flex-col md:flex-row gap-5 items-stretch ${
              activeRoute === b.id ? 'border-[#d9b468]' : 'border-[#2a3142]'
            }`}
          >
            <div className="relative md:w-56 h-36 md:h-auto rounded-lg overflow-hidden bg-[#0e121a] shrink-0">
              <img
                src={b.image}
                alt={b.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2.5 left-2.5 p-1 rounded-lg bg-[#0d0f14]/90 border border-[#2f384e]">
                <PoE2EntityIcon kind={iconKind} size={22} />
              </div>
            </div>
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xs flex items-center gap-2">
                  <span className="font-mono-num font-semibold" style={{ color: b.accentColor }}>
                    Tier {b.tier}
                  </span>
                  <span aria-hidden="true" className="text-[#4a5368]">·</span>
                  <span className="text-[#a6aec0]">{b.verified ? 'Zweryfikowana pełna ścieżka' : 'Wariant tematyczny'}</span>
                </div>
                <h3 className="font-display text-xl text-[#f2efe9]">{b.title}</h3>
                <p className="text-sm text-[#cfd4df]">
                  <RichPoEText text={b.summary} />
                </p>
                <p className="text-xs text-[#a6aec0] font-mono-num pt-1 leading-relaxed">
                  <RichPoEText text={b.progression} />
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#222838]">
                <span className="text-xs text-[#a6aec0]">
                  <RichPoEText text={b.advice} />
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute(b.id);
                    onGo('leveling');
                  }}
                  className="px-4 py-2 text-xs font-medium bg-[#d9b468] text-[#0d0f14] rounded-lg hover:bg-[#e6c57f] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  Wybierz i otwórz Plan
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const LevelingPlannerSection: React.FC<{
  activeRoute: BuildRoute;
  onSelectRoute: (r: BuildRoute) => void;
  level: number;
  onChangeLevel: (l: number) => void;
  gearState: GearAndPassiveState;
  dpsResult: DpsResult;
  onSaveBuild: (name: string, notes: string) => Promise<void>;
}> = ({ activeRoute, onSelectRoute, level, onChangeLevel, dpsResult, onSaveBuild }) => {
  const stage = getLevelingStageForLevel(level);
  const { openEntry } = useEntityInspector();
  const [buildName, setBuildName] = useState('');
  const [notes, setNotes] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const routeNote =
    activeRoute === 'cold'
      ? 'Wariant lodu: priorytet dla Frost Bomb, Cold Infusions i freeze. Traktuj pasywy Stormweaver jako bazę hybrydową.'
      : activeRoute === 'fire'
        ? 'Wariant ognia: Flame Wall + Ember Fusillade + Firestorm. Dobieraj obrażenia ognia i Cast Speed.'
        : 'Ścieżka rekomendowana: zweryfikowana progresja Spark → Ember Fusillade + Orb of Storms → Spark / Comet.';

  const handleSave = async () => {
    setSaveMsg('Zapisywanie...');
    try {
      await onSaveBuild(
        buildName.trim() || `Czarodziejka ${activeRoute === 'cold' ? 'Lód' : activeRoute === 'fire' ? 'Ogień' : 'Błyskawice'} poz. ${level}`,
        notes.trim()
      );
      setSaveMsg('Konfiguracja builda została zapisana.');
      setBuildName('');
      setNotes('');
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      setSaveMsg(
        raw.startsWith('{')
          ? 'Nie udało się zapisać builda w bazie. Sprawdź logowanie i uprawnienia.'
          : raw || 'Błąd zapisu.'
      );
    }
  };

  return (
    <div className="space-y-8 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#d9b468] tracking-wide mb-1">Planer postaci i progresja poziom po poziomie</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#f2efe9]">Leveling 5–90 i zapis builda</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Kierunek builda"
            value={activeRoute}
            onChange={(e) => onSelectRoute(e.target.value as BuildRoute)}
            className="bg-[#141821] border border-[#2a3142] rounded-lg px-3 py-2 text-sm text-[#f2efe9] focus:outline-none focus:border-[#d9b468]"
          >
            <option value="lightning">Błyskawice / Stormweaver</option>
            <option value="cold">Lód / Comet</option>
            <option value="fire">Ogień / Firestorm</option>
          </select>
          <select
            aria-label="Poziom postaci"
            value={level}
            onChange={(e) => onChangeLevel(Number(e.target.value))}
            className="bg-[#141821] border border-[#2a3142] rounded-lg px-3 py-2 text-sm font-mono-num text-[#d9b468] focus:outline-none focus:border-[#d9b468]"
          >
            {Array.from({ length: 86 }, (_, i) => i + 5).map((lvl) => (
              <option key={lvl} value={lvl}>
                Poziom {lvl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Level Action Card */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#222838] pb-4">
          <div className="flex items-baseline gap-4">
            <span className="font-mono-num text-4xl font-semibold text-[#d9b468]">{level}</span>
            <div>
              <h3 className="font-display text-xl text-[#f2efe9]">{stage.act}</h3>
              <p className="text-xs text-[#a6aec0]">Zakres poziomów {stage.minLvl}–{stage.maxLvl} · kliknij dowolną ikonę po opis i staty</p>
            </div>
          </div>
          <div className="text-xs font-mono-num text-[#a6aec0] flex items-center gap-1.5">
            <PoE2EntityIcon kind="spell-damage" size={16} />
            Szacowany DPS: <span className="text-[#f2efe9]">{dpsResult.totalDps.toLocaleString('pl-PL')}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed">
          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#d9b468] mb-1">Główne umiejętności</div>
              <p className="text-[#f2efe9]"><RichPoEText text={stage.skills} /></p>
            </div>
            <div>
              <div className="text-xs text-[#d9b468] mb-1">Klejnoty wsparcia (Support Gems)</div>
              <p className="text-[#cfd4df]"><RichPoEText text={stage.supports} /></p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#d9b468] mb-1">Priorytet ekwipunku</div>
              <p className="text-[#cfd4df]"><RichPoEText text={stage.gear} /></p>
            </div>
            <div>
              <div className="text-xs text-[#d9b468] mb-1">Zadanie na tym etapie</div>
              <p className="text-[#cfd4df]"><RichPoEText text={stage.task} /></p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#222838] space-y-2">
          <div className="text-xs text-[#d9b468]">Drzewko pasywne</div>
          <p className="text-sm text-[#f2efe9]"><RichPoEText text={stage.tree} /></p>
          <p className="text-xs text-[#a6aec0]"><RichPoEText text={routeNote} /></p>
        </div>
      </div>

      {/* Boss Rotation with Visual Split Header & Spell Icons */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl overflow-hidden">
        <div className="relative h-40 overflow-hidden bg-[#0c0f16]">
          <img
            src={ASSET_IMAGES.frostSigil}
            alt="Rotacja Frost Bomb i Sigil of Power na bossa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141821] via-[#141821]/50 to-transparent" />
          <div className="absolute bottom-4 left-6">
            <h3 className="font-display text-xl text-[#f2efe9]">Rotacja na bossów</h3>
            <p className="text-xs text-[#cfd4df]">Kliknij dowolny krok, aby otworzyć podsumowanie umiejętności i jej statystyki.</p>
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {BOSS_ROTATION.map((r) => (
            <button
              key={r.step}
              type="button"
              onClick={() => openEntry(BOSS_ENTITY_MAP[r.step] || 'Frost Bomb')}
              className="text-left bg-[#1a1f2b] border border-[#262d3d] hover:border-[#d9b468] rounded-xl p-4 space-y-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="p-1.5 rounded-lg bg-[#0d0f14] border border-[#2f384e]">
                  <PoE2EntityIcon kind={BOSS_ICON_MAP[r.step] || 'spark'} size={24} />
                </div>
                <span className="font-mono-num text-xs text-[#d9b468]">Krok {r.step}</span>
              </div>
              <div className="font-medium text-sm text-[#f2efe9]">{r.title}</div>
              <p className="text-xs text-[#a6aec0] leading-relaxed">{r.detail}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Save Plan */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg text-[#f2efe9]">Zapisz bieżący plan builda</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            placeholder="Nazwa zapisu (np. Stormweaver Akt 2)"
            className="bg-[#0f131b] border border-[#2a3142] rounded-lg px-3.5 py-2 text-sm text-[#f2efe9] focus:outline-none focus:border-[#d9b468]"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notatka (np. szukam kosturu +3 Lightning)"
            className="bg-[#0f131b] border border-[#2a3142] rounded-lg px-3.5 py-2 text-sm text-[#f2efe9] focus:outline-none focus:border-[#d9b468]"
          />
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-sm font-medium bg-[#d9b468] text-[#0d0f14] rounded-lg hover:bg-[#e6c57f] cursor-pointer"
          >
            Zapisz konfigurację
          </button>
          {saveMsg && <span className="text-xs text-[#7ec296]">{saveMsg}</span>}
        </div>
      </div>
    </div>
  );
};

export const SkillsGearSection: React.FC = () => {
  const [elemFilter, setElemFilter] = useState<'all' | BuildRoute>('all');
  const [expanded, setExpanded] = useState<string>('frost-bomb');
  const { openEntry } = useEntityInspector();

  const filtered =
    elemFilter === 'all'
      ? COMPENDIUM_SKILLS
      : COMPENDIUM_SKILLS.filter((s) => s.element === elemFilter);

  return (
    <div className="space-y-12 animate-panel">
      {/* Skills */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#d9b468] tracking-wide mb-1">Aktywne klejnoty i wsparcia</p>
            <h2 className="font-display text-2xl md:text-3xl text-[#f2efe9]">Umiejętności Czarodziejki</h2>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#141821] border border-[#2a3142] rounded-lg w-fit">
            {[
              { id: 'all', label: 'Wszystkie' },
              { id: 'lightning', label: 'Błyskawice' },
              { id: 'cold', label: 'Lód' },
              { id: 'fire', label: 'Ogień' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setElemFilter(f.id as 'all' | BuildRoute)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  elemFilter === f.id
                    ? 'bg-[#d9b468] text-[#0d0f14]'
                    : 'text-[#a6aec0] hover:text-[#f2efe9]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filtered.map((sk) => {
            const isOpen = expanded === sk.id;
            const iconKind = sk.id as PoE2IconKind;
            return (
              <div
                key={sk.id}
                className={`bg-[#141821] border rounded-xl overflow-hidden transition-colors ${
                  isOpen ? 'border-[#d9b468]' : 'border-[#2a3142]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? '' : sk.id)}
                  className="w-full p-4 flex items-center gap-4 text-left cursor-pointer hover:bg-[#191f2b] transition-colors"
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#2a3142] shrink-0">
                    <img
                      src={sk.id === 'frost-bomb' || sk.id === 'elemental-weakness' ? ASSET_IMAGES.frostSigil : sk.image}
                      alt={sk.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[#0d0f14]/45 flex items-center justify-center">
                      <PoE2EntityIcon kind={iconKind} size={30} />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-[#a6aec0] flex items-center gap-2">
                      <span>
                        {sk.element === 'cold' ? 'Lód' : sk.element === 'fire' ? 'Ogień' : 'Błyskawice'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{sk.role}</span>
                    </div>
                    <h3 className="font-display text-lg text-[#f2efe9] truncate">
                      {sk.name} — {sk.plName}
                    </h3>
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-[#222838] space-y-3 text-xs leading-relaxed">
                    <p className="text-sm text-[#e6e2d8]">
                      <RichPoEText text={sk.description} />
                    </p>
                    <div>
                      <div className="text-[#d9b468] font-medium mb-0.5">Wczesne wsparcia</div>
                      <div className="text-[#cfd4df]"><RichPoEText text={sk.supportsEarly} /></div>
                    </div>
                    <div>
                      <div className="text-[#d9b468] font-medium mb-0.5">Wsparcia rozwinięte / endgame</div>
                      <div className="text-[#cfd4df]"><RichPoEText text={sk.supportsLate} /></div>
                    </div>
                    <div>
                      <div className="text-[#d9b468] font-medium mb-0.5">Przedmioty i pasywy</div>
                      <div className="text-[#a6aec0]"><RichPoEText text={sk.gearAndPassives} /></div>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEntry(sk.name)}
                        className="px-3.5 py-2 text-xs font-medium bg-[#d9b468] text-[#0d0f14] rounded-lg hover:bg-[#e7c782] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Podsumowanie i statystyki (PoE2DB)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Gear Feature Split with Armor Relics + Staff Art + Slot Icons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pt-6 border-t border-[#2a3142]">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-xl overflow-hidden border border-[#2a3142] bg-[#0f131b] h-56 lg:flex-1">
            <img
              src={ASSET_IMAGES.staff}
              alt="Rytualny kostur Czarodziejki z kryształem burzy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="rounded-xl overflow-hidden border border-[#2a3142] bg-[#0f131b] h-56 lg:flex-1">
            <img
              src={ASSET_IMAGES.armor}
              alt="Ekwipunek Czarodziejki: tiara, szata, amulet, buty, pierścień i fokus"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-2xl text-[#f2efe9]">Priorytety ekwipunku slot po slocie</h3>
            <p className="text-xs text-[#a6aec0] mt-1">Kliknij slot lub statystykę, aby otworzyć pełny opis i wskazówki.</p>
          </div>
          <div className="divide-y divide-[#222838] max-h-[460px] overflow-y-auto scrollbar-thin pr-2">
            {GEAR_SLOTS.map((g) => (
              <div key={g.slot} className="py-3.5 flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => openEntry(SLOT_ENTITY_MAP[g.slot] || 'Kostur (Staff)')}
                  aria-label={`Pokaż szczegóły: ${g.slot}`}
                  className="p-2 rounded-xl bg-[#1b2130] border border-[#2f384f] hover:border-[#d9b468] transition-colors shrink-0 cursor-pointer"
                >
                  <PoE2EntityIcon kind={SLOT_ICON_MAP[g.slot] || 'staff'} size={28} />
                </button>
                <div className="space-y-1 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => openEntry(SLOT_ENTITY_MAP[g.slot] || 'Kostur (Staff)')}
                    className="font-medium text-sm text-[#d9b468] hover:underline cursor-pointer text-left"
                  >
                    {g.slot}
                  </button>
                  <div className="text-xs font-mono-num text-[#f2efe9] leading-relaxed">
                    <RichPoEText text={g.priority} />
                  </div>
                  <div className="text-xs text-[#a6aec0]">
                    <RichPoEText text={g.note} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gear Milestones: mobile cards + desktop table */}
      <div className="space-y-3">
        <h3 className="font-display text-xl text-[#f2efe9]">Kamienie milowe ekwipunku</h3>

        <div className="md:hidden space-y-3">
          {GEAR_MILESTONES.map((m) => (
            <div key={m.stage} className="bg-[#141821] border border-[#2a3142] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-[#222838] pb-2">
                <span className="font-mono-num font-semibold text-[#d9b468]">{m.stage}</span>
                <span className="inline-flex items-center gap-1.5 text-[#a6aec0]">
                  <PoE2EntityIcon kind="staff" size={15} />
                  <span>Progresja bazy</span>
                </span>
              </div>
              <div>
                <div className="text-[11px] text-[#a6aec0] mb-0.5">Przykładowe bazy</div>
                <div className="text-[#f2efe9] leading-relaxed"><RichPoEText text={m.items} /></div>
              </div>
              <div>
                <div className="text-[11px] text-[#a6aec0] mb-0.5">Runy</div>
                <div className="text-[#cfd4df] leading-relaxed">
                  <RichPoEText text={m.runes} />
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#a6aec0] mb-0.5">Główny cel</div>
                <div className="text-[#cfd4df] leading-relaxed"><RichPoEText text={m.goal} /></div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block bg-[#141821] border border-[#2a3142] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[660px]">
            <thead className="bg-[#1b202c] text-[#d9b468] text-xs">
              <tr>
                <th className="py-3 px-4 font-semibold">Etap</th>
                <th className="py-3 px-4 font-semibold">Przykładowe bazy</th>
                <th className="py-3 px-4 font-semibold">Runy</th>
                <th className="py-3 px-4 font-semibold">Główny cel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222838] text-xs">
              {GEAR_MILESTONES.map((m) => (
                <tr key={m.stage} className="hover:bg-[#1a1f2b]">
                  <td className="py-3 px-4 font-mono-num text-[#d9b468] whitespace-nowrap">{m.stage}</td>
                  <td className="py-3 px-4 text-[#f2efe9] leading-relaxed">
                    <RichPoEText text={m.items} />
                  </td>
                  <td className="py-3 px-4 text-[#a6aec0] leading-relaxed">
                    <RichPoEText text={m.runes} />
                  </td>
                  <td className="py-3 px-4 text-[#cfd4df] leading-relaxed">
                    <RichPoEText text={m.goal} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Currencies & Crafting with Dedicated Artwork Banner & Animated Orb Icons */}
      <div className="space-y-5 pt-4 border-t border-[#2a3142]">
        <div className="relative rounded-2xl overflow-hidden border border-[#2a3142] min-h-[190px] flex items-end">
          <img
            src={ASSET_IMAGES.orbs}
            alt="Kule craftingu i runy z Path of Exile 2"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f14] via-[#0d0f14]/55 to-transparent" />
          <div className="relative z-10 p-6">
            <h3 className="font-display text-2xl text-[#f2efe9]">Waluty craftingu, orby i runy</h3>
            <p className="text-xs text-[#cfd4df] mt-1">Kliknij dowolną kulę lub runę, aby zobaczyć zastosowanie, priorytet i wskazówki.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURRENCIES.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => openEntry(c.name)}
              className="text-left bg-[#141821] border border-[#2a3142] hover:border-[#d9b468] rounded-xl p-4 flex items-start gap-4 transition-colors cursor-pointer"
            >
              <div className="p-2.5 rounded-xl bg-[#1a202e] border border-[#2e3850] shrink-0">
                <PoE2EntityIcon kind={CURRENCY_ICON_MAP[c.name] || 'regal-orb'} size={34} />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-[#a6aec0]">{c.use}</div>
                <div className="font-display text-base text-[#f2efe9]">{c.name}</div>
                <p className="text-xs text-[#cfd4df] leading-relaxed">{c.tip}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProgressSourcesSection: React.FC<{
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onClearChecks: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  savedBuilds: SavedBuildRecord[];
  onDeleteBuild: (id: string) => Promise<void>;
  onLoadBuild: (b: SavedBuildRecord) => void;
  benchmarks: DpsBenchmarkRecord[];
  onExportHtml: () => void;
}> = ({
  checkedIds,
  onToggleCheck,
  onClearChecks,
  user,
  onSignIn,
  onSignOut,
  savedBuilds,
  onDeleteBuild,
  onLoadBuild,
  benchmarks,
  onExportHtml,
}) => {
  const [authErr, setAuthErr] = useState<string | null>(null);
  const routeLabel = (r: BuildRoute) =>
    r === 'cold' ? 'Lód' : r === 'fire' ? 'Ogień' : 'Błyskawice';
  const progressPct = Math.round((checkedIds.length / CHECKLIST_ITEMS.length) * 100);

  const handleLogin = async () => {
    setAuthErr(null);
    try {
      await onSignIn();
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Nie udało się zalogować.');
    }
  };

  return (
    <div className="space-y-8 animate-panel">
      {/* Account / Cloud Sync Card */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl text-[#f2efe9]">
            {user ? `Konto: ${user.displayName || 'Exile'}` : 'Synchronizacja w chmurze (Firebase)'}
          </h2>
          <p className="text-xs text-[#a6aec0]">
            {user
              ? 'Twoje zapisane buildy, postęp checklisty i testy DPS z Areny 3D są zapisywane na Twoim koncie.'
              : 'Zaloguj się przez Google, aby przechowywać zapisane buildy, postęp i wyniki testów DPS między urządzeniami.'}
          </p>
          {authErr && <p className="text-xs text-[#e17c7c] pt-1">{authErr}</p>}
        </div>
        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="px-4 py-2 text-xs font-medium border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] flex items-center gap-2 cursor-pointer whitespace-nowrap self-start sm:self-center"
          >
            <LogOut className="w-3.5 h-3.5" />
            Wyloguj się
          </button>
        ) : (
          <button
            type="button"
            onClick={handleLogin}
            className="px-4 py-2.5 text-sm font-medium bg-white text-[#1f1f1f] rounded-lg hover:bg-neutral-100 flex items-center gap-2.5 cursor-pointer whitespace-nowrap self-start sm:self-center"
          >
            <svg viewBox="0 0 48 48" className="w-4 h-4 shrink-0" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Zaloguj się przez Google
          </button>
        )}
      </div>

      {/* Checklist */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#f2efe9]">Dziennik postępu kampanii</h3>
            <p className="text-xs font-mono-num text-[#d9b468] mt-0.5">
              {checkedIds.length} / {CHECKLIST_ITEMS.length} wykonane ({progressPct}%)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportHtml}
              className="px-3.5 py-1.5 text-xs font-medium bg-[#d9b468] text-[#0d0f14] rounded-md hover:bg-[#e7c782] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Eksportuj poradnik (.html)
            </button>
            <button
              type="button"
              onClick={onClearChecks}
              className="px-3 py-1.5 text-xs border border-[#3d465c] text-[#a6aec0] rounded-md hover:border-[#e17c7c] hover:text-[#f2efe9] cursor-pointer"
            >
              Wyczyść checklistę
            </button>
          </div>
        </div>

        <div className="h-2 w-full bg-[#222836] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#d9b468] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {CHECKLIST_ITEMS.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <label
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-[#1a1f2b] border border-[#252c3b] cursor-pointer hover:border-[#3d465c]"
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => onToggleCheck(item.id)}
                  className="mt-0.5 w-4 h-4 accent-[#d9b468] shrink-0"
                />
                <span className={`text-xs leading-relaxed ${done ? 'text-[#7ec296] line-through' : 'text-[#e6e2d8]'}`}>
                  <RichPoEText text={item.label} />
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Saved Builds & Benchmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg text-[#f2efe9]">Zapisane buildy</h3>
          {savedBuilds.length === 0 ? (
            <p className="text-xs text-[#7c8599]">
              Brak zapisanych buildów. Zapisz konfigurację w sekcji Leveling i Planer.
            </p>
          ) : (
            <div className="divide-y divide-[#222838]">
              {savedBuilds.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-[#f2efe9]">{b.name}</div>
                    <div className="text-xs text-[#a6aec0] font-mono-num">
                      {routeLabel(b.route)} · poz. {b.level} · {b.estimatedDps.toLocaleString('pl-PL')} DPS
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadBuild(b)}
                      className="px-2.5 py-1 text-xs border border-[#3d465c] text-[#d9b468] rounded hover:border-[#d9b468] cursor-pointer"
                    >
                      Wczytaj
                    </button>
                    <button
                      type="button"
                      aria-label={`Usuń build ${b.name}`}
                      onClick={() => onDeleteBuild(b.id)}
                      className="p-1.5 text-[#a6aec0] hover:text-[#e17c7c] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg text-[#f2efe9]">Historia testów DPS (Arena 3D)</h3>
          {benchmarks.length === 0 ? (
            <p className="text-xs text-[#7c8599]">
              Brak zapisanych pomiarów. Przetestuj build na Arenie 3D i kliknij „Zapisz test”.
            </p>
          ) : (
            <div className="divide-y divide-[#222838]">
              {benchmarks.map((bm) => (
                <div key={bm.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-medium text-[#f2efe9] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#7ec296]" />
                      {bm.label}
                    </div>
                    <div className="text-[#a6aec0] font-mono-num">
                      {bm.skillName} · {bm.castsPerSec}/s · Crit {bm.effectiveCrit}%
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-semibold text-[#d9b468]">
                    {bm.dps.toLocaleString('pl-PL')} DPS
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sources */}
      <div className="bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-xl text-[#f2efe9]">Źródła i wiarygodność</h3>
        <div className="divide-y divide-[#222838]">
          {SOURCES_LIST.map((src) => (
            <div key={src.url} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium text-[#f2efe9]">{src.title}</div>
                <div className="text-xs text-[#a6aec0]">{src.desc}</div>
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#8fc4f5] hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                Otwórz <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
