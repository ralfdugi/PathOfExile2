import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  Flame,
  LayoutDashboard,
  Layers,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { ASSET_IMAGES, BUILD_ROUTES, COMPENDIUM_SKILLS, CURRENCIES, GEAR_SLOTS } from '../data/poe2Data';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import { RadialPoE2TreePreview } from './RadialPoE2TreePreview';
import { RichPoEText } from './EntityInspector';

export type DesignOptionId = 1 | 2 | 3 | 4 | 5;

export interface DesignOptionMeta {
  id: DesignOptionId;
  key: string;
  name: string;
  inspiration: string;
  paletteDesc: string;
  summary: string;
  strengths: string[];
  screenshot: string;
  accent: string;
}

export const DESIGN_OPTIONS: DesignOptionMeta[] = [
  {
    id: 1,
    key: 'obsidian-sanctum',
    name: 'Opcja 1 · Obsidian Sanctum',
    inspiration: 'Styl d4guides.gg/pl (rozbudowany portal ARPG)',
    paletteDesc: 'Głęboki obsydian · Antyczne złoto · Szafir',
    summary:
      'Panoramiczny baner katedry Wraeclast z Czarodziejką, 3 karty ścieżek żywiołów w złotych ramach, sekcja kultowych klejnotów i walut z żywymi ikonami oraz radialna mapa drzewka.',
    strengths: [
      'Bardzo bogaty, filmowy klimat dark-fantasy od pierwszej sekundy',
      'Każda umiejętność, runa i slot ma ikonę i opis pod ręką',
      'Najbardziej naturalny rozwój obecnego układu',
    ],
    screenshot: '/assets/options/opcja-1.png',
    accent: '#d9b468',
  },
  {
    id: 2,
    key: 'editorial-codex',
    name: 'Opcja 2 · Editorial Codex',
    inspiration: 'Styl Maxroll.gg (profesjonalny poradnik e-sportowy)',
    paletteDesc: 'Chłodny grafit · Kość słoniowa · Złoty bursztyn',
    summary:
      'Stały boczny spis treści po lewej stronie, uporządkowany układ redakcyjny jak w encyklopedii, tabela Tier listy z ikonami i czytelna oś levelingu 5–90 z rotacją bossów.',
    strengths: [
      'Błyskawiczne skakanie po sekcjach (spis treści zawsze widoczny)',
      'Najwyższa czytelność przy długich tabelach i opisach wsparć',
      'Standard uwielbiany przez graczy PoE i Diablo',
    ],
    screenshot: '/assets/options/opcja-2.png',
    accent: '#e2a856',
  },
  {
    id: 3,
    key: 'meta-hub',
    name: 'Opcja 3 · Meta Hub Dashboard',
    inspiration: 'Styl Mobalytics.gg (nowoczesny pulpit gracza)',
    paletteDesc: 'Głęboki granat · Cyjan lodu · Złoto burzy',
    summary:
      'Pionowy pasek ikon po lewej i dynamiczna siatka Bento: aktywny build, paski umiejętności i rotacji, szybkie KPI (DPS, ES, Mana), waluty craftingu i interaktywne drzewko Stormweaver.',
    strengths: [
      'Wszystkie kluczowe dane widoczne naraz na jednym ekranie',
      'Świetnie eksponuje ikonki klejnotów, run i ekwipunku',
      'Wygląda jak zaawansowana aplikacja gamingowa (Companion App)',
    ],
    screenshot: '/assets/options/opcja-3.png',
    accent: '#6ec4f2',
  },
  {
    id: 4,
    key: 'arcane-atlas',
    name: 'Opcja 4 · Arcane Atlas Planner',
    inspiration: 'Styl poe2planner.app (tree-first narzędzie)',
    paletteDesc: 'Ciemny łupkowy · Brąz astrolabium · Złote ścieżki',
    summary:
      'Radialne drzewko pasywne Północnej strefy Inteligencji (Sorceress / Stormweaver) jako główny bohater strony głównej z panelem bocznym klejnotów, ekwipunku i szybkich statystyk.',
    strengths: [
      'Drzewko dokładnie w układzie radialnym jak w grze PoE2',
      'Szybka inspekcja gałęzi NW (ES/CI) oraz NE (Żywioły/Crit)',
      'Idealne dla graczy nastawionych na planowanie i testowanie',
    ],
    screenshot: '/assets/options/opcja-4.png',
    accent: '#d4b370',
  },
  {
    id: 5,
    key: 'crimson-grimoire',
    name: 'Opcja 5 · Crimson-Gold Grimoire',
    inspiration: 'Gotycka księga Wraeclast / Lore PoE2',
    paletteDesc: 'Aksamitna czerń · Karmin Oriath · Stare złoto',
    summary:
      'Monumentalna, symetryczna księga poradnika z ozdobną typografią, karminowo-złotymi liniami, galerią ołtarza klejnotów i rozdziałami z bogatymi grafikami umiejętności oraz przedmiotów.',
    strengths: [
      'Wyjątkowy, niepowtarzalny klimat oryginalnego Path of Exile 2',
      'Bardzo luksusowy i „bogaty” charakter wizualny',
      'Silny podział na rozdziały księgi z animowanymi symbolami',
    ],
    screenshot: '/assets/options/opcja-5.png',
    accent: '#d85c5c',
  },
];

