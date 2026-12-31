import React, { useMemo, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import {
  ATTRIBUTE_META,
  DEFAULT_ASCENDANCY_ID,
  DEFAULT_CLASS_ID,
  POE2_CLASSES,
  findPoE2Ascendancy,
  findPoE2Class,
  getTotalActiveAscendancies,
  type PoE2Class,
  type PoE2ClassFilter,
} from '../data/poe2Classes';
import { getClassPortrait } from '../data/poe2ClassPortraits';

interface HoverTipState {
  cat: string;
  en: string;
  pl: string;
  sub: string;
  iconSvgInner: string;
  portraitUrl?: string;
  x: number;
  y: number;
}

const FILTERS: Array<{ id: PoE2ClassFilter; label: string; color?: string }> = [
  { id: 'all', label: `Wszystkie (${POE2_CLASSES.length})` },
  { id: 'STR', label: 'STR', color: ATTRIBUTE_META.STR.color },
  { id: 'DEX', label: 'DEX', color: ATTRIBUTE_META.DEX.color },
  { id: 'INT', label: 'INT', color: ATTRIBUTE_META.INT.color },
  { id: 'hybrid', label: 'Hybrydy' },
];

const ClassSvgIcon: React.FC<{ inner: string; size?: number; className?: string }> = ({
  inner,
  size = 28,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
    dangerouslySetInnerHTML={{ __html: inner }}
  />
);

function matchesFilter(cls: PoE2Class, filter: PoE2ClassFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'hybrid') return cls.attributes.length > 1;
  return cls.attributes.length === 1 && cls.attributes[0] === filter;
}

export const ClassSelectorBar: React.FC<{
  selectedClassId: string;
  selectedAscendancyId: string;
  onSelectClass: (classId: string, defaultAscId: string) => void;
  onSelectAscendancy: (ascId: string) => void;
}> = ({ selectedClassId, selectedAscendancyId, onSelectClass, onSelectAscendancy }) => {
  const [filter, setFilter] = useState<PoE2ClassFilter>('all');
  const [tip, setTip] = useState<HoverTipState | null>(null);

  const selectedClass = useMemo(() => findPoE2Class(selectedClassId), [selectedClassId]);
  const selectedAsc = useMemo(
    () => findPoE2Ascendancy(selectedClass, selectedAscendancyId),
    [selectedClass, selectedAscendancyId]
  );

  const filteredClasses = useMemo(
    () => POE2_CLASSES.filter((c) => matchesFilter(c, filter)),
    [filter]
  );

  const totalAsc = useMemo(() => getTotalActiveAscendancies(), []);
  const isFullGuideSelected =
    selectedClass.id === DEFAULT_CLASS_ID && selectedAsc?.id === DEFAULT_ASCENDANCY_ID;

  const showClassTip = (cls: PoE2Class, x: number, y: number) => {
    setTip({
      cat: cls.status === 'planned' ? 'Klasa (planowana w PoE2)' : 'Klasa bazowa · Path of Exile 2',
      en: cls.name,
      pl: cls.plName,
      sub: `${cls.attributes.join(' / ')} · ${cls.weaponFocus}`,
      iconSvgInner: cls.iconSvgInner,
      portraitUrl: getClassPortrait(cls.id),
      x,
      y,
    });
  };

  const showAscTip = (cls: PoE2Class, ascIdx: number, x: number, y: number) => {
    const asc = cls.ascendancies[ascIdx];
    if (!asc) return;
    setTip({
      cat: `Ascendancy · ${cls.name}`,
      en: asc.name,
      pl: asc.plName,
      sub: asc.playstyle,
      iconSvgInner: asc.iconSvgInner,
      x,
      y,
    });
  };

  const tipStyle = (() => {
    if (!tip || typeof window === 'undefined') return undefined;
    const w = 268;
    const estH = 98;
    const left = Math.max(10, Math.min(window.innerWidth - w - 10, tip.x - w / 2));
    const above = tip.y - estH - 14;
    const top = above >= 10 ? above : Math.min(window.innerHeight - estH - 10, tip.y + 18);
    return { left, top, width: w };
  })();

  return (
    <section
      aria-label="Wybór klasy i podklasy Path of Exile 2"
      className="bg-[#101727] border border-[#1f2c45] rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Header + Attribute Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-display text-base sm:text-lg text-[#eef2f9]">
              Klasy i podklasy (Ascendancy)
            </h2>
            <span className="text-[11px] font-mono-num text-[#90a1c4]">
              {POE2_CLASSES.length} klas · {totalAsc} aktywnych podklas
            </span>
          </div>
          <p className="text-xs text-[#90a1c4]">
            Najedź na dowolną ikonę, aby zobaczyć nazwę EN i tłumaczenie PL. Wybierz klasę oraz podklasę:
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtr atrybutów klas"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0b101b] border border-[#1f2c45]"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                  active
                    ? 'bg-[#1f2f4d] text-[#eef2f9] border border-[#6ec4f2]/60'
                    : 'text-[#90a1c4] hover:text-[#eef2f9] border border-transparent'
                }`}
              >
                {f.color && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: f.color }}
                    aria-hidden="true"
                  />
                )}
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* All 12 Base Classes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {filteredClasses.map((cls) => {
          const isSelected = cls.id === selectedClass.id;
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() =>
                onSelectClass(cls.id, cls.ascendancies[0]?.id ?? '')
              }
              onMouseEnter={(e) => showClassTip(cls, e.clientX, e.clientY)}
              onMouseMove={(e) => setTip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null))}
              onMouseLeave={() => setTip(null)}
              onFocus={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                showClassTip(cls, r.left + r.width / 2, r.top);
              }}
              onBlur={() => setTip(null)}
              aria-pressed={isSelected}
              aria-label={`${cls.name} (${cls.plName})`}
              style={isSelected ? { borderColor: cls.accentHex } : undefined}
              className={`group text-left rounded-xl p-2 sm:p-2.5 border transition-all cursor-pointer flex items-center gap-2 sm:gap-2.5 min-w-0 ${
                isSelected
                  ? 'bg-[#162138] shadow-[0_0_0_1px_rgba(110,196,242,0.18)]'
                  : 'bg-[#0c1220] border-[#1f2c45] hover:border-[#2c3f63] hover:bg-[#121a2d]'
              }`}
            >
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#2c3f63]/80 bg-[#070b13] shrink-0 transition-transform group-hover:scale-105">
                <img
                  src={getClassPortrait(cls.id)}
                  alt={`${cls.name} (${cls.plName})`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#eef2f9] truncate leading-tight">
                  {cls.name}
                </div>
                <div className="flex items-center gap-1 mt-1 whitespace-nowrap">
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    {cls.attributes.map((attr) => (
                      <span
                        key={attr}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: ATTRIBUTE_META[attr].color }}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className="text-[9.5px] sm:text-[10px] font-mono-num text-[#90a1c4] truncate">
                    {cls.attributes.join('/')}
                  </span>
                  {cls.status === 'planned' ? (
                    <span className="text-[9px] text-[#e8d474]/90 ml-auto shrink-0">Wkrótce</span>
                  ) : cls.fullGuideAvailable ? (
                    <span className="text-[9px] text-[#6ec4f2] ml-auto shrink-0">Poradnik</span>
                  ) : (
                    <span className="text-[9px] text-[#7c8eb3] ml-auto shrink-0">
                      {cls.ascendancies.length}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subclasses / Ascendancies Panel for Selected Class */}
      <div className="pt-3 border-t border-[#1c2840] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#2c3f63] bg-[#070b13] shrink-0">
              <img
                src={getClassPortrait(selectedClass.id)}
                alt={`${selectedClass.name} (${selectedClass.plName})`}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#eef2f9]">
                  {selectedClass.name}
                </span>
                <span className="text-xs text-[#9ddbff]">
                  {selectedClass.plName}
                </span>
                <span className="text-[11px] font-mono-num text-[#90a1c4]">
                  · {selectedClass.weaponFocus}
                </span>
              </div>
              <p className="text-xs text-[#90a1c4] leading-snug">{selectedClass.summary}</p>
            </div>
          </div>

          <a
            href={selectedClass.poe2dbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-[#6ec4f2] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            {selectedClass.name} na PoE2DB <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {selectedClass.ascendancies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {selectedClass.ascendancies.map((asc, idx) => {
              const isAscSelected = selectedAsc?.id === asc.id;
              return (
                <div
                  key={asc.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectAscendancy(asc.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectAscendancy(asc.id);
                    }
                  }}
                  onMouseEnter={(e) => showAscTip(selectedClass, idx, e.clientX, e.clientY)}
                  onMouseMove={(e) => setTip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null))}
                  onMouseLeave={() => setTip(null)}
                  onFocus={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    showAscTip(selectedClass, idx, r.left + r.width / 2, r.top);
                  }}
                  onBlur={() => setTip(null)}
                  aria-pressed={isAscSelected}
                  style={isAscSelected ? { borderColor: asc.accentHex } : undefined}
                  className={`rounded-xl p-3 border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isAscSelected
                      ? 'bg-[#17233b]'
                      : 'bg-[#0c1220] border-[#1f2c45] hover:border-[#2c3f63] hover:bg-[#121a2d]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <ClassSvgIcon inner={asc.iconSvgInner} size={32} className="mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#eef2f9] truncate">
                          {asc.name}
                        </span>
                        {asc.fullGuideAvailable ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#6ec4f2] whitespace-nowrap shrink-0">
                            <Sparkles className="w-3 h-3" /> Pełny poradnik
                          </span>
                        ) : isAscSelected ? (
                          <span
                            className="text-[10px] font-medium whitespace-nowrap shrink-0"
                            style={{ color: asc.accentHex }}
                          >
                            Wybrano
                          </span>
                        ) : null}
                      </div>
                      <div className="text-[11px] text-[#9ddbff] leading-tight">
                        {asc.plName}
                      </div>
                      <p className="text-[11px] text-[#90a1c4] leading-relaxed mt-1">
                        {asc.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#1b2740]/80 text-[10px]">
                    <span className="font-mono-num text-[#7c8eb3] truncate">{asc.playstyle}</span>
                    <a
                      href={asc.poe2dbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#6ec4f2] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      PoE2DB <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl p-3.5 border border-dashed border-[#2c3f63] bg-[#0c1220] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-2xl">
              <div className="text-xs font-semibold text-[#e8d474]">
                {selectedClass.name} ({selectedClass.plName}) — wkrótce w Path of Exile 2
              </div>
              <p className="text-xs text-[#90a1c4]">
                Ta klasa i jej podklasy Ascendancy nie zostały jeszcze udostępnione w grze. Po ich premierze uzupełnimy szczegółowy opis i drzewko.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectClass(DEFAULT_CLASS_ID, DEFAULT_ASCENDANCY_ID)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1a2540] border border-[#6ec4f2]/50 text-[#6ec4f2] hover:bg-[#223052] transition-colors cursor-pointer whitespace-nowrap"
            >
              Wróć do Sorceress → Stormweaver
            </button>
          </div>
        )}

        {!isFullGuideSelected && selectedClass.ascendancies.length > 0 && (
          <div className="rounded-xl px-3.5 py-2.5 bg-[#0e1526] border border-[#2c3f63] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#cfd8eb]">
              Wybrano podgląd:{' '}
              <strong className="text-[#eef2f9]">
                {selectedClass.name} → {selectedAsc?.name}
              </strong>{' '}
              <span className="text-[#90a1c4]">
                — szczegółowe drzewko pasywne, leveling 5–90 i Arena 3D poniżej dotyczą buildu{' '}
                <strong className="text-[#9ddbff]">Sorceress → Stormweaver</strong>.
              </span>
            </span>
            <button
              type="button"
              onClick={() => onSelectClass(DEFAULT_CLASS_ID, DEFAULT_ASCENDANCY_ID)}
              className="text-[#6ec4f2] hover:underline font-medium whitespace-nowrap cursor-pointer"
            >
              Przełącz na Stormweaver →
            </button>
          </div>
        )}
      </div>

      {/* Floating EN + PL Hover Tooltip */}
      {tip && (
        <div
          role="tooltip"
          style={tipStyle}
          className="fixed z-[70] pointer-events-none rounded-xl bg-[#0c1322]/97 border border-[#6ec4f2]/75 shadow-[0_14px_34px_rgba(3,6,14,0.82)] px-3.5 py-2.5 text-left"
        >
          <div className="flex items-start gap-2.5">
            {tip.portraitUrl ? (
              <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#2c3f63] bg-[#070b13] shrink-0 mt-0.5">
                <img src={tip.portraitUrl} alt={tip.en} className="w-full h-full object-cover object-top" />
              </div>
            ) : (
              <div className="p-1 rounded-lg bg-[#141d31] border border-[#2c3f63] shrink-0 mt-0.5">
                <ClassSvgIcon inner={tip.iconSvgInner} size={26} />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-[10px] text-[#90a1c4] truncate">{tip.cat}</div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono-num uppercase text-[#e8d474] font-semibold">EN</span>
                <span className="text-xs font-semibold text-[#eef2f9] leading-tight">{tip.en}</span>
              </div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono-num uppercase text-[#6ec4f2] font-semibold">PL</span>
                <span className="text-xs text-[#9ddbff] leading-tight">{tip.pl}</span>
              </div>
              <div className="text-[10px] text-[#7c8eb3] truncate pt-0.5">{tip.sub}</div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
