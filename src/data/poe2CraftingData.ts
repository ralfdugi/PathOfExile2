export type CraftItemRarity = 'normal' | 'magic' | 'rare';

export interface CraftBaseItem {
  id: string;
  name: string;
  plName: string;
  slot: 'weapon' | 'offhand' | 'armour' | 'ring';
  modelKind: 'staff' | 'wand' | 'focus' | 'robe' | 'helmet' | 'ring' | 'boots';
  implicit: string;
  maxSockets: number;
}

export interface CraftAffixDef {
  id: string;
  kind: 'prefix' | 'suffix';
  name: string;
  plName: string;
  weight: number;
  slots: Array<'weapon' | 'offhand' | 'armour' | 'ring'>;
  tiers: Array<{ tier: number; label: string; power: number }>;
}

export interface CraftOrbDef {
  id:
    | 'transmutation'
    | 'augmentation'
    | 'regal'
    | 'exalted'
    | 'chaos'
    | 'alchemy'
    | 'artificer'
    | 'vaal'
    | 'scour';
  name: string;
  plName: string;
  shortRule: string;
  accentHex: string;
}

export interface CraftRuneDef {
  id: string;
  name: string;
  plName: string;
  effect: string;
  accentHex: string;
  modelColor: number;
}

export interface CraftedItemState {
  baseId: string;
  rarity: CraftItemRarity;
  corrupted: boolean;
  sockets: number;
  runes: string[];
  prefixes: Array<{ affixId: string; name: string; plName: string; tier: number; label: string; power: number }>;
  suffixes: Array<{ affixId: string; name: string; plName: string; tier: number; label: string; power: number }>;
  spentOrbs: Record<string, number>;
}

export const CRAFT_BASES: CraftBaseItem[] = [
  { id: 'voltaic-staff', name: 'Voltaic Staff', plName: 'Kostur Woltaiczny', slot: 'weapon', modelKind: 'staff', implicit: '+1–3% Lightning Damage per Socket', maxSockets: 2 },
  { id: 'omen-wand', name: 'Attuned Wand', plName: 'Różdżka Zestrojona', slot: 'weapon', modelKind: 'wand', implicit: '18% increased Cast Speed', maxSockets: 1 },
  { id: 'sanctum-focus', name: 'Crystal Focus', plName: 'Kryształowy Focus', slot: 'offhand', modelKind: 'focus', implicit: '+85 to maximum Energy Shield', maxSockets: 1 },
  { id: 'vile-robe', name: 'Vile Robe', plName: 'Szata Arkana', slot: 'armour', modelKind: 'robe', implicit: '+240 Energy Shield', maxSockets: 2 },
  { id: 'solar-crown', name: 'Sandsworn Tiara', plName: 'Korona Pustyni', slot: 'armour', modelKind: 'helmet', implicit: '+120 Energy Shield', maxSockets: 1 },
  { id: 'sapphire-ring', name: 'Sapphire Ring', plName: 'Pierścień Szafirowy', slot: 'ring', modelKind: 'ring', implicit: '+25% to Cold Resistance', maxSockets: 0 },
  { id: 'storm-boots', name: 'Silk Slippers', plName: 'Jedwabne Buty', slot: 'armour', modelKind: 'boots', implicit: '+95 Energy Shield', maxSockets: 1 },
];

export const CRAFT_ORBS: CraftOrbDef[] = [
  { id: 'transmutation', name: 'Orb of Transmutation', plName: 'Kula Transmutacji', shortRule: 'Normal → Magic (1 afiks)', accentHex: '#6ec4f2' },
  { id: 'augmentation', name: 'Orb of Augmentation', plName: 'Kula Wzmocnienia', shortRule: 'Magic: dodaje 2. afiks', accentHex: '#7ad4ea' },
  { id: 'regal', name: 'Regal Orb', plName: 'Kula Królewska', shortRule: 'Magic → Rare (+1 afiks)', accentHex: '#e8d474' },
  { id: 'alchemy', name: 'Orb of Alchemy', plName: 'Kula Alchemii', shortRule: 'Normal → Rare (4 afiksy)', accentHex: '#e8b95b' },
  { id: 'exalted', name: 'Exalted Orb', plName: 'Kula Wywyższenia', shortRule: 'Rare: dodaje nowy afiks (do 6)', accentHex: '#f6de8d' },
  { id: 'chaos', name: 'Chaos Orb', plName: 'Kula Chaosu', shortRule: 'Rare: usuwa 1 losowy i losuje nowy', accentHex: '#c78ef5' },
  { id: 'artificer', name: "Artificer's Orb", plName: 'Kula Rzemieślnika', shortRule: 'Dodaje gniazdo na runę', accentHex: '#90a1c4' },
  { id: 'vaal', name: 'Vaal Orb', plName: 'Kula Vaal', shortRule: 'Korupcja (ryzyko +implicit lub reroll)', accentHex: '#e17c7c' },
  { id: 'scour', name: 'Reset Base', plName: 'Czysta baza', shortRule: 'Przywraca czysty biały przedmiot', accentHex: '#7f90b3' },
];

