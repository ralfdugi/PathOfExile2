import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ALL_NAV_ITEMS, type PageId } from './AppSidebar';
import { POE2_CLASSES } from '../data/poe2Classes';
import { COMPENDIUM_SKILLS, PASSIVE_TREE_NODES } from '../data/poe2Data';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';

interface SearchResult {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  iconKind?: PoE2IconKind;
  onSelect: () => void;
}

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onSelectClass: (classId: string, defaultAscId: string) => void;
  onSelectSkill: (skillId: string) => void;
  onFocusNode?: (nodeId: string) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  open,
  onClose,
  onNavigate,
  onSelectClass,
  onSelectSkill,
  onFocusNode,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResult[] = [];

    // Pages / Tools
    ALL_NAV_ITEMS.forEach((item) => {
      list.push({
        id: `nav-${item.id}`,
        category: `Narzędzie · ${item.group}`,
        title: item.label,
        subtitle: item.badge3D ? 'Interaktywny widok 3D' : item.keywords || '',
        onSelect: () => {
          onNavigate(item.id);
          onClose();
        },
      });
    });

    // Classes & Ascendancies
    POE2_CLASSES.forEach((cls) => {
      list.push({
        id: `cls-${cls.id}`,
        category: 'Klasa (Galeria 3D)',
        title: `${cls.name} (${cls.plName})`,
        subtitle: `${cls.attributes.join('/')} · ${cls.weaponFocus}`,
        onSelect: () => {
          onSelectClass(cls.id, cls.ascendancies[0]?.id ?? '');
          onNavigate('classes-3d');
          onClose();
        },
      });
      cls.ascendancies.forEach((asc) => {
        list.push({
          id: `asc-${asc.id}`,
          category: `Podklasa · ${cls.name}`,
          title: `${asc.name} (${asc.plName})`,
          subtitle: asc.playstyle,
          onSelect: () => {
            onSelectClass(cls.id, asc.id);
            onNavigate('classes-3d');
            onClose();
          },
        });
      });
    });

    // Skills
    COMPENDIUM_SKILLS.forEach((sk) => {
      list.push({
        id: `sk-${sk.id}`,
        category: 'Umiejętność (Scena 3D)',
        title: `${sk.name} (${sk.plName})`,
        subtitle: sk.role,
        iconKind: sk.id as PoE2IconKind,
        onSelect: () => {
          onSelectSkill(sk.id);
          onNavigate('skill-3d');
          onClose();
        },
      });
    });

    // Passive Nodes
    PASSIVE_TREE_NODES.forEach((node) => {
      list.push({
        id: `node-${node.id}`,
        category: 'Węzeł pasywny (Astrolabium 3D)',
        title: node.name,
        subtitle: `${node.stage} · ${node.points} pkt · ${node.effect}`,
        onSelect: () => {
          onFocusNode?.(node.id);
          onNavigate('tree');
          onClose();
        },
      });
    });

    if (!q) return list.slice(0, 14);
    return list
      .filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.subtitle.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [onClose, onFocusNode, onNavigate, onSelectClass, onSelectSkill, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      results[activeIdx].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Szybka wyszukiwarka narzędzi i encji PoE2"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#0d121f] border border-[#2c3f63] rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#1f2c45]">
          <Search className="w-4 h-4 text-[#6ec4f2] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Szukaj narzędzia, klasy, skilla lub węzła pasywnego..."
            className="flex-1 bg-transparent text-sm text-[#eef2f9] placeholder:text-[#64789e] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij wyszukiwarkę"
            className="p-1 text-[#7f90b3] hover:text-[#eef2f9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7f90b3]">
              Brak wyników dla „{query}”. Spróbuj np. Spark, Stormweaver, Crafting lub CI.
            </div>
          ) : (
            results.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={r.onSelect}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left cursor-pointer transition-colors ${
                  idx === activeIdx
                    ? 'bg-[#17233b] border border-[#2c466e]'
                    : 'border border-transparent hover:bg-[#121a2d]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {r.iconKind ? (
                    <PoE2EntityIcon kind={r.iconKind} size={18} />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#6ec4f2]/70 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#eef2f9] truncate">{r.title}</div>
                    <div className="text-[11px] text-[#7f90b3] truncate">
                      {r.category} {r.subtitle ? `· ${r.subtitle}` : ''}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#6ec4f2] shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#1f2c45] flex items-center justify-between text-[11px] text-[#64789e]">
          <span>↑↓ Nawiguj · Enter otwiera</span>
          <span>Esc zamyka</span>
        </div>
      </div>
    </div>
  );
};
