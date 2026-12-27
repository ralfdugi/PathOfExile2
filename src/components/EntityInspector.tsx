import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ExternalLink, Sparkles, X } from 'lucide-react';
import {
  ENTITY_TOKEN_REGEX,
  findEncyclopediaEntry,
  getEnglishDisplayLabel,
  type EncyclopediaEntry,
} from '../data/poe2Encyclopedia';
import { PoE2EntityIcon } from './PoE2Icons';
import { SkillAnimationCanvas } from './SkillAnimationCanvas';

const ANIMATED_SKILL_IDS = new Set([
  'spark',
  'orb-of-storms',
  'ember-fusillade',
  'frost-bomb',
  'flame-wall',
  'firestorm',
  'comet',
  'mana-tempest',
  'elemental-weakness',
  'mana-remnants',
  'sigil-of-power',
]);

interface HoverTooltipState {
  entry: EncyclopediaEntry;
  matchedLabel?: string;
  x: number;
  y: number;
}

interface InspectorCtx {
  openEntry: (entryOrName: EncyclopediaEntry | string) => void;
  closeEntry: () => void;
  showTooltip: (entryOrName: EncyclopediaEntry | string, clientX: number, clientY: number, matchedLabel?: string) => void;
  moveTooltip: (clientX: number, clientY: number) => void;
  hideTooltip: () => void;
}

const EntityInspectorContext = createContext<InspectorCtx>({
  openEntry: () => {},
  closeEntry: () => {},
  showTooltip: () => {},
  moveTooltip: () => {},
  hideTooltip: () => {},
});

export function useEntityInspector() {
  return useContext(EntityInspectorContext);
}