const FEATURE_SKILLS = COMPENDIUM_SKILLS.slice(0, 6);
const FEATURE_ORBS = CURRENCIES.slice(0, 6);
const FEATURE_SLOTS = GEAR_SLOTS.slice(0, 6);

const CURRENCY_ICON: Record<string, PoE2IconKind> = {
  'Orb of Transmutation': 'orb-transmutation',
  'Orb of Augmentation': 'orb-augmentation',
  'Regal Orb': 'regal-orb',
  'Exalted Orb': 'exalted-orb',
  Runy: 'rune',
  'Lesser Jeweller’s Orb': 'jewellers-orb',
};

const CURRENCY_SHORT: Record<string, string> = {
  'Orb of Transmutation': 'Transmute',
  'Orb of Augmentation': 'Augment',
  'Regal Orb': 'Regal',
  'Exalted Orb': 'Exalted',
  Runy: 'Runy',
  'Lesser Jeweller’s Orb': 'Jeweller’s',
};

const SLOT_ICON: Record<string, PoE2IconKind> = {
  'Broń główna (Kostur)': 'staff',
  'Weapon Set II (Chiming Staff)': 'chiming-staff',
  Hełm: 'helm',
  Napierśnik: 'chest',
  Rękawice: 'gloves',
  Buty: 'boots',
};