export const CRAFT_RUNES: CraftRuneDef[] = [
  { id: 'storm-rune', name: 'Storm Rune', plName: 'Runa Burzy', effect: '+12% Lightning Res / +1–20 Lightning Dmg', accentHex: '#e8d474', modelColor: 0xe8d474 },
  { id: 'glacial-rune', name: 'Glacial Rune', plName: 'Runa Lodowa', effect: '+12% Cold Res / +Cold Dmg to Spells', accentHex: '#7ad4ea', modelColor: 0x7ad4ea },
  { id: 'desert-rune', name: 'Desert Rune', plName: 'Runa Pustyni', effect: '+12% Fire Res / +Fire Dmg', accentHex: '#ee8450', modelColor: 0xee8450 },
  { id: 'iron-rune', name: 'Iron Rune', plName: 'Runa Żelaza', effect: '+20% Energy Shield / Armour / Evasion', accentHex: '#cfd8eb', modelColor: 0xcfd8eb },
  { id: 'soul-core-azcapa', name: 'Soul Core of Azcapa', plName: 'Rdzeń Duszy Azcapy', effect: '+15 Spirit / +10% Item Rarity', accentHex: '#6ec4f2', modelColor: 0x6ec4f2 },
  { id: 'soul-core-citalotl', name: 'Soul Core of Citalotl', plName: 'Rdzeń Duszy Citalotl', effect: '+12% Chaos Resistance / +30 Mana', accentHex: '#c78ef5', modelColor: 0xc78ef5 },
];

