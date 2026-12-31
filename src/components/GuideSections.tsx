import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Download, ExternalLink, LogOut, Search, Trash2 } from 'lucide-react';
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
import { RadialPoE2TreePreview } from './RadialPoE2TreePreview';
import { SkillCombatMedia, VideoEmbedFacade } from './SkillCombatMedia';
import { BOSS_ROTATION_VIDEO } from '../data/poe2Videos';
import { ClassSelectorBar } from './ClassSelectorBar';
import {
  AtlasStrategiesPanel,
  BossEncountersPanel,
  ChaseUniquesPanel,
  GlossaryPanel,
  ItemScoreEvaluator,
  QuickTipBanner,
  QuickToolsStrip,
  RotationComboTrainer,
  SpiritBudgetCalculator,
  TierMatrixPanel,
} from './AdvancedTools';
import {
  DEFAULT_ASCENDANCY_ID,
  DEFAULT_CLASS_ID,
  findPoE2Ascendancy,
  findPoE2Class,
} from '../data/poe2Classes';

const SLOT_ICON_MAP: Record<string, PoE2IconKind> = {
  Staff: 'staff',
  'Weapon Set II (Chiming Staff)': 'chiming-staff',
  'Helmet / Tiara': 'helm',
  'Body Armour / Robe': 'chest',
  Gloves: 'gloves',
  Boots: 'boots',
  Amulet: 'amulet',
  Rings: 'ring',
  Belt: 'belt',
  'Focus / Off-hand': 'focus',
};

const SLOT_ENTITY_MAP: Record<string, string> = {
  Staff: 'Staff',
  'Weapon Set II (Chiming Staff)': 'Chiming Staff',
  'Helmet / Tiara': 'Helmet / Tiara',
  'Body Armour / Robe': 'Body Armour / Robe',
  Gloves: 'Gloves',
  Boots: 'Boots',
  Amulet: 'Amulet',
  Rings: 'Rings',
  Belt: 'Belt',
  'Focus / Off-hand': 'Focus / Off-hand',
};

