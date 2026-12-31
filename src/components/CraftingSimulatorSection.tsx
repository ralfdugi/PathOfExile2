import React, { useMemo, useState } from 'react';
import { Box, GitCompare, Hammer, Redo2, Undo2 } from 'lucide-react';
import {
  applyCraftOrb,
  computeCraftScore,
  CRAFT_BASES,
  CRAFT_ORBS,
  CRAFT_RUNES,
  createEmptyCraftItem,
  type CraftedItemState,
  type CraftOrbDef,
} from '../data/poe2CraftingData';

interface Props {
  onInspectIn3D: (modelKind: 'staff' | 'wand' | 'focus' | 'robe' | 'helmet' | 'ring' | 'boots', rarity: 'normal' | 'magic' | 'rare') => void;
  onSaveCraftBonusToCompare?: (bonusLabel: string, spellLevels: number, spellDmg: number, castSpeed: number, esBonus: number) => void;
}

export const CraftingSimulatorSection: React.FC<Props> = ({
  onInspectIn3D,
  onSaveCraftBonusToCompare,
}) => {
  const [item, setItem] = useState<CraftedItemState>(() => {
    const start = createEmptyCraftItem('voltaic-staff');
    const t1 = applyCraftOrb(start, 'alchemy', () => 0.22);
    return t1.next;
  });
  const [history, setHistory] = useState<CraftedItemState[]>([]);
  const [future, setFuture] = useState<CraftedItemState[]>([]);
  const [logs, setLogs] = useState<string[]>(['Utworzono przykładowy Rare Voltaic Staff gotowy do dalszego craftingu.']);

  const base = useMemo(() => CRAFT_BASES.find((b) => b.id === item.baseId) ?? CRAFT_BASES[0], [item.baseId]);
  const score = useMemo(() => computeCraftScore(item), [item]);
  const totalOrbs = useMemo(
    () => Object.values(item.spentOrbs).reduce((s, n) => s + n, 0),
    [item.spentOrbs]
  );

  const pushHistory = (prev: CraftedItemState) => {
    setHistory((h) => [...h.slice(-24), prev]);
    setFuture([]);
  };

  const handleSelectBase = (baseId: string) => {
    pushHistory(item);
    setItem(createEmptyCraftItem(baseId));
    const b = CRAFT_BASES.find((x) => x.id === baseId) ?? CRAFT_BASES[0];
    setLogs((l) => [`Zmieniono bazę na ${b.name} (${b.plName}).`, ...l.slice(0, 14)]);
  };

  const handleOrb = (orbId: CraftOrbDef['id']) => {
    const res = applyCraftOrb(item, orbId);
    setLogs((l) => [res.message, ...l.slice(0, 14)]);
    if (res.ok) {
      pushHistory(item);
      setItem(res.next);
    }
  };

  const handleSocketRune = (runeId: string) => {
    if (item.corrupted) {
      setLogs((l) => ['Nie można włożyć runy do skorumpowanego przedmiotu.', ...l.slice(0, 14)]);
      return;
    }
    if (item.runes.length >= item.sockets) {
      setLogs((l) => ["Brak wolnych gniazd. Użyj Artificer's Orb, aby dodać gniazdo.", ...l.slice(0, 14)]);
      return;
    }
    pushHistory(item);
    const rune = CRAFT_RUNES.find((r) => r.id === runeId);
    setItem({ ...item, runes: [...item.runes, runeId] });
    setLogs((l) => [`Osadzono runę: ${rune?.name ?? runeId} (${rune?.plName ?? ''}).`, ...l.slice(0, 14)]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [item, ...f.slice(0, 24)]);
    setItem(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const nxt = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, item]);
    setItem(nxt);
  };

  const handleExportCompare = () => {
    if (!onSaveCraftBonusToCompare) return;
    const allAffixes = [...item.prefixes, ...item.suffixes];
    const spellLevels = allAffixes.find((a) => a.affixId === 'spell-levels') ? 5 - (allAffixes.find((a) => a.affixId === 'spell-levels')!.tier - 1) : 0;
    const spellDmg = allAffixes.find((a) => a.affixId === 'spell-damage') ? 95 : 0;
    const castSpeed = allAffixes.find((a) => a.affixId === 'cast-speed') ? 24 : 0;
    const esBonus = allAffixes.find((a) => a.affixId === 'max-es') ? 140 : 0;
    onSaveCraftBonusToCompare(`Craft: ${base.name} (${score}/100)`, Math.max(0, spellLevels), spellDmg, castSpeed, esBonus);
  };

  const rarityBorder = item.corrupted
    ? 'border-[#e17c7c]'
    : item.rarity === 'rare'
      ? 'border-[#e8d474]'
      : item.rarity === 'magic'
        ? 'border-[#6ec4f2]'
        : 'border-[#4a5670]';

  const rarityText = item.rarity === 'rare' ? 'text-[#e8d474]' : item.rarity === 'magic' ? 'text-[#6ec4f2]' : 'text-[#eef2f9]';

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Symulator rzemiosła · Orby, Runy i Afiksy</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Warsztat Craftingu PoE2</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Cofnij
          </button>
          <button
            type="button"
            disabled={future.length === 0}
            onClick={handleRedo}
            className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
            Ponów
          </button>
          <button
            type="button"
            onClick={() => onInspectIn3D(base.modelKind, item.rarity)}
            className="px-3.5 py-1.5 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer"
          >
            <Box className="w-3.5 h-3.5" />
            Obejrzyj model 3D
          </button>
        </div>
      </div>

      {/* Base selector */}
      <div className="flex flex-wrap gap-2">
        {CRAFT_BASES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => handleSelectBase(b.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
              b.id === base.id
                ? 'bg-[#17233b] border-[#6ec4f2] text-[#eef2f9]'
                : 'bg-[#0d121f] border-[#1f2c45] text-[#9fb0d1] hover:border-[#2c3f63]'
            }`}
          >
            {b.name} <span className="text-[#6c7fa3]">({b.plName})</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Item Card Tooltip */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`bg-[#0b0f18] border-2 ${rarityBorder} rounded-xl p-5 space-y-4`}>
            <div className="text-center border-b border-[#1f2c45] pb-3">
              <div className="text-[11px] uppercase tracking-wider text-[#7f90b3]">
                {item.rarity.toUpperCase()} {base.slot.toUpperCase()}
                {item.corrupted ? ' · CORRUPTED' : ''}
              </div>
              <div className={`font-display text-xl mt-0.5 ${rarityText}`}>{base.name}</div>
              <div className="text-xs text-[#90a1c4]">{base.plName}</div>
            </div>

            <div className="text-xs text-[#9ec5ff] text-center border-b border-[#172136] pb-3">
              {base.implicit}
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#64789e] mb-1">
                  Prefiksy ({item.prefixes.length}/3)
                </div>
                {item.prefixes.length === 0 ? (
                  <div className="text-[#56688a] italic">Brak wylosowanych prefiksów</div>
                ) : (
                  item.prefixes.map((p) => (
                    <div key={`${p.affixId}-${p.tier}`} className="flex items-center justify-between gap-2 py-0.5">
                      <span className="text-[#eef2f9]" title={p.plName}>{p.label}</span>
                      <span className="font-mono-num text-[10px] text-[#6ec4f2] shrink-0">T{p.tier}</span>
                    </div>
                  ))
                )}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#64789e] mb-1">
                  Sufiksy ({item.suffixes.length}/3)
                </div>
                {item.suffixes.length === 0 ? (
                  <div className="text-[#56688a] italic">Brak wylosowanych sufiksów</div>
                ) : (
                  item.suffixes.map((s) => (
                    <div key={`${s.affixId}-${s.tier}`} className="flex items-center justify-between gap-2 py-0.5">
                      <span className="text-[#cfd8eb]" title={s.plName}>{s.label}</span>
                      <span className="font-mono-num text-[10px] text-[#e8d474] shrink-0">T{s.tier}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {base.maxSockets > 0 && (
              <div className="pt-3 border-t border-[#172136] space-y-2">
                <div className="text-[10px] uppercase tracking-wider text-[#64789e]">
                  Gniazda run ({item.runes.length}/{item.sockets}, maks. {base.maxSockets})
                </div>
                <div className="flex items-center gap-2">
                  {Array.from({ length: item.sockets }).map((_, idx) => {
                    const rid = item.runes[idx];
                    const rune = CRAFT_RUNES.find((r) => r.id === rid);
                    return (
                      <div
                        key={idx}
                        className="px-2.5 py-1.5 rounded-lg border border-[#2c3f63] bg-[#101727] text-[11px]"
                        style={{ color: rune?.accentHex ?? '#64789e' }}
                      >
                        {rune ? `${rune.name}` : 'Puste gniazdo'}
                      </div>
                    );
                  })}
                  {item.sockets === 0 && (
                    <span className="text-[11px] text-[#64789e]">Brak gniazd — użyj Artificer&apos;s Orb</span>
                  )}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#1f2c45] flex items-center justify-between text-xs font-mono-num">
              <span className="text-[#90a1c4]">Ocena craftu</span>
              <span className="text-[#e8d474] font-semibold">{score}/100</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#17223a] overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${score}%`, backgroundColor: score >= 75 ? '#7ec296' : score >= 45 ? '#e8d474' : '#6ec4f2' }}
              />
            </div>

            {onSaveCraftBonusToCompare && (
              <button
                type="button"
                onClick={handleExportCompare}
                className="w-full py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#e8d474] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <GitCompare className="w-3.5 h-3.5 text-[#e8d474]" />
                Wyślij efekt do porównywarki A/B
              </button>
            )}
          </div>
        </div>

        {/* Right: Orbs + Runes + Cost Log */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg text-[#eef2f9] flex items-center gap-2">
                <Hammer className="w-4 h-4 text-[#e8d474]" />
                Waluta craftingu (Orby)
              </h3>
              <span className="text-xs font-mono-num text-[#90a1c4]">Zużyto łącznie: {totalOrbs}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CRAFT_ORBS.map((orb) => {
                const used = item.spentOrbs[orb.id] ?? 0;
                return (
                  <button
                    key={orb.id}
                    type="button"
                    onClick={() => handleOrb(orb.id)}
                    className="p-3 rounded-lg bg-[#0d121f] border border-[#1f2c45] hover:border-[#6ec4f2] text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate" style={{ color: orb.accentHex }}>
                        {orb.name}
                      </span>
                      {used > 0 && (
                        <span className="font-mono-num text-[10px] text-[#90a1c4]">{used}×</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#cfd8eb] mt-0.5">{orb.plName}</div>
                    <div className="text-[10px] text-[#64789e] mt-1">{orb.shortRule}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-3">
            <h3 className="font-display text-base text-[#eef2f9]">Runy i Rdzenie Duszy (Runes & Soul Cores)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CRAFT_RUNES.map((rune) => (
                <button
                  key={rune.id}
                  type="button"
                  onClick={() => handleSocketRune(rune.id)}
                  className="p-2.5 rounded-lg bg-[#0d121f] border border-[#1f2c45] hover:border-[#2c3f63] text-left cursor-pointer"
                >
                  <div className="text-xs font-semibold" style={{ color: rune.accentHex }}>
                    {rune.name} <span className="font-normal text-[#90a1c4]">({rune.plName})</span>
                  </div>
                  <div className="text-[11px] text-[#7f90b3] mt-0.5">{rune.effect}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#0d121f] border border-[#1f2c45] rounded-xl p-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64789e]">Dziennik ostatnich operacji</div>
            <ul className="space-y-1 text-xs text-[#9fb0d1] max-h-36 overflow-y-auto">
              {logs.map((line, i) => (
                <li key={i} className={i === 0 ? 'text-[#eef2f9]' : 'text-[#7f90b3]'}>
                  {i === 0 ? '› ' : '· '}{line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