export const CRAFT_AFFIX_POOL: CraftAffixDef[] = [
  {
    id: 'spell-levels',
    kind: 'prefix',
    name: '+Level of Spell Skills',
    plName: '+Poziom wszystkich zaklęć',
    weight: 45,
    slots: ['weapon', 'offhand'],
    tiers: [
      { tier: 1, label: '+5 to Level of all Spell Skills', power: 40 },
      { tier: 2, label: '+4 to Level of all Spell Skills', power: 32 },
      { tier: 3, label: '+3 to Level of all Spell Skills', power: 24 },
      { tier: 4, label: '+2 to Level of all Spell Skills', power: 16 },
      { tier: 5, label: '+1 to Level of all Spell Skills', power: 10 },
    ],
  },
  {
    id: 'spell-damage',
    kind: 'prefix',
    name: 'Increased Spell Damage',
    plName: 'Zwiększone obrażenia zaklęć',
    weight: 120,
    slots: ['weapon', 'offhand'],
    tiers: [
      { tier: 1, label: '115% increased Spell Damage', power: 32 },
      { tier: 2, label: '92% increased Spell Damage', power: 25 },
      { tier: 3, label: '68% increased Spell Damage', power: 18 },
      { tier: 4, label: '48% increased Spell Damage', power: 12 },
    ],
  },
  {
    id: 'extra-lightning',
    kind: 'prefix',
    name: 'Gain % as Extra Lightning',
    plName: 'Dodatkowe obrażenia od błyskawic',
    weight: 85,
    slots: ['weapon'],
    tiers: [
      { tier: 1, label: 'Gain 30% of Damage as Extra Lightning', power: 30 },
      { tier: 2, label: 'Gain 22% of Damage as Extra Lightning', power: 22 },
      { tier: 3, label: 'Gain 15% of Damage as Extra Lightning', power: 15 },
    ],
  },
  {
    id: 'max-es',
    kind: 'prefix',
    name: 'Maximum Energy Shield',
    plName: 'Maksymalna tarcza Energy Shield',
    weight: 125,
    slots: ['offhand', 'armour', 'ring'],
    tiers: [
      { tier: 1, label: '+185 to maximum Energy Shield', power: 30 },
      { tier: 2, label: '+125 to maximum Energy Shield', power: 22 },
      { tier: 3, label: '+78 to maximum Energy Shield', power: 14 },
      { tier: 4, label: '+42 to maximum Energy Shield', power: 8 },
    ],
  },
  {
    id: 'max-life',
    kind: 'prefix',
    name: 'Maximum Life',
    plName: 'Maksymalne życie',
    weight: 125,
    slots: ['armour', 'ring'],
    tiers: [
      { tier: 1, label: '+125 to maximum Life', power: 24 },
      { tier: 2, label: '+90 to maximum Life', power: 18 },
      { tier: 3, label: '+62 to maximum Life', power: 12 },
    ],
  },
  {
    id: 'max-mana',
    kind: 'prefix',
    name: 'Maximum Mana',
    plName: 'Maksymalna mana',
    weight: 110,
    slots: ['weapon', 'offhand', 'armour', 'ring'],
    tiers: [
      { tier: 1, label: '+145 to maximum Mana', power: 18 },
      { tier: 2, label: '+102 to maximum Mana', power: 13 },
      { tier: 3, label: '+64 to maximum Mana', power: 8 },
    ],
  },
  {
    id: 'cast-speed',
    kind: 'suffix',
    name: 'Increased Cast Speed',
    plName: 'Szybkość rzucania zaklęć',
    weight: 95,
    slots: ['weapon', 'offhand', 'ring'],
    tiers: [
      { tier: 1, label: '32% increased Cast Speed', power: 28 },
      { tier: 2, label: '24% increased Cast Speed', power: 21 },
      { tier: 3, label: '16% increased Cast Speed', power: 14 },
    ],
  },
  {
    id: 'crit-chance',
    kind: 'suffix',
    name: 'Critical Hit Chance for Spells',
    plName: 'Szansa na trafienie krytyczne zaklęć',
    weight: 85,
    slots: ['weapon', 'offhand'],
    tiers: [
      { tier: 1, label: '92% increased Crit Chance for Spells', power: 26 },
      { tier: 2, label: '68% increased Crit Chance for Spells', power: 19 },
      { tier: 3, label: '42% increased Crit Chance for Spells', power: 12 },
    ],
  },
  {
    id: 'fire-res',
    kind: 'suffix',
    name: 'Fire Resistance',
    plName: 'Odporność na ogień',
    weight: 120,
    slots: ['armour', 'ring', 'offhand'],
    tiers: [
      { tier: 1, label: '+42% to Fire Resistance', power: 20 },
      { tier: 2, label: '+32% to Fire Resistance', power: 15 },
      { tier: 3, label: '+21% to Fire Resistance', power: 10 },
    ],
  },
  {
    id: 'cold-res',
    kind: 'suffix',
    name: 'Cold Resistance',
    plName: 'Odporność na zimno',
    weight: 120,
    slots: ['armour', 'ring', 'offhand'],
    tiers: [
      { tier: 1, label: '+42% to Cold Resistance', power: 20 },
      { tier: 2, label: '+32% to Cold Resistance', power: 15 },
      { tier: 3, label: '+21% to Cold Resistance', power: 10 },
    ],
  },
  {
    id: 'lightning-res',
    kind: 'suffix',
    name: 'Lightning Resistance',
    plName: 'Odporność na błyskawice',
    weight: 120,
    slots: ['armour', 'ring', 'offhand'],
    tiers: [
      { tier: 1, label: '+42% to Lightning Resistance', power: 20 },
      { tier: 2, label: '+32% to Lightning Resistance', power: 15 },
      { tier: 3, label: '+21% to Lightning Resistance', power: 10 },
    ],
  },
  {
    id: 'chaos-res',
    kind: 'suffix',
    name: 'Chaos Resistance',
    plName: 'Odporność na chaos',
    weight: 70,
    slots: ['armour', 'ring'],
    tiers: [
      { tier: 1, label: '+27% to Chaos Resistance', power: 24 },
      { tier: 2, label: '+19% to Chaos Resistance', power: 17 },
      { tier: 3, label: '+12% to Chaos Resistance', power: 10 },
    ],
  },
  {
    id: 'spirit-suffix',
    kind: 'suffix',
    name: 'Intelligence / Spirit',
    plName: 'Inteligencja / Spirit',
    weight: 90,
    slots: ['weapon', 'offhand', 'armour', 'ring'],
    tiers: [
      { tier: 1, label: '+34 to Intelligence', power: 20 },
      { tier: 2, label: '+24 to Intelligence', power: 14 },
      { tier: 3, label: '+16 to Intelligence', power: 9 },
    ],
  },
];