// ---------------- OPTION 1: OBSIDIAN SANCTUM (d4guides.gg/pl) ----------------
const Option1ObsidianSanctum: React.FC<{ onGoCompendium?: () => void }> = ({ onGoCompendium }) => (
  <div className="min-h-screen bg-[#0c0e13] text-[#f2efe9]">
    <header className="sticky top-0 z-20 h-16 px-6 md:px-10 flex items-center justify-between gap-8 bg-[#0c0e13]/95 border-b border-[#2b261d]">
      <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <PoE2EntityIcon kind="sigil-of-power" size={22} />
        <span className="font-display text-lg tracking-wider text-[#f2efe9]">
          PoE2 <span className="text-[#d9b468]">Kompendium</span>
        </span>
      </div>
      <nav className="hidden md:flex items-center gap-6 text-sm text-[#b9c0cf]">
        {['Start', 'Buildy', 'Leveling 5–90', 'Umiejętności', 'Drzewko', 'Ekwipunek'].map((item, i) => (
          <span key={item} className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${i === 0 ? 'text-[#d9b468] border-b border-[#d9b468]' : 'hover:text-[#f2efe9]'}`}>
            {item}
          </span>
        ))}
      </nav>
      <button type="button" onClick={onGoCompendium} className="px-4 py-2 text-xs font-semibold bg-[#d9b468] text-[#0c0e13] rounded-lg hover:bg-[#e8c882] whitespace-nowrap shrink-0 cursor-pointer">
        Arena 3D
      </button>
    </header>

    <main className="max-w-[1320px] mx-auto px-6 py-8 space-y-10">
      {/* Rich Gothic Hero */}
      <div className="relative rounded-2xl overflow-hidden border border-[#3d3424] min-h-[410px] flex items-end">
        <img src={ASSET_IMAGES.cathedral} alt="Czarodziejka w katedrze Wraeclast" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e13] via-[#0c0e13]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c0e13]/90 via-[#0c0e13]/40 to-transparent" />
        <div className="relative z-10 p-8 md:p-12 max-w-2xl space-y-4">
          <p className="text-xs text-[#d9b468] tracking-wide flex items-center gap-2">
            <PoE2EntityIcon kind="spark" size={16} />
            <span>Path of Exile 2 · Sorceress → Stormweaver · Patch 1.0 / 1.0.1</span>
          </p>
          <h1 className="font-display text-3xl md:text-5xl leading-[1.08] text-balance text-[#f7f3ea]">
            Bogaty Przewodnik Czarodziejki i Planer Buildów
          </h1>
          <p className="text-sm text-[#d4d8e2] leading-relaxed">
            Kompletne ścieżki <RichPoEText text="Spark, Ember Fusillade, Orb of Storms i Frost Bomb" /> z radialnym drzewkiem jak w grze, ikonami każdego przedmiotu i symulacją 3D.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={onGoCompendium} className="px-5 py-2.5 text-sm font-semibold bg-[#d9b468] text-[#0c0e13] rounded-lg inline-flex items-center gap-2 cursor-pointer">
              <PoE2EntityIcon kind="orb-of-storms" size={18} />
              Uruchom Arenę 3D
            </button>
            <span className="px-5 py-2.5 text-sm font-medium bg-[#181c26]/90 border border-[#4a4132] text-[#f2efe9] rounded-lg inline-flex items-center gap-2">
              <PoE2EntityIcon kind="staff" size={18} />
              Plan Levelingu 5–90
            </span>
          </div>
        </div>
      </div>

      {/* 3 Build Routes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {BUILD_ROUTES.map((b) => (
          <div key={b.id} className="bg-[#13161e] border border-[#2f2a22] rounded-xl overflow-hidden flex flex-col">
            <div className="relative h-40 overflow-hidden">
              <img src={b.image} alt={b.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#13161e] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-[#0c0e13]/90 border border-[#433928]">
                  <PoE2EntityIcon kind={b.id === 'cold' ? 'comet' : b.id === 'fire' ? 'firestorm' : 'spark'} size={24} />
                </div>
                <span className="text-xs font-semibold" style={{ color: b.accentColor }}>{b.tierLabel}</span>
              </div>
            </div>
            <div className="p-5 space-y-2">
              <h3 className="font-display text-lg text-[#f2efe9]">{b.title}</h3>
              <p className="text-xs text-[#aeb5c4] leading-relaxed"><RichPoEText text={b.summary} /></p>
            </div>
          </div>
        ))}
      </div>

      {/* Skill Gems & Orbs Showcase Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#2f2a22] min-h-[260px] flex items-end">
          <img src={ASSET_IMAGES.gemsAltar} alt="Ołtarz klejnotów umiejętności PoE2" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e13] via-[#0c0e13]/35 to-transparent" />
          <div className="relative z-10 p-5">
            <h2 className="font-display text-xl text-[#f2efe9]">Klejnoty, waluty i runy</h2>
            <p className="text-xs text-[#cfd4df]">Każda nazwa ma przypisaną animowaną grafikę i podsumowanie PoE2DB.</p>
          </div>
        </div>
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {FEATURE_SKILLS.map((sk) => (
            <div key={sk.id} className="bg-[#13161e] border border-[#2a2e3b] rounded-xl p-3.5 flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-[#1b202d] border border-[#323a4d] shrink-0">
                <PoE2EntityIcon kind={sk.id as PoE2IconKind} size={26} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#f2efe9] truncate">{sk.name}</div>
                <div className="text-[11px] text-[#98a1b5] truncate">{sk.plName}</div>
              </div>
            </div>
          ))}
          {FEATURE_ORBS.slice(0, 3).map((c) => (
            <div key={c.name} className="bg-[#13161e] border border-[#383024] rounded-xl p-3.5 flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-[#1e1b14] border border-[#463b2a] shrink-0">
                <PoE2EntityIcon kind={CURRENCY_ICON[c.name] || 'regal-orb'} size={24} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#f2efe9] truncate">{c.name}</div>
                <div className="text-[11px] text-[#d9b468] truncate">{c.use}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Radial Passive Tree Preview */}
      <RadialPoE2TreePreview accentHex="#d9b468" compact />
    </main>
  </div>
);

// ---------------- OPTION 2: EDITORIAL CODEX (Maxroll.gg) ----------------
const Option2EditorialCodex: React.FC<{ onGoCompendium?: () => void }> = ({ onGoCompendium }) => (
  <div className="min-h-screen bg-[#101218] text-[#eef0f4]">
    <header className="sticky top-0 z-20 h-14 px-6 flex items-center justify-between gap-8 bg-[#141720] border-b border-[#252b38]">
      <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
        <PoE2EntityIcon kind="spell-damage" size={20} />
        <span className="font-display text-base tracking-wide text-[#f4f1ea]">
          PoE2 <span className="text-[#e2a856]">Codex</span>
        </span>
      </div>
      <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#a9b2c4]">
        <span className="text-[#e2a856] whitespace-nowrap">Poradnik</span>
        <span className="whitespace-nowrap">Tier Lista</span>
        <span className="whitespace-nowrap">Klejnoty & Wsparcia</span>
        <span className="whitespace-nowrap">Drzewko Pasywne</span>
        <span className="whitespace-nowrap">Kalkulator</span>
      </nav>
      <button type="button" onClick={onGoCompendium} className="px-4 py-1.5 text-xs font-semibold bg-[#e2a856] text-[#101218] rounded cursor-pointer whitespace-nowrap shrink-0">
        Otwórz Arenę 3D
      </button>
    </header>

    <div className="max-w-[1380px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sticky Left Editorial Table of Contents (Maxroll style) */}
      <aside className="lg:col-span-3 lg:sticky lg:top-20 bg-[#141720] border border-[#252b38] rounded-xl p-4 space-y-4">
        <div>
          <div className="text-[11px] font-medium text-[#e2a856] mb-2">Spis treści poradnika</div>
          <nav className="space-y-1 text-xs">
            {[
              { label: '01. Przegląd i Tier Lista', icon: 'spark' as PoE2IconKind, active: true },
              { label: '02. Karta Levelingu 5–90', icon: 'cast-speed' as PoE2IconKind },
              { label: '03. Umiejętności i rotacja', icon: 'frost-bomb' as PoE2IconKind },
              { label: '04. Drzewko Stormweaver', icon: 'sigil-of-power' as PoE2IconKind },
              { label: '05. Ekwipunek slot po slocie', icon: 'staff' as PoE2IconKind },
              { label: '06. Waluty, orby i runy', icon: 'regal-orb' as PoE2IconKind },
            ].map((it) => (
              <div key={it.label} className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg ${it.active ? 'bg-[#1f2431] text-[#f4f1ea] font-medium' : 'text-[#9aa4b8]'}`}>
                <PoE2EntityIcon kind={it.icon} size={16} />
                <span>{it.label}</span>
              </div>
            ))}
          </nav>
        </div>

        <div className="pt-3 border-t border-[#252b38] space-y-2">
          <div className="text-[11px] text-[#9aa4b8]">Kluczowe statystyki startu</div>
          {[
            { label: 'Priorytet broni', val: '+Spell Levels', icon: 'staff' as PoE2IconKind },
            { label: 'Baza obrony', val: 'Energy Shield', icon: 'energy-shield' as PoE2IconKind },
            { label: 'Debuff bossa', val: 'Frost Bomb', icon: 'exposure' as PoE2IconKind },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between text-xs py-1">
              <span className="flex items-center gap-1.5 text-[#a9b2c4]"><PoE2EntityIcon kind={s.icon} size={14} />{s.label}</span>
              <span className="font-mono-num text-[#f4f1ea]">{s.val}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Editorial Column */}
      <main className="lg:col-span-9 space-y-6">
        <div className="relative rounded-xl overflow-hidden border border-[#2a3140] min-h-[250px] flex items-end">
          <img src={ASSET_IMAGES.cathedral} alt="Stormweaver poradnik redakcyjny" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover object-[50%_20%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101218]/92 via-[#101218]/65 to-transparent" />
          <div className="relative z-10 p-7 max-w-2xl space-y-2.5">
            <div className="text-xs text-[#e2a856]">Sorceress → Stormweaver · Aktualizacja 1.0.1</div>
            <h1 className="font-display text-3xl md:text-4xl text-[#f4f1ea] text-balance">Kompletny Poradnik Levelingu i Endgame</h1>
            <p className="text-sm text-[#cbd2e0] leading-relaxed">
              Przejrzysta struktura jak w najlepszych encyklopediach ARPG — każda nazwa zaklęcia, pasywa i przedmiotu ma własną grafikę i zweryfikowane statystyki PoE2DB.
            </p>
          </div>
        </div>

        {/* Clean Structured Tier Table */}
        <div className="bg-[#141720] border border-[#252b38] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#252b38] flex items-center justify-between">
            <h2 className="font-display text-lg text-[#f4f1ea]">01. Porównanie ścieżek buildów</h2>
            <span className="text-xs text-[#9aa4b8]">3 warianty kampanii</span>
          </div>
          <div className="divide-y divide-[#222735]">
            {BUILD_ROUTES.map((b) => (
              <div key={b.id} className="px-5 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-4 flex items-center gap-3">
                  <img src={b.image} alt={b.title} referrerPolicy="no-referrer" className="w-16 h-11 rounded object-cover border border-[#2f3646] shrink-0" />
                  <div>
                    <div className="text-xs font-mono-num font-bold" style={{ color: b.accentColor }}>Tier {b.tier}</div>
                    <div className="text-sm font-semibold text-[#f4f1ea]">{b.title}</div>
                  </div>
                </div>
                <div className="md:col-span-6 text-xs text-[#bcc4d4] leading-relaxed"><RichPoEText text={b.progression} /></div>
                <div className="md:col-span-2 flex md:justify-end">
                  <span className="px-3 py-1.5 text-xs font-medium bg-[#1f2431] border border-[#343c4f] text-[#f4f1ea] rounded whitespace-nowrap">Wybierz</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side-by-side Gems + Radial Tree */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[#141720] border border-[#252b38] rounded-xl p-5 space-y-3">
            <h3 className="font-display text-base text-[#f4f1ea]">02. Główne umiejętności</h3>
            <div className="space-y-2">
              {FEATURE_SKILLS.slice(0, 5).map((sk) => (
                <div key={sk.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-[#191d28] border border-[#262c3b]">
                  <PoE2EntityIcon kind={sk.id as PoE2IconKind} size={24} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#f4f1ea] truncate">{sk.name} — {sk.plName}</div>
                    <div className="text-[11px] text-[#9aa4b8] truncate">{sk.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[#141720] border border-[#252b38] rounded-xl p-5 space-y-3">
            <h3 className="font-display text-base text-[#f4f1ea]">03. Priorytet sprzętu i walut</h3>
            <div className="space-y-2">
              {FEATURE_SLOTS.slice(0, 3).map((g) => (
                <div key={g.slot} className="flex items-center gap-3 p-2.5 rounded-lg bg-[#191d28] border border-[#262c3b]">
                  <PoE2EntityIcon kind={SLOT_ICON[g.slot] || 'staff'} size={22} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#e2a856] truncate">{g.slot}</div>
                    <div className="text-[11px] text-[#bcc4d4] truncate">{g.priority}</div>
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {FEATURE_ORBS.slice(0, 3).map((o) => (
                  <div key={o.name} className="p-2 rounded-lg bg-[#191d28] border border-[#2e3547] flex flex-col items-center text-center gap-1">
                    <PoE2EntityIcon kind={CURRENCY_ICON[o.name] || 'regal-orb'} size={22} />
                    <span className="text-[10px] text-[#dfe4ee] leading-tight">{o.name.replace('Orb of ', '')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <RadialPoE2TreePreview accentHex="#e2a856" compact />
      </main>
    </div>
  </div>
);

// ---------------- OPTION 3: META HUB DASHBOARD (Mobalytics.gg) ----------------
const Option3MetaHub: React.FC<{ onGoCompendium?: () => void }> = ({ onGoCompendium }) => (
  <div className="min-h-screen bg-[#090d16] text-[#eef2f9] flex">
    {/* Slim Icon Sidebar */}
    <aside className="hidden sm:flex w-16 shrink-0 flex-col items-center py-5 gap-5 bg-[#0d121f] border-r border-[#1f2940]">
      <div className="p-2 rounded-xl bg-[#162038] border border-[#2c3f63]">
        <PoE2EntityIcon kind="orb-of-storms" size={24} />
      </div>
      <div className="flex flex-col gap-3 text-[#7f90b3]">
        <div className="p-2.5 rounded-lg bg-[#1a2540] text-[#6ec4f2]"><LayoutDashboard className="w-5 h-5" /></div>
        <div className="p-2.5 rounded-lg hover:bg-[#162038]"><Compass className="w-5 h-5" /></div>
        <div className="p-2.5 rounded-lg hover:bg-[#162038]"><Flame className="w-5 h-5" /></div>
        <div className="p-2.5 rounded-lg hover:bg-[#162038]"><Shield className="w-5 h-5" /></div>
        <div className="p-2.5 rounded-lg hover:bg-[#162038]"><Swords className="w-5 h-5" /></div>
        <div className="p-2.5 rounded-lg hover:bg-[#162038]"><BookOpen className="w-5 h-5" /></div>
      </div>
    </aside>

    <div className="flex-1 min-w-0">
      <header className="h-14 px-6 flex items-center justify-between gap-6 bg-[#0d121f]/95 border-b border-[#1f2940]">
        <div className="font-display text-lg tracking-wide text-[#eef2f9] whitespace-nowrap">
          PoE2 <span className="text-[#6ec4f2]">Meta Hub</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-xs text-[#9fb0d1]">
          <span className="text-[#6ec4f2] font-medium">Pulpit</span>
          <span>Drzewko</span>
          <span>Klejnoty</span>
          <span>Ekwipunek</span>
          <span>Laboratorium AI</span>
        </div>
        <button type="button" onClick={onGoCompendium} className="px-4 py-1.5 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg whitespace-nowrap cursor-pointer">
          Arena 3D
        </button>
      </header>

      <main className="p-6 max-w-[1340px] mx-auto space-y-5">
        {/* Top Bento Row: Hero Build + Live KPI Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#24324d] min-h-[270px] flex items-end">
            <img src={ASSET_IMAGES.cathedral} alt="Stormweaver Meta Build" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/50 to-transparent" />
            <div className="relative z-10 p-6 space-y-2">
              <div className="text-xs text-[#6ec4f2]">Tier S · Stormweaver · PoE2 1.0.1</div>
              <h1 className="font-display text-3xl text-[#f5f8ff] text-balance">Spark / Ember Fusillade Companion</h1>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {['spark', 'orb-of-storms', 'ember-fusillade', 'frost-bomb', 'flame-wall', 'elemental-weakness'].map((k) => (
                  <div key={k} className="p-1.5 rounded-lg bg-[#0d1424]/90 border border-[#2b3c5e]">
                    <PoE2EntityIcon kind={k as PoE2IconKind} size={22} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { label: 'Szacowany DPS', value: '1 536', sub: 'Poziom 14 · Akt 2', icon: 'spell-damage' as PoE2IconKind, col: '#e8d474' },
              { label: 'Czas Frost Bomb', value: '0.80 s', sub: 'Exposure 30→50%', icon: 'frost-bomb' as PoE2IconKind, col: '#6ec4f2' },
              { label: 'Ember Fusillade', value: '0.40 s', sub: 'Szybki trigger Orb', icon: 'ember-fusillade' as PoE2IconKind, col: '#ee8450' },
              { label: 'Cel pod CI', value: '≥ 3 200', sub: 'Energy Shield + 75 Res', icon: 'chaos-inoculation' as PoE2IconKind, col: '#c78ef5' },
            ].map((k) => (
              <div key={k.label} className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[#90a1c4]">{k.label}</span>
                  <PoE2EntityIcon kind={k.icon} size={20} />
                </div>
                <div className="font-mono-num text-2xl font-bold mt-2" style={{ color: k.col }}>{k.value}</div>
                <div className="text-[11px] text-[#7c8eb3]">{k.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Middle Bento: Gems Altar + Currencies + Gear */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-[#101727] border border-[#1f2c45] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="font-display text-lg text-[#f5f8ff]">Drzewko pasywne Stormweaver (układ gry)</h2>
              <span className="text-xs text-[#6ec4f2]">Interaktywne</span>
            </div>
            <RadialPoE2TreePreview accentHex="#6ec4f2" compact />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative h-32 rounded-xl overflow-hidden border border-[#24324d] flex items-end">
              <img src={ASSET_IMAGES.orbs} alt="Kule craftingu PoE2" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/45 to-transparent" />
              <div className="relative z-10 p-4 text-sm font-display text-[#f5f8ff]">Orby, runy i sloty ekwipunku</div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              {FEATURE_ORBS.map((o) => (
                <div key={o.name} className="bg-[#101727] border border-[#1f2c45] rounded-xl p-3 flex items-center gap-2.5">
                  <PoE2EntityIcon kind={CURRENCY_ICON[o.name] || 'regal-orb'} size={24} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#eef2f9] truncate">{o.name}</div>
                    <div className="text-[10px] text-[#8fa1c4] truncate">{o.use}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
);

// ---------------- OPTION 4: ARCANE ATLAS PLANNER (poe2planner.app) ----------------
const Option4ArcaneAtlas: React.FC<{ onGoCompendium?: () => void }> = ({ onGoCompendium }) => (
  <div className="min-h-screen bg-[#0b0d11] text-[#efe9dc] flex flex-col">
    <header className="h-14 px-6 flex items-center justify-between gap-6 bg-[#101319] border-b border-[#383021]">
      <div className="flex items-center gap-2.5 whitespace-nowrap">
        <PoE2EntityIcon kind="chaos-inoculation" size={22} />
        <span className="font-display text-lg text-[#f5efe2]">
          PoE2 <span className="text-[#d4b370]">Atlas Planner</span>
        </span>
      </div>
      <div className="hidden md:flex items-center gap-5 text-xs text-[#b7ad98]">
        <span className="text-[#d4b370] font-semibold">Mapa Drzewka</span>
        <span>Klejnoty</span>
        <span>Ekwipunek</span>
        <span>Leveling 5–90</span>
        <span>Kalkulator DPS</span>
      </div>
      <button type="button" onClick={onGoCompendium} className="px-4 py-1.5 text-xs font-semibold bg-[#d4b370] text-[#0b0d11] rounded cursor-pointer whitespace-nowrap">
        Symulator 3D
      </button>
    </header>

    {/* Full-bleed Planner Workspace */}
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
      {/* Main Hero Canvas: Radial Passive Tree */}
      <div className="lg:col-span-8 p-5 flex flex-col gap-4 border-b lg:border-b-0 lg:border-r border-[#2d271d]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[#d4b370]">Sorceress → Stormweaver · Północna strefa Inteligencji</div>
            <h1 className="font-display text-2xl text-[#f5efe2]">Drzewko Pasywne — Kierunki i Węzły jak w grze</h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono-num">
            <span className="px-3 py-1.5 rounded bg-[#181c24] border border-[#3a3223] text-[#d4b370]">Punkty: 73 / 120</span>
            <span className="px-3 py-1.5 rounded bg-[#181c24] border border-[#2c3f52] text-[#7ad4ea]">Ascendancy: 8 / 8</span>
          </div>
        </div>

        <RadialPoE2TreePreview accentHex="#d4b370" />

        {/* Horizontal Gear Slot Bar under the Tree */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
          {FEATURE_SLOTS.map((g) => (
            <div key={g.slot} className="bg-[#12151d] border border-[#2f2920] rounded-lg p-2.5 flex items-center gap-2">
              <PoE2EntityIcon kind={SLOT_ICON[g.slot] || 'staff'} size={22} />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#f5efe2] truncate">{g.slot.split(' (')[0]}</div>
                <div className="text-[10px] text-[#9c9482] truncate">Priorytet</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side Inspector Column: Sorceress Art + Active Skills + Orbs */}
      <aside className="lg:col-span-4 p-5 bg-[#0f1218] space-y-5">
        <div className="relative h-44 rounded-xl overflow-hidden border border-[#3a3223] flex items-end">
          <img src={ASSET_IMAGES.cathedral} alt="Klasa Sorceress Stormweaver" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1218] via-transparent to-transparent" />
          <div className="relative z-10 p-4">
            <div className="font-display text-lg text-[#f5efe2]">Czarodziejka · Stormweaver</div>
            <div className="text-xs text-[#d4b370]">Spark → Ember Fusillade → Comet</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-medium text-[#d4b370]">Połączenia umiejętności</div>
          {FEATURE_SKILLS.slice(0, 5).map((sk) => (
            <div key={sk.id} className="bg-[#151922] border border-[#2b2720] rounded-lg p-2.5 flex items-center gap-3">
              <PoE2EntityIcon kind={sk.id as PoE2IconKind} size={24} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#f5efe2] truncate">{sk.name}</div>
                <div className="text-[11px] text-[#9c9482] truncate">{sk.supportsEarly}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#2b2720] space-y-2">
          <div className="text-xs font-medium text-[#d4b370]">Waluty i runy craftingu</div>
          <div className="grid grid-cols-3 gap-2">
            {FEATURE_ORBS.map((o) => (
              <div key={o.name} className="bg-[#151922] border border-[#2d2820] rounded-lg p-2 flex flex-col items-center gap-1 text-center">
                <PoE2EntityIcon kind={CURRENCY_ICON[o.name] || 'regal-orb'} size={22} />
                <span className="text-[10px] text-[#dfd8c8] leading-tight">{CURRENCY_SHORT[o.name] || o.name}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  </div>
);

// ---------------- OPTION 5: CRIMSON-GOLD GRIMOIRE (Gothic Tome) ----------------
const Option5CrimsonGrimoire: React.FC<{ onGoCompendium?: () => void }> = ({ onGoCompendium }) => (
  <div className="min-h-screen bg-[#0c080a] text-[#f4ede2]">
    <header className="h-16 px-8 flex items-center justify-between bg-[#120b0e] border-b border-[#4a2626]">
      <nav className="hidden md:flex items-center gap-6 text-xs tracking-wider text-[#c9b8a8]">
        <span>Rozdział I · Buildy</span>
        <span>Rozdział II · Leveling</span>
      </nav>
      <div className="font-display text-xl tracking-[0.14em] text-[#e7c278] flex items-center gap-2 whitespace-nowrap">
        <PoE2EntityIcon kind="ember-fusillade" size={20} />
        <span>GRIMUAR POE2</span>
        <PoE2EntityIcon kind="frost-bomb" size={20} />
      </div>
      <nav className="hidden md:flex items-center gap-6 text-xs tracking-wider text-[#c9b8a8]">
        <span>Klejnoty</span>
        <button type="button" onClick={onGoCompendium} className="px-4 py-1.5 bg-[#8f2d2d] border border-[#d9a459] text-[#f7efe0] rounded text-xs font-semibold cursor-pointer">
          Arena 3D
        </button>
      </nav>
    </header>

    <main className="max-w-[1240px] mx-auto px-6 py-10 space-y-10">
      {/* Centered Monumental Gothic Frame */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-[#593a2b] min-h-[390px] flex items-center justify-center text-center">
        <img src={ASSET_IMAGES.cathedral} alt="Gotycka katedra Czarodziejki" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-[#0c080a]/62" />
        <div className="absolute inset-3 border border-[#d9b468]/35 rounded-xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl p-8 space-y-4">
          <div className="text-xs tracking-[0.2em] text-[#e7c278]">WRAECLAST · KRONIKA CZARODZIEJKI</div>
          <h1 className="font-display text-4xl md:text-5xl text-[#fbf3e6] leading-tight text-balance">
            Księga Zaklęć, Artefaktów i Drzewka Stormweaver
          </h1>
          <p className="text-sm text-[#ddd2c2] leading-relaxed">
            Monumentalne kompendium w klimacie oryginalnego Path of Exile 2 — każdy klejnot, przedmiot, runa i węzeł pasywny zilustrowany niczym karta starego grimuaru.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button type="button" onClick={onGoCompendium} className="px-6 py-2.5 text-sm font-semibold bg-[#8f2d2d] border border-[#e7c278] text-[#fbf3e6] rounded cursor-pointer">
              Wejdź do Areny 3D
            </button>
          </div>
        </div>
      </div>

      {/* Ornate Altar Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { img: ASSET_IMAGES.gemsAltar, title: 'Ołtarz Klejnotów', desc: 'Spark · Orb of Storms · Frost Bomb · Comet' },
          { img: ASSET_IMAGES.armor, title: 'Relikwie i Ekwipunek', desc: 'Druidic Staff · Ancestral Tiara · Feathered Raiment' },
          { img: ASSET_IMAGES.orbs, title: 'Kule i Runy Craftingu', desc: 'Orb of Transmutation · Regal Orb · Exalted Orb' },
        ].map((card) => (
          <div key={card.title} className="bg-[#140e10] border border-[#4a3127] rounded-xl overflow-hidden text-center">
            <div className="h-44 overflow-hidden relative">
              <img src={card.img} alt={card.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#140e10] via-transparent to-transparent" />
            </div>
            <div className="p-5 space-y-2">
              <h2 className="font-display text-lg text-[#e7c278]">{card.title}</h2>
              <p className="text-xs text-[#cbbda8]"><RichPoEText text={card.desc} /></p>
            </div>
          </div>
        ))}
      </div>

      {/* Radial Tree in Crimson-Gold Frame */}
      <div className="border-2 border-[#4d3026] rounded-2xl p-2 bg-[#120c0e]">
        <RadialPoE2TreePreview accentHex="#e0a95d" compact />
      </div>
    </main>
  </div>
);

export const renderDesignOption = (id: DesignOptionId, onGoCompendium?: () => void) => {
  switch (id) {
    case 1:
      return <Option1ObsidianSanctum onGoCompendium={onGoCompendium} />;
    case 2:
      return <Option2EditorialCodex onGoCompendium={onGoCompendium} />;
    case 3:
      return <Option3MetaHub onGoCompendium={onGoCompendium} />;
    case 4:
      return <Option4ArcaneAtlas onGoCompendium={onGoCompendium} />;
    case 5:
      return <Option5CrimsonGrimoire onGoCompendium={onGoCompendium} />;
  }
};

export const DesignOptionsShowcase: React.FC<{
  selectedOption: DesignOptionId | null;
  onSelectOption: (id: DesignOptionId) => void;
  onEnterCompendium: () => void;
}> = ({ selectedOption, onSelectOption, onEnterCompendium }) => {
  const [livePreview, setLivePreview] = useState<DesignOptionId | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});

  if (livePreview !== null) {
    return (
      <div className="relative">
        <div className="fixed bottom-4 right-4 z-50 flex flex-wrap items-center gap-2 bg-[#0d0f14]/95 border border-[#d9b468] rounded-xl px-4 py-2.5 shadow-2xl">
          <span className="text-xs text-[#f2efe9] font-medium">
            Podgląd na żywo: <strong className="text-[#d9b468]">Opcja {livePreview}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              onSelectOption(livePreview);
              setLivePreview(null);
            }}
            className="px-3 py-1.5 text-xs font-semibold bg-[#d9b468] text-[#0d0f14] rounded-lg cursor-pointer"
          >
            Wybierz tę opcję
          </button>
          <button
            type="button"
            onClick={() => setLivePreview(null)}
            className="px-3 py-1.5 text-xs border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Wróć do 5 opcji
          </button>
        </div>
        {renderDesignOption(livePreview, onEnterCompendium)}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0e13] text-[#f2efe9]">
      <header className="sticky top-0 z-20 h-16 px-6 md:px-10 flex items-center justify-between gap-6 bg-[#0c0e13]/95 border-b border-[#2a3142]">
        <div className="flex items-center gap-2.5 whitespace-nowrap">
          <PoE2EntityIcon kind="sigil-of-power" size={22} />
          <span className="font-display text-lg text-[#f2efe9]">
            PoE2 <span className="text-[#d9b468]">Wybór Wyglądu (5 Opcji)</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onEnterCompendium}
          className="px-4 py-2 text-xs font-medium bg-[#181d28] border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] cursor-pointer whitespace-nowrap"
        >
          Przejdź do pełnego kompendium →
        </button>
      </header>

      <main className="max-w-[1360px] mx-auto px-6 py-10 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs text-[#d9b468] tracking-wide flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Inspiracje: d4guides.gg/pl · Maxroll.gg · Mobalytics.gg · poe2planner.app · Grimoire PoE2</span>
          </p>
          <h1 className="font-display text-3xl md:text-4xl text-[#f7f3ea] text-balance">
            Wybierz główny wygląd nowego Kompendium Path of Exile 2
          </h1>
          <p className="text-sm text-[#aeb6c7] leading-relaxed">
            Każda z 5 opcji zawiera bogate oryginalne grafiki PoE2, ikonki umiejętności/przedmiotów/walut oraz nowe radialne drzewko pasywne Północnej strefy Inteligencji (jak w poe2planner.app). Kliknij zrzut ekranu lub „Podgląd na żywo”, aby przetestować układ na pełnym ekranie, a następnie wskaż numer opcji.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {DESIGN_OPTIONS.map((opt) => {
            const isSelected = selectedOption === opt.id;
            return (
              <div
                key={opt.id}
                className={`bg-[#141821] border rounded-2xl overflow-hidden flex flex-col justify-between transition-colors ${
                  isSelected ? 'border-[#d9b468]' : 'border-[#2a3142] hover:border-[#4b5670]'
                } ${opt.id === 1 ? 'lg:col-span-2' : ''}`}
              >
                {/* Captured Screenshot Preview */}
                <button
                  type="button"
                  onClick={() => setLivePreview(opt.id)}
                  className="group relative block w-full overflow-hidden bg-[#0a0c10] text-left cursor-pointer"
                >
                  {!imgErrors[opt.id] ? (
                    <img
                      src={opt.screenshot}
                      alt={`Zrzut ekranu: ${opt.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((p) => ({ ...p, [opt.id]: true }))}
                      className={`w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015] ${
                        opt.id === 1 ? 'h-[360px] md:h-[460px]' : 'h-[280px] md:h-[320px]'
                      }`}
                    />
                  ) : (
                    <div className="h-[260px] flex flex-col items-center justify-center gap-2 bg-[#10141e] text-[#a6aec0]">
                      <Layers className="w-8 h-8" style={{ color: opt.accent }} />
                      <span className="text-xs">Kliknij, aby otworzyć pełny podgląd na żywo</span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141821] to-transparent" />
                  <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#0d0f14]/90 border border-[#3d465c] text-xs text-[#f2efe9] flex items-center gap-1.5 group-hover:border-[#d9b468]">
                    <Eye className="w-3.5 h-3.5" style={{ color: opt.accent }} />
                    Pełny podgląd na żywo
                  </div>
                </button>

                {/* Metadata & Actions */}
                <div className="p-6 space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs flex flex-wrap items-center gap-2 text-[#a6aec0]">
                      <span style={{ color: opt.accent }} className="font-semibold">{opt.inspiration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opt.paletteDesc}</span>
                    </div>
                    <h2 className="font-display text-xl text-[#f2efe9] flex items-center gap-2">
                      {opt.name}
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-[#7ec296]" />}
                    </h2>
                    <p className="text-xs text-[#cfd4df] leading-relaxed">{opt.summary}</p>
                  </div>

                  <ul className="space-y-1 text-xs text-[#a6aec0] list-disc pl-4">
                    {opt.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-3 pt-2 border-t border-[#222838]">
                    <button
                      type="button"
                      onClick={() => onSelectOption(opt.id)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#7ec296] text-[#0c0e13]'
                          : 'bg-[#d9b468] text-[#0c0e13] hover:bg-[#e8c882]'
                      }`}
                    >
                      {isSelected ? 'Wybrano tę opcję' : `Wybieram Opcję ${opt.id}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLivePreview(opt.id)}
                      className="px-4 py-2 text-xs border border-[#3d465c] text-[#f2efe9] rounded-lg hover:border-[#d9b468] cursor-pointer"
                    >
                      Otwórz stronę główną na żywo
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {selectedOption && (
          <div className="bg-[#16211a] border border-[#3a6b4b] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-[#e7f7ec]">
              Wybrałeś <strong className="text-[#7ec296]">Opcję {selectedOption}</strong> ({DESIGN_OPTIONS[selectedOption - 1].name}). Napisz w czacie, czy zastosować ten styl dla całego kompendium (wszystkich zakładek, Areny 3D i pliku HTML)!
            </div>
            <button
              type="button"
              onClick={onEnterCompendium}
              className="px-4 py-2 text-xs font-semibold bg-[#7ec296] text-[#0c0e13] rounded-lg cursor-pointer"
            >
              Otwórz pełne kompendium
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
