import React from 'react';
import {
  Activity,
  BookOpen,
  Box,
  Compass,
  Flame,
  GitCompare,
  Hammer,
  Layers,
  LayoutDashboard,
  Map,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import {
  ATTRIBUTE_META,
  POE2_CLASSES,
  findPoE2Ascendancy,
  findPoE2Class,
} from '../data/poe2Classes';
import { getClassPortrait } from '../data/poe2ClassPortraits';

export type PageId =
  | 'home'
  | 'classes-3d'
  | 'creator'
  | 'compare'
  | 'defense'
  | 'tree'
  | 'arena'
  | 'skill-3d'
  | 'crafting'
  | 'items-3d'
  | 'skills'
  | 'campaign'
  | 'leveling'
  | 'tier'
  | 'class-guides'
  | 'ai'
  | 'progress';

export interface NavItemDef {
  id: PageId;
  label: string;
  shortLabel?: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords?: string;
  badge3D?: boolean;
}

export const NAV_GROUPS: Array<{ title: string; items: NavItemDef[] }> = [
  {
    title: 'Start i Klasy',
    items: [
      { id: 'home', label: 'Pulpit Meta Hub', group: 'Start i Klasy', icon: LayoutDashboard, keywords: 'home start dashboard overview' },
      { id: 'classes-3d', label: 'Galeria Klas', group: 'Start i Klasy', icon: Users, keywords: 'classes ascendancy 3d gallery pedestals', badge3D: true },
    ],
  },
  {
    title: 'Buildy i Obrona',
    items: [
      { id: 'creator', label: 'Kreator Buildu', group: 'Buildy i Obrona', icon: Wand2, keywords: 'wizard creator build step by step' },
      { id: 'compare', label: 'Porównywarka A/B', group: 'Buildy i Obrona', icon: GitCompare, keywords: 'compare delta diff a/b benchmark' },
      { id: 'defense', label: 'Kalkulator EHP / CI', group: 'Buildy i Obrona', icon: Shield, keywords: 'defense ehp resistance armour evasion chaos inoculation ci' },
      { id: 'tree', label: 'Drzewko i Astrolabium', group: 'Buildy i Obrona', icon: Compass, keywords: 'passive tree astrolabe 3d nodes stormweaver', badge3D: true },
    ],
  },
  {
    title: 'Walka i 3D',
    items: [
      { id: 'arena', label: 'Arena DPS v2', group: 'Walka i 3D', icon: Swords, keywords: 'arena 3d boss wave dps test', badge3D: true },
      { id: 'skill-3d', label: 'Sceny Skilli', group: 'Walka i 3D', icon: Flame, keywords: 'skills elements 3d vfx spark comet firestorm', badge3D: true },
    ],
  },
  {
    title: 'Ekwipunek i Crafting',
    items: [
      { id: 'crafting', label: 'Warsztat Craftingu', group: 'Ekwipunek i Crafting', icon: Hammer, keywords: 'crafting orbs runes affix exalt chaos regal vaal' },
      { id: 'items-3d', label: 'Inspektor Modeli', group: 'Ekwipunek i Crafting', icon: Box, keywords: 'items 3d staff orb rune pbr inspect', badge3D: true },
      { id: 'skills', label: 'Klejnoty i Sprzęt', group: 'Ekwipunek i Crafting', icon: Layers, keywords: 'gems support gear uniques items' },
    ],
  },
  {
    title: 'Kampania i Endgame',
    items: [
      { id: 'campaign', label: 'Planer Akt 1–6 i Loot', group: 'Kampania i Endgame', icon: Map, keywords: 'campaign timer checklist loot filter acts' },
      { id: 'leveling', label: 'Leveling 5–90', group: 'Kampania i Endgame', icon: Activity, keywords: 'leveling boss rotation spirit' },
      { id: 'tier', label: 'Tier lista buildów', group: 'Kampania i Endgame', icon: Sparkles, keywords: 'tier list meta builds comparison' },
    ],
  },
  {
    title: 'Encyklopedia',
    items: [
      { id: 'class-guides', label: 'Poradniki Klas', group: 'Encyklopedia', icon: BookOpen, keywords: 'guides witch monk ranger warrior mercenary druid' },
      { id: 'ai', label: 'Laboratorium', group: 'Encyklopedia', icon: Sparkles, keywords: 'lab analysis similarity vector' },
      { id: 'progress', label: 'Postęp i Konto', group: 'Encyklopedia', icon: Activity, keywords: 'progress account firestore saved builds' },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItemDef[] = NAV_GROUPS.flatMap((g) => g.items);

export function getNavItem(pageId: PageId): NavItemDef {
  return ALL_NAV_ITEMS.find((i) => i.id === pageId) ?? ALL_NAV_ITEMS[0];
}

interface AppSidebarProps {
  page: PageId;
  collapsed: boolean;
  mobileOpen: boolean;
  selectedClassId: string;
  selectedAscendancyId: string;
  onSelectClass: (classId: string, defaultAscId: string) => void;
  onSelectAscendancy: (ascId: string) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNavigate: (id: PageId) => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  page,
  collapsed,
  mobileOpen,
  selectedClassId,
  selectedAscendancyId,
  onSelectClass,
  onSelectAscendancy,
  onToggleCollapse,
  onCloseMobile,
  onNavigate,
}) => {
  const activeClass = findPoE2Class(selectedClassId);
  const activeAsc = findPoE2Ascendancy(activeClass, selectedAscendancyId);
  const primarySubs = activeClass.ascendancies.slice(0, 2);
  const thirdSub = activeClass.ascendancies[2] ?? null;
  const renderNavContent = (isCompact: boolean, isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div
        className={`h-14 shrink-0 border-b border-[#1f2c45] flex items-center ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          title="PoE2 Meta Hub"
          aria-label="Przejdź do pulpitu PoE2 Meta Hub"
          className="flex items-center gap-2.5 cursor-pointer min-w-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#141d31] border border-[#2c3f63] flex items-center justify-center shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="#090d16" stroke="#6ec4f2" strokeWidth="1.4" />
              <ellipse cx="12" cy="12" rx="7.5" ry="3.2" fill="none" stroke="#e8d474" strokeWidth="1.2" className="poe-spin-slow" />
              <circle cx="12" cy="12" r="2.8" fill="#9cd3ff" />
            </svg>
          </div>
          {!isCompact && (
            <span className="font-display text-base tracking-wide text-[#eef2f9] truncate">
              PoE2 <span className="text-[#6ec4f2]">Meta Hub</span>
            </span>
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Zamknij menu boczne"
            className="p-1.5 rounded-lg text-[#90a1c4] hover:text-[#eef2f9] hover:bg-[#141d31] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : !isCompact ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Zwiń panel boczny"
            aria-label="Zwiń panel boczny"
            className="p-1.5 rounded-lg text-[#7f90b3] hover:text-[#eef2f9] hover:bg-[#141d31] cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {/* Class Graphics + Immediate 1-of-2 Subclass Picker in Main Menu */}
      {isCompact ? (
        <div className="px-2 pt-3 pb-2 border-b border-[#1f2c45] flex flex-col items-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={`${activeClass.name} (${activeClass.plName})${activeAsc ? ` → ${activeAsc.name}` : ''} — kliknij, aby rozwinąć wybór klasy`}
            aria-label={`Aktywna klasa ${activeClass.name}`}
            className="w-11 h-11 rounded-xl overflow-hidden border-2 cursor-pointer transition-transform hover:scale-105 bg-[#090d16]"
            style={{ borderColor: activeAsc?.accentHex ?? activeClass.accentHex }}
          >
            <img
              src={getClassPortrait(activeClass.id)}
              alt={`${activeClass.name} (${activeClass.plName})`}
              className="w-full h-full object-cover object-top"
            />
          </button>
        </div>
      ) : (
        <div className="px-2.5 pt-2.5 pb-3 border-b border-[#1f2c45] bg-[#0a0f1a] space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64789e]">
              Klasa główna ({POE2_CLASSES.length})
            </span>
            <span className="text-[10px] font-medium text-[#9ddbff] truncate">
              {activeClass.name}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Wybór klasy głównej">
            {POE2_CLASSES.map((cls) => {
              const isSelected = cls.id === activeClass.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onSelectClass(cls.id, cls.ascendancies[0]?.id ?? '')}
                  title={`${cls.name} (${cls.plName}) · ${cls.attributes.join('/')}`}
                  aria-label={`${cls.name} (${cls.plName})`}
                  aria-pressed={isSelected}
                  style={isSelected ? { borderColor: cls.accentHex } : undefined}
                  className={`group relative rounded-lg overflow-hidden border aspect-square cursor-pointer transition-all bg-[#070b13] ${
                    isSelected
                      ? 'ring-1 ring-[#6ec4f2]/50 shadow-[0_0_12px_rgba(110,196,242,0.25)]'
                      : 'border-[#1f2c45] hover:border-[#3c527a] opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={getClassPortrait(cls.id)}
                    alt={`${cls.name} (${cls.plName})`}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050810] via-[#050810]/85 to-transparent px-0.5 pt-2.5 pb-0.5 text-center">
                    <div className="text-[8.5px] font-semibold text-[#eef2f9] leading-none truncate">
                      {cls.name}
                    </div>
                  </div>
                  <div className="absolute top-0.5 right-0.5 flex items-center gap-0.5">
                    {cls.attributes.map((attr) => (
                      <span
                        key={attr}
                        className="w-1.5 h-1.5 rounded-full border border-[#050810]"
                        style={{ backgroundColor: ATTRIBUTE_META[attr].color }}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Step 2: Immediate 1-of-2 Subclass Picker */}
          <div className="pt-1.5 border-t border-[#18233a] space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64789e]">
                Podklasa (wybierz 1 z 2)
              </span>
              <span className="text-[10px] text-[#7f90b3] truncate">{activeClass.plName}</span>
            </div>

            {primarySubs.length > 0 ? (
              <div className="space-y-1">
                <div className="grid grid-cols-2 gap-1.5">
                  {primarySubs.map((sub) => {
                    const isSub = activeAsc?.id === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onSelectAscendancy(sub.id)}
                        title={`${sub.name} (${sub.plName}) — ${sub.playstyle}`}
                        aria-pressed={isSub}
                        style={isSub ? { borderColor: sub.accentHex } : undefined}
                        className={`p-1.5 rounded-lg border text-left cursor-pointer transition-colors min-w-0 ${
                          isSub
                            ? 'bg-[#17233b] text-[#eef2f9]'
                            : 'bg-[#0e1524] border-[#1f2c45] text-[#9fb0d1] hover:border-[#2c3f63] hover:text-[#eef2f9]'
                        }`}
                      >
                        <div className="flex items-center gap-1 min-w-0">
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            className="shrink-0"
                            dangerouslySetInnerHTML={{ __html: sub.iconSvgInner }}
                          />
                          <span className="text-[10px] font-semibold truncate">{sub.name}</span>
                        </div>
                        <div className="text-[9px] text-[#7f90b3] truncate mt-0.5">
                          {sub.plName}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {thirdSub && (
                  <button
                    type="button"
                    onClick={() => onSelectAscendancy(thirdSub.id)}
                    title={`${thirdSub.name} (${thirdSub.plName}) — ${thirdSub.playstyle}`}
                    aria-pressed={activeAsc?.id === thirdSub.id}
                    style={activeAsc?.id === thirdSub.id ? { borderColor: thirdSub.accentHex } : undefined}
                    className={`w-full px-2 py-1 rounded-lg border text-left cursor-pointer transition-colors flex items-center gap-1.5 min-w-0 ${
                      activeAsc?.id === thirdSub.id
                        ? 'bg-[#17233b] text-[#eef2f9]'
                        : 'bg-[#0d1321] border-[#1c2840] text-[#8fa1c2] hover:border-[#2c3f63] hover:text-[#eef2f9]'
                    }`}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      className="shrink-0"
                      dangerouslySetInnerHTML={{ __html: thirdSub.iconSvgInner }}
                    />
                    <span className="text-[9.5px] font-medium truncate">
                      3. opcja: {thirdSub.name} ({thirdSub.plName})
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="px-2 py-1.5 rounded-lg border border-dashed border-[#2c3f63] bg-[#0c1220] text-[10px] text-[#e8d474]/90">
                Wkrótce w PoE2 — podklasy nieujawnione.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grouped nav items */}
      <nav aria-label="Główna nawigacja narzędzi" className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!isCompact && (
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#64789e]">
                {group.title}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 rounded-lg transition-colors cursor-pointer ${
                    isCompact ? 'justify-center px-0 py-2' : 'px-2.5 py-1.5 text-left'
                  } ${
                    active
                      ? 'bg-[#17233b] text-[#6ec4f2] border border-[#2c466e]'
                      : 'text-[#9fb0d1] hover:bg-[#121a2d] hover:text-[#eef2f9] border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#6ec4f2]' : 'text-[#7f90b3]'}`} />
                  {!isCompact && (
                    <>
                      <span className="text-xs font-medium truncate flex-1">{item.label}</span>
                      {item.badge3D && (
                        <span className="text-[9px] font-mono-num font-semibold text-[#e8d474] opacity-85">
                          3D
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Expand toggle when collapsed */}
      {!isMobile && isCompact && (
        <div className="p-2 border-t border-[#1f2c45] flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Rozwiń panel boczny"
            aria-label="Rozwiń panel boczny"
            className="p-2 rounded-lg text-[#7f90b3] hover:text-[#6ec4f2] hover:bg-[#141d31] cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isCompact && (
        <div className="px-3 py-3 border-t border-[#1f2c45] text-[11px] text-[#6c7fa3] leading-snug">
          Skrót szukajki: <span className="font-mono-num text-[#9fb0d1]">Ctrl+K</span>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside
        className={`hidden md:block shrink-0 bg-[#0c111d] border-r border-[#1f2c45] sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true" aria-label="Menu nawigacji">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full bg-[#0c111d] border-r border-[#2c3f63] shadow-2xl">
            {renderNavContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
};