export function createEmptyCraftItem(baseId: string): CraftedItemState {
  return {
    baseId,
    rarity: 'normal',
    corrupted: false,
    sockets: 0,
    runes: [],
    prefixes: [],
    suffixes: [],
    spentOrbs: {},
  };
}

function pickWeightedAffix(
  slot: CraftBaseItem['slot'],
  kind: 'prefix' | 'suffix',
  excludeIds: Set<string>,
  rng: () => number
): CraftedItemState['prefixes'][number] | null {
  const pool = CRAFT_AFFIX_POOL.filter(
    (a) => a.kind === kind && a.slots.includes(slot) && !excludeIds.has(a.id)
  );
  if (pool.length === 0) return null;
  const totalWeight = pool.reduce((sum, a) => sum + a.weight, 0);
  let r = rng() * totalWeight;
  let chosen = pool[0];
  for (const a of pool) {
    r -= a.weight;
    if (r <= 0) {
      chosen = a;
      break;
    }
  }
  const tierRoll = rng();
  const tierIdx = tierRoll < 0.14 ? 0 : tierRoll < 0.42 ? 1 : tierRoll < 0.74 ? 2 : chosen.tiers.length - 1;
  const tier = chosen.tiers[Math.min(tierIdx, chosen.tiers.length - 1)];
  return {
    affixId: chosen.id,
    name: chosen.name,
    plName: chosen.plName,
    tier: tier.tier,
    label: tier.label,
    power: tier.power,
  };
}

