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
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNavigate: (id: PageId) => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  page,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNavigate,
}) => {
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