const CURRENCY_ICON_MAP: Record<string, PoE2IconKind> = {
  'Orb of Transmutation': 'orb-transmutation',
  'Orb of Augmentation': 'orb-augmentation',
  'Regal Orb': 'regal-orb',
  'Exalted Orb': 'exalted-orb',
  Runes: 'rune',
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
  dpsResult?: DpsResult;
  gearState?: GearAndPassiveState;
  selectedClassId?: string;
  selectedAscendancyId?: string;
  onSelectClass?: (classId: string, defaultAscId: string) => void;
  onSelectAscendancy?: (ascId: string) => void;
}> = ({
  activeRoute,
  onSelectRoute,
  onGo,
  dpsResult,
  gearState,
  selectedClassId = DEFAULT_CLASS_ID,
  selectedAscendancyId = DEFAULT_ASCENDANCY_ID,
  onSelectClass,
  onSelectAscendancy,
}) => {
  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
  const liveDps = dpsResult ? dpsResult.totalDps.toLocaleString('pl-PL') : '1 536';
  const liveLevel = gearState ? gearState.characterLevel : 14;
  const esGoal = gearState && gearState.energyShield >= 3200 ? gearState.energyShield.toLocaleString('pl-PL') : '≥ 3 200';
  const activeClass = findPoE2Class(selectedClassId);
  const activeAsc = findPoE2Ascendancy(activeClass, selectedAscendancyId);
  const isDefaultBuild =
    activeClass.id === DEFAULT_CLASS_ID && activeAsc?.id === DEFAULT_ASCENDANCY_ID;

  return (
    <div className="space-y-5 animate-panel">
      {/* Entry Class & Subclass (Ascendancy) Selector */}
      {onSelectClass && onSelectAscendancy && (
        <ClassSelectorBar
          selectedClassId={selectedClassId}
          selectedAscendancyId={selectedAscendancyId}
          onSelectClass={onSelectClass}
          onSelectAscendancy={onSelectAscendancy}
        />
      )}

      {/* Top Bento Row: Stormweaver Meta Hero + 4 Live KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#1f2c45] min-h-[290px] flex items-end bg-[#090d16]">
          <img
            src={ASSET_IMAGES.metaHero}
            alt="Stormweaver Meta Hub w katedrze Path of Exile 2"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d16]/95 via-[#090d16]/75 to-[#090d16]/45 sm:via-[#090d16]/60 sm:to-[#090d16]/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090d16]/90 via-[#090d16]/45 to-transparent" />
          <div className="relative z-10 p-6 md:p-8 space-y-3 max-w-2xl">
            <p className="text-xs font-medium text-[#8ed3f8] tracking-wide drop-shadow-[0_1px_4px_rgba(9,13,22,0.9)]">
              {isDefaultBuild
                ? 'Tier S · Sorceress → Stormweaver · Patch 1.0 / 1.0.1'
                : `${activeClass.name}${activeAsc ? ` → ${activeAsc.name}` : ' (Wkrótce)'} · Pełny poradnik: Sorceress → Stormweaver`}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl text-[#eef2f9] leading-[1.1] text-balance">
              Spark / Ember Fusillade Companion
            </h1>
            <p className="text-xs sm:text-sm text-[#cfd8eb] max-w-xl leading-relaxed">
              Zaawansowany pulpit z radialnym drzewkiem pasywnym, animowanymi podglądami zaklęć i testami DPS w Arenie 3D.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { kind: 'spark' as PoE2IconKind, name: 'Spark' },
                { kind: 'orb-of-storms' as PoE2IconKind, name: 'Orb of Storms' },
                { kind: 'ember-fusillade' as PoE2IconKind, name: 'Ember Fusillade' },
                { kind: 'frost-bomb' as PoE2IconKind, name: 'Frost Bomb' },
                { kind: 'flame-wall' as PoE2IconKind, name: 'Flame Wall' },
                { kind: 'elemental-weakness' as PoE2IconKind, name: 'Elemental Weakness' },
              ].map((s) => (
                <button
                  key={s.kind}
                  type="button"
                  onClick={() => openEntry(s.name)}
                  onMouseEnter={(e) => showTooltip(s.name, e.clientX, e.clientY)}
                  onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                  onMouseLeave={hideTooltip}
                  onFocus={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    showTooltip(s.name, r.left + r.width / 2, r.top);
                  }}
                  onBlur={hideTooltip}
                  aria-label={s.name}
                  className="p-1.5 rounded-lg bg-[#0d1424]/90 border border-[#2c3f63] hover:border-[#6ec4f2] transition-colors cursor-pointer"
                >
                  <PoE2EntityIcon kind={s.kind} size={22} />
                </button>
              ))}
              <button
                type="button"
                onClick={() => onGo('arena')}
                className="ml-auto px-4 py-2 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] transition-colors cursor-pointer whitespace-nowrap"
              >
                Otwórz Arenę 3D
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          {[
            { label: 'Szacowany DPS', value: liveDps, sub: `Poziom ${liveLevel} · na żywo`, icon: 'spell-damage' as PoE2IconKind, col: '#e8d474', entity: undefined, action: () => onGo('arena') },
            { label: 'Czas Frost Bomb', value: '0.80 s', sub: 'Exposure 30→50%', icon: 'frost-bomb' as PoE2IconKind, col: '#6ec4f2', entity: 'Frost Bomb', action: () => openEntry('Frost Bomb') },
            { label: 'Ember Fusillade', value: '0.40 s', sub: 'Szybki trigger Orb', icon: 'ember-fusillade' as PoE2IconKind, col: '#ee8450', entity: 'Ember Fusillade', action: () => openEntry('Ember Fusillade') },
            { label: 'Cel pod CI', value: esGoal, sub: 'Energy Shield + 75 Res', icon: 'chaos-inoculation' as PoE2IconKind, col: '#c78ef5', entity: 'Chaos Inoculation', action: () => onGo('tree') },
          ].map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={k.action}
              onMouseEnter={k.entity ? (e) => showTooltip(k.entity!, e.clientX, e.clientY) : undefined}
              onMouseMove={k.entity ? (e) => moveTooltip(e.clientX, e.clientY) : undefined}
              onMouseLeave={k.entity ? hideTooltip : undefined}
              className="text-left bg-[#101727] border border-[#1f2c45] hover:border-[#2c3f63] rounded-2xl p-4 flex flex-col justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#90a1c4]">{k.label}</span>
                <PoE2EntityIcon kind={k.icon} size={20} />
              </div>
              <div className="font-mono-num text-2xl font-bold mt-2" style={{ color: k.col }}>
                {k.value}
              </div>
              <div className="text-[11px] text-[#7c8eb3]">{k.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Middle Bento Row: Interactive Radial Tree Preview + Orbs/Runes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-[#101727] border border-[#1f2c45] rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-lg text-[#eef2f9]">Drzewko pasywne Stormweaver</h2>
              <p className="text-xs text-[#90a1c4]">Najedź lub kliknij ikonę, aby sprawdzić nazwę EN/PL i efekt węzła</p>
            </div>
            <button
              type="button"
              onClick={() => onGo('tree')}
              className="text-xs text-[#6ec4f2] hover:underline whitespace-nowrap cursor-pointer"
            >
              Pełna mapa (pan/zoom) →
            </button>
          </div>
          <RadialPoE2TreePreview accentHex="#6ec4f2" compact />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <button
            type="button"
            onClick={() => onGo('skills')}
            className="relative h-36 rounded-2xl overflow-hidden border border-[#1f2c45] hover:border-[#6ec4f2] transition-colors flex items-end text-left cursor-pointer"
          >
            <img
              src={ASSET_IMAGES.orbs}
              alt="Kule craftingu i runy PoE2"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/45 to-transparent" />
            <div className="relative z-10 p-4">
              <div className="font-display text-base text-[#eef2f9]">Orby, runy i sloty ekwipunku</div>
              <div className="text-xs text-[#cfd8eb]">Kliknij dowolną ikonę po opis i priorytety</div>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2.5 flex-1">
            {CURRENCIES.slice(0, 6).map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => openEntry(c.name)}
                onMouseEnter={(e) => showTooltip(c.name, e.clientX, e.clientY)}
                onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                onMouseLeave={hideTooltip}
                onFocus={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  showTooltip(c.name, r.left + r.width / 2, r.top);
                }}
                onBlur={hideTooltip}
                className="text-left bg-[#101727] border border-[#1f2c45] hover:border-[#6ec4f2] rounded-xl p-3 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <PoE2EntityIcon kind={CURRENCY_ICON_MAP[c.name] || 'regal-orb'} size={24} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#eef2f9] truncate">{c.name}</div>
                  <div className="text-[10px] text-[#90a1c4] truncate">{c.use}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Animated Combat & Gameplay Video Showcase Row */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl text-[#eef2f9]">Zobacz walkę w akcji (symulacja + filmiki)</h2>
            <p className="text-xs text-[#90a1c4]">Przełączaj między interaktywną symulacją walki (offline) a prawdziwym filmikiem z gry (YouTube).</p>
          </div>
          <button
            type="button"
            onClick={() => onGo('skills')}
            className="text-xs text-[#6ec4f2] hover:underline whitespace-nowrap cursor-pointer"
          >
            Wszystkie 10 klejnotów →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: 'spark', title: 'Błyskawice: Spark + Orb of Storms', route: 'lightning' as BuildRoute, accent: '#e8d474' },
            { id: 'comet', title: 'Lód: Frost Bomb + Comet', route: 'cold' as BuildRoute, accent: '#6ec4f2' },
            { id: 'ember-fusillade', title: 'Ogień: Ember Fusillade + Firestorm', route: 'fire' as BuildRoute, accent: '#ee8450' },
          ].map((scene) => {
            const isActive = activeRoute === scene.route;
            return (
              <div
                key={scene.id}
                className={`bg-[#101727] border rounded-2xl p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                  isActive ? 'border-[#6ec4f2]' : 'border-[#1f2c45]'
                }`}
              >
                <SkillCombatMedia skillId={scene.id} height={172} />
                <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#1a253d]">
                  <div className="min-w-0">
                    <div className="text-[11px]" style={{ color: scene.accent }}>
                      {isActive ? 'Aktywna ścieżka' : 'Wariant żywiołu'}
                    </div>
                    <div className="text-sm font-semibold text-[#eef2f9] truncate">
                      <RichPoEText text={scene.title} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRoute(scene.route);
                      onGo('leveling');
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] whitespace-nowrap cursor-pointer"
                  >
                    Wybierz
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tactical Quick Tip + Quick Tools Bento Strip */}
      <QuickTipBanner onGo={onGo} />
      <QuickToolsStrip onGo={onGo} />

      {/* Compact Standalone HTML Download Banner */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#141d31] border border-[#2c3f63] shrink-0">
            <PoE2EntityIcon kind="sigil-of-power" size={26} />
          </div>
          <div>
            <h3 className="font-display text-base text-[#eef2f9]">Kompletne kompendium w jednym pliku .html</h3>
            <p className="text-xs text-[#90a1c4]">Wszystkie zakładki, osadzone grafiki PoE2, animacje skilli, radialne drzewko i symulator działają w 100% offline.</p>
          </div>
        </div>
        <a
          href="/poe2-czarodziejka-kompendium.html"
          download="poe2-czarodziejka-kompendium.html"
          className="px-4 py-2 text-xs font-semibold bg-[#e8d474] text-[#090d16] rounded-lg hover:bg-[#f2e28d] inline-flex items-center gap-2 whitespace-nowrap self-start sm:self-center"
        >
          <Download className="w-3.5 h-3.5" />
          Pobierz plik .html
        </a>
      </div>
    </div>
  );
};

export const BuildsTierSection: React.FC<{
  activeRoute: BuildRoute;
  onSelectRoute: (r: BuildRoute) => void;
  onGo: (page: string) => void;
}> = ({ activeRoute, onSelectRoute, onGo }) => (
  <div className="space-y-8 animate-panel">
    <div>
      <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Katalog buildów i ranking kampanijny</p>
      <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Tier lista Czarodziejki</h2>
      <p className="text-sm text-[#90a1c4] mt-2 max-w-2xl">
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
            className={`bg-[#101727] border rounded-xl p-5 flex flex-col md:flex-row gap-5 items-stretch ${
              activeRoute === b.id ? 'border-[#6ec4f2]' : 'border-[#1f2c45]'
            }`}
          >
            <div className="relative md:w-56 h-36 md:h-auto rounded-lg overflow-hidden bg-[#090d16] shrink-0">
              <img
                src={b.image}
                alt={b.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2.5 left-2.5 p-1 rounded-lg bg-[#090d16]/90 border border-[#2c3f63]">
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
                  <span className="text-[#90a1c4]">{b.verified ? 'Zweryfikowana pełna ścieżka' : 'Wariant tematyczny'}</span>
                </div>
                <h3 className="font-display text-xl text-[#eef2f9]">{b.title}</h3>
                <p className="text-sm text-[#cfd8eb]">
                  <RichPoEText text={b.summary} />
                </p>
                <p className="text-xs text-[#90a1c4] font-mono-num pt-1 leading-relaxed">
                  <RichPoEText text={b.progression} />
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1a253d]">
                <span className="text-xs text-[#90a1c4]">
                  <RichPoEText text={b.advice} />
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute(b.id);
                    onGo('leveling');
                  }}
                  className="px-4 py-2 text-xs font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1 cursor-pointer whitespace-nowrap"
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

    <TierMatrixPanel activeRoute={activeRoute} />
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
  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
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
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Planer postaci i progresja poziom po poziomie</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Leveling 5–90 i zapis builda</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Kierunek builda"
            value={activeRoute}
            onChange={(e) => onSelectRoute(e.target.value as BuildRoute)}
            className="bg-[#101727] border border-[#1f2c45] rounded-lg px-3 py-2 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
          >
            <option value="lightning">Błyskawice / Stormweaver</option>
            <option value="cold">Lód / Comet</option>
            <option value="fire">Ogień / Firestorm</option>
          </select>
          <select
            aria-label="Poziom postaci"
            value={level}
            onChange={(e) => onChangeLevel(Number(e.target.value))}
            className="bg-[#101727] border border-[#1f2c45] rounded-lg px-3 py-2 text-sm font-mono-num text-[#6ec4f2] focus:outline-none focus:border-[#6ec4f2]"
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
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#1a253d] pb-4">
          <div className="flex items-baseline gap-4">
            <span className="font-mono-num text-4xl font-semibold text-[#6ec4f2]">{level}</span>
            <div>
              <h3 className="font-display text-xl text-[#eef2f9]">{stage.act}</h3>
              <p className="text-xs text-[#90a1c4]">Zakres poziomów {stage.minLvl}–{stage.maxLvl} · kliknij dowolną ikonę po opis i staty</p>
            </div>
          </div>
          <div className="text-xs font-mono-num text-[#90a1c4] flex items-center gap-1.5">
            <PoE2EntityIcon kind="spell-damage" size={16} />
            Szacowany DPS: <span className="text-[#eef2f9]">{dpsResult.totalDps.toLocaleString('pl-PL')}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed">
          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#6ec4f2] mb-1">Główne umiejętności</div>
              <p className="text-[#eef2f9]"><RichPoEText text={stage.skills} /></p>
            </div>
            <div>
              <div className="text-xs text-[#6ec4f2] mb-1">Klejnoty wsparcia (Support Gems)</div>
              <p className="text-[#cfd8eb]"><RichPoEText text={stage.supports} /></p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#6ec4f2] mb-1">Priorytet ekwipunku</div>
              <p className="text-[#cfd8eb]"><RichPoEText text={stage.gear} /></p>
            </div>
            <div>
              <div className="text-xs text-[#6ec4f2] mb-1">Zadanie na tym etapie</div>
              <p className="text-[#cfd8eb]"><RichPoEText text={stage.task} /></p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#1a253d] space-y-2">
          <div className="text-xs text-[#6ec4f2]">Drzewko pasywne</div>
          <p className="text-sm text-[#eef2f9]"><RichPoEText text={stage.tree} /></p>
          <p className="text-xs text-[#90a1c4]"><RichPoEText text={routeNote} /></p>
        </div>
      </div>

      {/* Boss Rotation with Visual Split Header & Spell Icons */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl overflow-hidden">
        <div className="relative h-40 overflow-hidden bg-[#090d16]">
          <img
            src={ASSET_IMAGES.frostSigil}
            alt="Rotacja Frost Bomb i Sigil of Power na bossa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101727] via-[#101727]/50 to-transparent" />
          <div className="absolute bottom-4 left-6">
            <h3 className="font-display text-xl text-[#eef2f9]">Rotacja na bossów</h3>
            <p className="text-xs text-[#cfd8eb]">Kliknij dowolny krok, aby otworzyć podsumowanie umiejętności i jej statystyki.</p>
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {BOSS_ROTATION.map((r) => {
            const bossEntity = BOSS_ENTITY_MAP[r.step] || 'Frost Bomb';
            return (
              <div
                key={r.step}
                role="button"
                tabIndex={0}
                onClick={() => openEntry(bossEntity)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openEntry(bossEntity);
                  }
                }}
                onMouseEnter={(e) => showTooltip(bossEntity, e.clientX, e.clientY)}
                onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                onMouseLeave={hideTooltip}
                className="text-left bg-[#141d31] border border-[#1f2c45] hover:border-[#6ec4f2] rounded-xl p-4 space-y-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="p-1.5 rounded-lg bg-[#090d16] border border-[#2c3f63]">
                    <PoE2EntityIcon kind={BOSS_ICON_MAP[r.step] || 'spark'} size={24} />
                  </div>
                  <span className="font-mono-num text-xs text-[#6ec4f2]">Krok {r.step}</span>
                </div>
                <div className="font-medium text-sm text-[#eef2f9]">
                  <RichPoEText text={r.title} />
                </div>
                <p className="text-xs text-[#90a1c4] leading-relaxed">
                  <RichPoEText text={r.detail} />
                </p>
              </div>
            );
          })}
        </div>

        {/* Boss Rotation Gameplay Video */}
        <div className="px-6 pb-6 pt-2 border-t border-[#1a253d] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <div className="text-xs text-[#e8d474] font-medium">Filmik z rzeczywistej walki</div>
            <h4 className="font-display text-lg text-[#eef2f9]">{BOSS_ROTATION_VIDEO.title}</h4>
            <p className="text-xs text-[#90a1c4] leading-relaxed">
              {BOSS_ROTATION_VIDEO.summary}
            </p>
          </div>
          <div className="lg:col-span-7">
            <VideoEmbedFacade
              clip={BOSS_ROTATION_VIDEO}
              fallbackBackdrop={ASSET_IMAGES.frostSigil}
              heightClass="aspect-video max-h-[300px]"
            />
          </div>
        </div>
      </div>

      {/* Interactive Rotation Combo Trainer & Act Boss Cheat-Sheet */}
      <RotationComboTrainer />
      <BossEncountersPanel />

      {/* Save Plan */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg text-[#eef2f9]">Zapisz bieżący plan builda</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            placeholder="Nazwa zapisu (np. Stormweaver Akt 2)"
            className="bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3.5 py-2 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notatka (np. szukam kosturu +3 Lightning)"
            className="bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3.5 py-2 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
          />
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-sm font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] cursor-pointer"
          >
            Zapisz konfigurację
          </button>
          {saveMsg && <span className="text-xs text-[#7ec296]">{saveMsg}</span>}
        </div>
      </div>
    </div>
  );
};

export const SkillsGearSection: React.FC<{
  onTrySkillInArena?: (skillId: string) => void;
}> = ({ onTrySkillInArena }) => {
  const [elemFilter, setElemFilter] = useState<'all' | BuildRoute>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expanded, setExpanded] = useState<string>('frost-bomb');
  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = COMPENDIUM_SKILLS.filter((s) => {
    if (elemFilter !== 'all' && s.element !== elemFilter) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      s.name,
      s.plName,
      s.role,
      s.description,
      s.supportsEarly,
      s.supportsLate,
      s.gearAndPassives,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="space-y-12 animate-panel">
      {/* Skills */}
      <div className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Aktywne klejnoty i wsparcia</p>
            <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Umiejętności Czarodziejki</h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7c8eb3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Szukaj skilla, wsparcia lub roli..."
                aria-label="Szukaj umiejętności"
                className="w-full sm:w-64 pl-9 pr-3 py-1.5 text-xs bg-[#101727] border border-[#1f2c45] rounded-lg text-[#eef2f9] placeholder:text-[#7c8eb3] focus:outline-none focus:border-[#6ec4f2]"
              />
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#101727] border border-[#1f2c45] rounded-lg w-fit">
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
                      ? 'bg-[#6ec4f2] text-[#090d16]'
                      : 'text-[#90a1c4] hover:text-[#eef2f9]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-8 text-center text-sm text-[#90a1c4]">
            Brak umiejętności pasujących do wyszukiwania „{searchQuery}”.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filtered.map((sk) => {
            const isOpen = expanded === sk.id;
            const iconKind = sk.id as PoE2IconKind;
            return (
              <div
                key={sk.id}
                className={`bg-[#101727] border rounded-xl overflow-hidden transition-colors ${
                  isOpen ? 'border-[#6ec4f2]' : 'border-[#1f2c45]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? '' : sk.id)}
                  onMouseEnter={(e) => showTooltip(sk.name, e.clientX, e.clientY)}
                  onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                  onMouseLeave={hideTooltip}
                  className="w-full p-4 flex items-center gap-4 text-left cursor-pointer hover:bg-[#141d31] transition-colors"
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#1f2c45] shrink-0">
                    <img
                      src={sk.id === 'frost-bomb' || sk.id === 'elemental-weakness' ? ASSET_IMAGES.frostSigil : sk.image}
                      alt={sk.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[#090d16]/45 flex items-center justify-center">
                      <PoE2EntityIcon kind={iconKind} size={30} />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-[#90a1c4] flex items-center gap-2">
                      <span>
                        {sk.element === 'cold' ? 'Lód' : sk.element === 'fire' ? 'Ogień' : 'Błyskawice'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{sk.role}</span>
                    </div>
                    <h3 className="font-display text-lg text-[#eef2f9] truncate">
                      {sk.name}{' '}
                      <span className="text-xs font-sans font-normal text-[#9ddbff]">({sk.plName})</span>
                    </h3>
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-3 border-t border-[#1f2c45] space-y-3 text-xs leading-relaxed">
                    <SkillCombatMedia skillId={sk.id} height={184} />
                    <p className="text-sm text-[#e6edf8]">
                      <RichPoEText text={sk.description} />
                    </p>
                    <div>
                      <div className="text-[#6ec4f2] font-medium mb-0.5">Wczesne wsparcia</div>
                      <div className="text-[#cfd8eb]"><RichPoEText text={sk.supportsEarly} /></div>
                    </div>
                    <div>
                      <div className="text-[#6ec4f2] font-medium mb-0.5">Wsparcia rozwinięte / endgame</div>
                      <div className="text-[#cfd8eb]"><RichPoEText text={sk.supportsLate} /></div>
                    </div>
                    <div>
                      <div className="text-[#6ec4f2] font-medium mb-0.5">Przedmioty i pasywy</div>
                      <div className="text-[#90a1c4]"><RichPoEText text={sk.gearAndPassives} /></div>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openEntry(sk.name)}
                        className="px-3.5 py-2 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Podsumowanie i statystyki (PoE2DB)
                      </button>
                      {onTrySkillInArena && (
                        <button
                          type="button"
                          onClick={() => onTrySkillInArena(sk.id)}
                          className="px-3.5 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#e8d474] rounded-lg hover:border-[#e8d474] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          Przetestuj w Arenie 3D →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* Gear Feature Split with Armor Relics + Staff Art + Slot Icons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pt-6 border-t border-[#1f2c45]">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-xl overflow-hidden border border-[#1f2c45] bg-[#0d121f] h-56 lg:flex-1">
            <img
              src={ASSET_IMAGES.staff}
              alt="Rytualny kostur Czarodziejki z kryształem burzy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="rounded-xl overflow-hidden border border-[#1f2c45] bg-[#0d121f] h-56 lg:flex-1">
            <img
              src={ASSET_IMAGES.armor}
              alt="Ekwipunek Czarodziejki: tiara, szata, amulet, buty, pierścień i fokus"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-2xl text-[#eef2f9]">Priorytety ekwipunku slot po slocie</h3>
            <p className="text-xs text-[#90a1c4] mt-1">Kliknij slot lub statystykę, aby otworzyć pełny opis i wskazówki.</p>
          </div>
          <div className="divide-y divide-[#1a253d] max-h-[460px] overflow-y-auto scrollbar-thin pr-2">
            {GEAR_SLOTS.map((g) => (
              <div key={g.slot} className="py-3.5 flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => openEntry(SLOT_ENTITY_MAP[g.slot] || 'Staff')}
                  onMouseEnter={(e) => showTooltip(SLOT_ENTITY_MAP[g.slot] || 'Staff', e.clientX, e.clientY)}
                  onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                  onMouseLeave={hideTooltip}
                  aria-label={`Pokaż szczegóły: ${g.slot}`}
                  className="p-2 rounded-xl bg-[#141d31] border border-[#2c3f63] hover:border-[#6ec4f2] transition-colors shrink-0 cursor-pointer"
                >
                  <PoE2EntityIcon kind={SLOT_ICON_MAP[g.slot] || 'staff'} size={28} />
                </button>
                <div className="space-y-1 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => openEntry(SLOT_ENTITY_MAP[g.slot] || 'Staff')}
                    onMouseEnter={(e) => showTooltip(SLOT_ENTITY_MAP[g.slot] || 'Staff', e.clientX, e.clientY)}
                    onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                    onMouseLeave={hideTooltip}
                    className="font-medium text-sm text-[#6ec4f2] hover:underline cursor-pointer text-left"
                  >
                    {g.slot}
                  </button>
                  <div className="text-xs font-mono-num text-[#eef2f9] leading-relaxed">
                    <RichPoEText text={g.priority} />
                  </div>
                  <div className="text-xs text-[#90a1c4]">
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
        <h3 className="font-display text-xl text-[#eef2f9]">Kamienie milowe ekwipunku</h3>

        <div className="md:hidden space-y-3">
          {GEAR_MILESTONES.map((m) => (
            <div key={m.stage} className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-[#1a253d] pb-2">
                <span className="font-mono-num font-semibold text-[#6ec4f2]">{m.stage}</span>
                <span className="inline-flex items-center gap-1.5 text-[#90a1c4]">
                  <PoE2EntityIcon kind="staff" size={15} />
                  <span>Progresja bazy</span>
                </span>
              </div>
              <div>
                <div className="text-[11px] text-[#90a1c4] mb-0.5">Przykładowe bazy</div>
                <div className="text-[#eef2f9] leading-relaxed"><RichPoEText text={m.items} /></div>
              </div>
              <div>
                <div className="text-[11px] text-[#90a1c4] mb-0.5">Runy</div>
                <div className="text-[#cfd8eb] leading-relaxed">
                  <RichPoEText text={m.runes} />
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#90a1c4] mb-0.5">Główny cel</div>
                <div className="text-[#cfd8eb] leading-relaxed"><RichPoEText text={m.goal} /></div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block bg-[#101727] border border-[#1f2c45] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[660px]">
            <thead className="bg-[#141d31] text-[#6ec4f2] text-xs">
              <tr>
                <th className="py-3 px-4 font-semibold">Etap</th>
                <th className="py-3 px-4 font-semibold">Przykładowe bazy</th>
                <th className="py-3 px-4 font-semibold">Runy</th>
                <th className="py-3 px-4 font-semibold">Główny cel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a253d] text-xs">
              {GEAR_MILESTONES.map((m) => (
                <tr key={m.stage} className="hover:bg-[#141d31]">
                  <td className="py-3 px-4 font-mono-num text-[#6ec4f2] whitespace-nowrap">{m.stage}</td>
                  <td className="py-3 px-4 text-[#eef2f9] leading-relaxed">
                    <RichPoEText text={m.items} />
                  </td>
                  <td className="py-3 px-4 text-[#90a1c4] leading-relaxed">
                    <RichPoEText text={m.runes} />
                  </td>
                  <td className="py-3 px-4 text-[#cfd8eb] leading-relaxed">
                    <RichPoEText text={m.goal} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Currencies & Crafting with Dedicated Artwork Banner & Animated Orb Icons */}
      <div className="space-y-5 pt-4 border-t border-[#1f2c45]">
        <div className="relative rounded-2xl overflow-hidden border border-[#1f2c45] min-h-[190px] flex items-end">
          <img
            src={ASSET_IMAGES.orbs}
            alt="Kule craftingu i runy z Path of Exile 2"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/55 to-transparent" />
          <div className="relative z-10 p-6">
            <h3 className="font-display text-2xl text-[#eef2f9]">Waluty craftingu, orby i runy</h3>
            <p className="text-xs text-[#cfd8eb] mt-1">Kliknij dowolną kulę lub runę, aby zobaczyć zastosowanie, priorytet i wskazówki.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURRENCIES.map((c) => (
            <div
              key={c.name}
              role="button"
              tabIndex={0}
              onClick={() => openEntry(c.name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openEntry(c.name);
                }
              }}
              onMouseEnter={(e) => showTooltip(c.name, e.clientX, e.clientY)}
              onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
              onMouseLeave={hideTooltip}
              className="text-left bg-[#101727] border border-[#1f2c45] hover:border-[#6ec4f2] rounded-xl p-4 flex items-start gap-4 transition-colors cursor-pointer"
            >
              <div className="p-2.5 rounded-xl bg-[#141d31] border border-[#2c3f63] shrink-0">
                <PoE2EntityIcon kind={CURRENCY_ICON_MAP[c.name] || 'regal-orb'} size={34} />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-[#90a1c4]">{c.use}</div>
                <div className="font-display text-base text-[#eef2f9]">{c.name}</div>
                <p className="text-xs text-[#cfd8eb] leading-relaxed">
                  <RichPoEText text={c.tip} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Spirit Budget Calculator & Item Drop Evaluator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4 border-t border-[#1f2c45]">
        <SpiritBudgetCalculator />
        <ItemScoreEvaluator />
      </div>

      {/* Chase Uniques */}
      <ChaseUniquesPanel />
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
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl text-[#eef2f9]">
            {user ? `Konto: ${user.displayName || 'Exile'}` : 'Synchronizacja w chmurze (Firebase)'}
          </h2>
          <p className="text-xs text-[#90a1c4]">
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
            className="px-4 py-2 text-xs font-medium border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] flex items-center gap-2 cursor-pointer whitespace-nowrap self-start sm:self-center"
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
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#eef2f9]">Dziennik postępu kampanii</h3>
            <p className="text-xs font-mono-num text-[#6ec4f2] mt-0.5">
              {checkedIds.length} / {CHECKLIST_ITEMS.length} wykonane ({progressPct}%)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportHtml}
              className="px-3.5 py-1.5 text-xs font-medium bg-[#6ec4f2] text-[#090d16] rounded-md hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Eksportuj poradnik (.html)
            </button>
            <button
              type="button"
              onClick={onClearChecks}
              className="px-3 py-1.5 text-xs border border-[#2c3f63] text-[#90a1c4] rounded-md hover:border-[#e17c7c] hover:text-[#eef2f9] cursor-pointer"
            >
              Wyczyść checklistę
            </button>
          </div>
        </div>

        <div className="h-2 w-full bg-[#17223a] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#6ec4f2] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {CHECKLIST_ITEMS.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <label
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-[#141d31] border border-[#1f2c45] cursor-pointer hover:border-[#2c3f63]"
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => onToggleCheck(item.id)}
                  className="mt-0.5 w-4 h-4 accent-[#6ec4f2] shrink-0"
                />
                <span className={`text-xs leading-relaxed ${done ? 'text-[#7ec296] line-through' : 'text-[#e6edf8]'}`}>
                  <RichPoEText text={item.label} />
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Saved Builds & Benchmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg text-[#eef2f9]">Zapisane buildy</h3>
          {savedBuilds.length === 0 ? (
            <p className="text-xs text-[#7c8eb3]">
              Brak zapisanych buildów. Zapisz konfigurację w sekcji Leveling i Planer.
            </p>
          ) : (
            <div className="divide-y divide-[#1a253d]">
              {savedBuilds.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-[#eef2f9]">{b.name}</div>
                    <div className="text-xs text-[#90a1c4] font-mono-num">
                      {routeLabel(b.route)} · poz. {b.level} · {b.estimatedDps.toLocaleString('pl-PL')} DPS
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadBuild(b)}
                      className="px-2.5 py-1 text-xs border border-[#2c3f63] text-[#6ec4f2] rounded hover:border-[#6ec4f2] cursor-pointer"
                    >
                      Wczytaj
                    </button>
                    <button
                      type="button"
                      aria-label={`Usuń build ${b.name}`}
                      onClick={() => onDeleteBuild(b.id)}
                      className="p-1.5 text-[#90a1c4] hover:text-[#e17c7c] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg text-[#eef2f9]">Historia testów DPS (Arena 3D)</h3>
          {benchmarks.length === 0 ? (
            <p className="text-xs text-[#7c8eb3]">
              Brak zapisanych pomiarów. Przetestuj build na Arenie 3D i kliknij „Zapisz test”.
            </p>
          ) : (
            <div className="divide-y divide-[#1a253d]">
              {benchmarks.map((bm) => (
                <div key={bm.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-medium text-[#eef2f9] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#7ec296]" />
                      {bm.label}
                    </div>
                    <div className="text-[#90a1c4] font-mono-num">
                      {bm.skillName} · {bm.castsPerSec}/s · Crit {bm.effectiveCrit}%
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-semibold text-[#6ec4f2]">
                    {bm.dps.toLocaleString('pl-PL')} DPS
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Atlas Farming Strategies & Mechanics Glossary */}
      <AtlasStrategiesPanel />
      <GlossaryPanel />

      {/* Sources */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-xl text-[#eef2f9]">Źródła i wiarygodność</h3>
        <div className="divide-y divide-[#1a253d]">
          {SOURCES_LIST.map((src) => (
            <div key={src.url} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium text-[#eef2f9]">{src.title}</div>
                <div className="text-xs text-[#90a1c4]">{src.desc}</div>
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#6ec4f2] hover:underline flex items-center gap-1 whitespace-nowrap"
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