export const EntityInspectorProvider: React.FC<{
  children: React.ReactNode;
  onTryOnArena?: (skillId: string) => void;
}> = ({ children, onTryOnArena }) => {
  const [active, setActive] = useState<EncyclopediaEntry | null>(null);
  const [tooltip, setTooltip] = useState<HoverTooltipState | null>(null);

  const openEntry = useCallback((entryOrName: EncyclopediaEntry | string) => {
    setTooltip(null);
    if (typeof entryOrName === 'string') {
      const found = findEncyclopediaEntry(entryOrName);
      if (found) setActive(found);
    } else {
      setActive(entryOrName);
    }
  }, []);

  const closeEntry = useCallback(() => setActive(null), []);

  const showTooltip = useCallback(
    (entryOrName: EncyclopediaEntry | string, clientX: number, clientY: number, matchedLabel?: string) => {
      const found = typeof entryOrName === 'string' ? findEncyclopediaEntry(entryOrName) : entryOrName;
      if (!found) return;
      setTooltip({ entry: found, matchedLabel, x: clientX, y: clientY });
    },
    []
  );

  const moveTooltip = useCallback((clientX: number, clientY: number) => {
    setTooltip((prev) => (prev ? { ...prev, x: clientX, y: clientY } : null));
  }, []);

  const hideTooltip = useCallback(() => setTooltip(null), []);

  useEffect(() => {
    const onScroll = () => setTooltip(null);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEntry();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, closeEntry]);

  // Keep floating tooltip strictly inside the viewport
  const tipStyle = (() => {
    if (!tooltip || typeof window === 'undefined') return undefined;
    const w = 276;
    const estH = 104;
    const left = Math.max(10, Math.min(window.innerWidth - w - 10, tooltip.x - w / 2));
    const above = tooltip.y - estH - 14;
    const top = above >= 10 ? above : Math.min(window.innerHeight - estH - 10, tooltip.y + 18);
    return { left, top, width: w };
  })();

  return (
    <EntityInspectorContext.Provider
      value={{ openEntry, closeEntry, showTooltip, moveTooltip, hideTooltip }}
    >
      {children}

      {/* Floating Bilingual EN + PL Tooltip on Hover/Focus */}
      {tooltip && !active && (
        <div
          role="tooltip"
          style={tipStyle}
          className="fixed z-[70] pointer-events-none rounded-xl bg-[#0c1322]/97 border border-[#6ec4f2]/75 shadow-[0_14px_34px_rgba(3,6,14,0.8)] px-3.5 py-2.5 text-left"
        >
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#141d31] border border-[#2c3f63] shrink-0 mt-0.5">
              <PoE2EntityIcon kind={tooltip.entry.iconKind} size={24} />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-[10px] text-[#90a1c4] truncate">{tooltip.entry.categoryLabel}</div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono-num uppercase text-[#e8d474] font-semibold">EN</span>
                <span className="text-xs font-semibold text-[#eef2f9] leading-tight">
                  {tooltip.matchedLabel && tooltip.matchedLabel !== tooltip.entry.name
                    ? `${tooltip.matchedLabel} (${tooltip.entry.name})`
                    : tooltip.entry.name}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono-num uppercase text-[#6ec4f2] font-semibold">PL</span>
                <span className="text-xs text-[#9ddbff] leading-tight">{tooltip.entry.plName}</span>
              </div>
              <div className="text-[10px] text-[#7c8eb3] pt-0.5">Kliknij ikonę po pełny opis i staty</div>
            </div>
          </div>
        </div>
      )}

      {/* Full Bilingual Modal Card */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="entity-modal-title"
          onClick={closeEntry}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin bg-[#101727] border border-[#2c3f63] rounded-2xl shadow-2xl animate-panel"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Artwork or Live Skill Animation */}
            <div className="relative h-48 overflow-hidden bg-[#090d16] rounded-t-2xl">
              {ANIMATED_SKILL_IDS.has(active.id) ? (
                <SkillAnimationCanvas skillId={active.id} height={192} showCaption={false} />
              ) : (
                <img
                  src={active.image}
                  alt={active.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101727] via-[#101727]/55 to-transparent pointer-events-none" />
              <button
                type="button"
                aria-label="Zamknij opis"
                onClick={closeEntry}
                className="absolute top-3 left-3 z-30 p-2 rounded-lg bg-[#090d16]/85 border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center gap-3.5 pointer-events-none">
                <div className="p-1.5 rounded-xl bg-[#090d16]/90 border border-[#2c3f63] shrink-0">
                  <PoE2EntityIcon kind={active.iconKind} size={40} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs text-[#6ec4f2]">{active.categoryLabel}</div>
                  <h2
                    id="entity-modal-title"
                    className="font-display text-xl sm:text-2xl text-[#eef2f9] leading-tight truncate"
                  >
                    <span className="text-[11px] font-mono-num uppercase text-[#e8d474] mr-1.5 align-middle">EN</span>
                    {active.name}
                  </h2>
                  <div className="text-sm text-[#9ddbff] truncate">
                    <span className="text-[11px] font-mono-num uppercase text-[#6ec4f2] mr-1.5">PL</span>
                    {active.plName}
                  </div>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <p className="text-sm text-[#cfd8eb] leading-relaxed">
                <RichPoEText text={active.summary} />
              </p>

              {active.stats.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#6ec4f2]">Kluczowe parametry i statystyki</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {active.stats.map((st) => (
                      <div
                        key={st.label}
                        className="bg-[#141d31] border border-[#1f2c45] rounded-lg px-3.5 py-2.5 flex flex-col gap-0.5"
                      >
                        <span className="text-[11px] text-[#90a1c4]">{st.label}</span>
                        <span className="text-xs font-mono-num text-[#eef2f9] font-medium">
                          {st.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {active.interactions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#6ec4f2]">Interakcje i synergie</div>
                  <ul className="space-y-1.5 text-xs text-[#cfd8eb] leading-relaxed list-disc pl-4">
                    {active.interactions.map((line) => (
                      <li key={line}>
                        <RichPoEText text={line} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-[#141d31] border border-[#2c3f63] rounded-xl px-4 py-3 text-xs text-[#cfd8eb]">
                <span className="text-[#e8d474] font-medium">Wskazówka praktyczna: </span>
                <RichPoEText text={active.tip} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1f2c45]">
                <div className="flex items-center gap-2">
                  {active.arenaSkillId && onTryOnArena && (
                    <button
                      type="button"
                      onClick={() => {
                        onTryOnArena(active.arenaSkillId!);
                        closeEntry();
                      }}
                      className="px-4 py-2 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Przetestuj na Arenie 3D
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeEntry}
                    className="px-4 py-2 text-xs border border-[#2c3f63] text-[#cfd8eb] rounded-lg hover:border-[#6ec4f2] cursor-pointer"
                  >
                    Zamknij
                  </button>
                </div>

                {active.sourceUrl && (
                  <a
                    href={active.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-[#90a1c4] hover:text-[#6ec4f2] inline-flex items-center gap-1"
                  >
                    Źródło danych: PoE2DB <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </EntityInspectorContext.Provider>
  );
};

/**
 * Interactive bilingual badge (small animated icon + original English name) with EN+PL hover tooltip
 * and click-to-open modal encyclopedia card.
 */
export const PoEEntityChip: React.FC<{
  name: string;
  label?: string;
  iconSize?: number;
  className?: string;
}> = ({ name, label, iconSize = 15, className = '' }) => {
  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
  const entry = findEncyclopediaEntry(name);
  if (!entry) return <span className={className}>{label || name}</span>;
  const display = label || entry.name;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openEntry(entry);
      }}
      onMouseEnter={(e) => showTooltip(entry, e.clientX, e.clientY, display)}
      onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
      onMouseLeave={hideTooltip}
      onFocus={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        showTooltip(entry, r.left + r.width / 2, r.top, display);
      }}
      onBlur={hideTooltip}
      aria-label={`${display} (${entry.plName})`}
      className={`inline-flex items-center gap-1 text-[#eef2f9] underline decoration-[#6ec4f2]/55 underline-offset-2 hover:decoration-[#6ec4f2] hover:text-[#9ddbff] transition-colors cursor-pointer align-baseline mx-[1px] ${className}`}
    >
      <PoE2EntityIcon kind={entry.iconKind} size={iconSize} />
      <span>{display}</span>
    </button>
  );
};

/**
 * Auto-enriches any plain text mentioning PoE2 skills, passives, supports, items, orbs, runes,
 * ailments, infusions, or stats with small animated inline graphics + original English names.
 * Hover shows EN + PL translation; click opens full bilingual summary modal.
 */
export const RichPoEText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
  if (!text) return null;

  const parts = text.split(ENTITY_TOKEN_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const entry = findEncyclopediaEntry(part);
        if (!entry) return <React.Fragment key={idx}>{part}</React.Fragment>;
        const enLabel = getEnglishDisplayLabel(part, entry);

        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openEntry(entry);
            }}
            onMouseEnter={(e) => showTooltip(entry, e.clientX, e.clientY, enLabel)}
            onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              showTooltip(entry, r.left + r.width / 2, r.top, enLabel);
            }}
            onBlur={hideTooltip}
            aria-label={`${enLabel} — ${entry.plName}`}
            className="inline-flex items-center gap-1 text-[#eef2f9] underline decoration-[#6ec4f2]/55 underline-offset-2 hover:decoration-[#6ec4f2] hover:text-[#9ddbff] transition-colors cursor-pointer align-baseline mx-[1px]"
          >
            <PoE2EntityIcon kind={entry.iconKind} size={14} />
            <span>{enLabel}</span>
          </button>
        );
      })}
    </span>
  );
};