export function applyCraftOrb(
  item: CraftedItemState,
  orbId: CraftOrbDef['id'],
  rng: () => number = Math.random
): { next: CraftedItemState; message: string; ok: boolean } {
  const base = CRAFT_BASES.find((b) => b.id === item.baseId) ?? CRAFT_BASES[0];

  if (orbId === 'scour') {
    return { next: createEmptyCraftItem(base.id), message: `Zresetowano bazę: ${base.name}.`, ok: true };
  }

  if (item.corrupted) {
    return { next: item, message: 'Przedmiot jest skorumpowany (Corrupted) — nie można go dalej modyfikować.', ok: false };
  }

  const next: CraftedItemState = {
    ...item,
    prefixes: [...item.prefixes],
    suffixes: [...item.suffixes],
    runes: [...item.runes],
    spentOrbs: { ...item.spentOrbs, [orbId]: (item.spentOrbs[orbId] ?? 0) + 1 },
  };
  const usedIds = new Set([...next.prefixes.map((p) => p.affixId), ...next.suffixes.map((s) => s.affixId)]);

  const addRandomAffix = (maxPerSide: number): CraftedItemState['prefixes'][number] | null => {
    const canP = next.prefixes.length < maxPerSide;
    const canS = next.suffixes.length < maxPerSide;
    if (!canP && !canS) return null;
    const kind: 'prefix' | 'suffix' = canP && canS ? (rng() < 0.5 ? 'prefix' : 'suffix') : canP ? 'prefix' : 'suffix';
    const rolled = pickWeightedAffix(base.slot, kind, usedIds, rng);
    if (!rolled) return null;
    usedIds.add(rolled.affixId);
    if (kind === 'prefix') next.prefixes.push(rolled);
    else next.suffixes.push(rolled);
    return rolled;
  };

  if (orbId === 'transmutation') {
    if (item.rarity !== 'normal') {
      return { next: item, message: 'Orb of Transmutation działa tylko na przedmiocie Normal.', ok: false };
    }
    next.rarity = 'magic';
    const rolled = addRandomAffix(1);
    return { next, message: rolled ? `Ulepszono do Magic: ${rolled.label}` : 'Ulepszono do Magic.', ok: true };
  }

  if (orbId === 'augmentation') {
    if (item.rarity !== 'magic' || next.prefixes.length + next.suffixes.length >= 2) {
      return { next: item, message: 'Orb of Augmentation wymaga przedmiotu Magic z 1 afiksem.', ok: false };
    }
    const rolled = addRandomAffix(1);
    return { next, message: rolled ? `Dodano afiks: ${rolled.label}` : 'Brak wolnych afiksów.', ok: Boolean(rolled) };
  }

  if (orbId === 'regal') {
    if (item.rarity !== 'magic') {
      return { next: item, message: 'Regal Orb działa tylko na przedmiocie Magic.', ok: false };
    }
    next.rarity = 'rare';
    const rolled = addRandomAffix(3);
    return { next, message: rolled ? `Ulepszono do Rare! +${rolled.label}` : 'Ulepszono do Rare.', ok: true };
  }

  if (orbId === 'alchemy') {
    if (item.rarity !== 'normal') {
      return { next: item, message: 'Orb of Alchemy wymaga czystego przedmiotu Normal.', ok: false };
    }
    next.rarity = 'rare';
    let count = 0;
    for (let i = 0; i < 4; i++) {
      if (addRandomAffix(3)) count++;
    }
    return { next, message: `Ulepszono do Rare (${count} losowe afiksy).`, ok: true };
  }

  if (orbId === 'exalted') {
    if (item.rarity !== 'rare' || next.prefixes.length + next.suffixes.length >= 6) {
      return { next: item, message: 'Exalted Orb wymaga przedmiotu Rare z wolnym miejscem (<6 afiksów).', ok: false };
    }
    const rolled = addRandomAffix(3);
    return { next, message: rolled ? `Dodano Exaltem: ${rolled.label}` : 'Brak dostępnych afiksów.', ok: Boolean(rolled) };
  }

  if (orbId === 'chaos') {
    if (item.rarity !== 'rare' || next.prefixes.length + next.suffixes.length === 0) {
      return { next: item, message: 'Chaos Orb wymaga przedmiotu Rare z co najmniej 1 afiksem.', ok: false };
    }
    const total = next.prefixes.length + next.suffixes.length;
    const remIdx = Math.floor(rng() * total);
    let removedLabel = '';
    if (remIdx < next.prefixes.length) {
      removedLabel = next.prefixes.splice(remIdx, 1)[0].name;
    } else {
      removedLabel = next.suffixes.splice(remIdx - next.prefixes.length, 1)[0].name;
    }
    const rolled = addRandomAffix(3);
    return {
      next,
      message: `Chaos: usunięto ${removedLabel}, dodano ${rolled?.label ?? 'brak'}.`,
      ok: true,
    };
  }

  if (orbId === 'artificer') {
    if (base.maxSockets === 0 || next.sockets >= base.maxSockets) {
      return { next: item, message: `Osiągnięto maksimum gniazd (${base.maxSockets}) dla tej bazy.`, ok: false };
    }
    next.sockets += 1;
    return { next, message: `Dodano gniazdo na runę (${next.sockets}/${base.maxSockets}).`, ok: true };
  }

  if (orbId === 'vaal') {
    next.corrupted = true;
    const roll = rng();
    if (roll < 0.35 && base.maxSockets > next.sockets) {
      next.sockets += 1;
      return { next, message: 'Vaal Orb: Korupcja! Dodano dodatkowe gniazdo na runę.', ok: true };
    }
    if (roll < 0.7 && next.rarity === 'rare') {
      const bonus = addRandomAffix(3);
      return {
        next,
        message: bonus ? `Vaal Orb: Korupcja! Zyskano ${bonus.label}.` : 'Vaal Orb: Przedmiot zachował statystyki (Corrupted).',
        ok: true,
      };
    }
    return { next, message: 'Vaal Orb: Przedmiot został skorumpowany bez zmiany afiksów.', ok: true };
  }

  return { next: item, message: 'Nieznany orb.', ok: false };
}

export function computeCraftScore(item: CraftedItemState): number {
  const affixScore = [...item.prefixes, ...item.suffixes].reduce((s, a) => s + a.power, 0);
  const socketBonus = item.sockets * 6 + item.runes.length * 8;
  return Math.min(100, Math.round((affixScore + socketBonus) * 0.75));
}
