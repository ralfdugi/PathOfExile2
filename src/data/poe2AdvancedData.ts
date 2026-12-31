import type { BuildRoute } from '../lib/poe2Math';

export interface RouteMetrics {
  id: BuildRoute;
  clearSpeed: number; // 1..10
  bossDps: number;
  survivability: number;
  budget: number; // 10 = very league-start friendly
  ease: number;
  bestFor: string;
  keySynergy: string;
}

export const ROUTE_METRICS: RouteMetrics[] = [
  {
    id: 'lightning',
    clearSpeed: 9,
    bossDps: 8,
    survivability: 8,
    budget: 10,
    ease: 9,
    bestFor: 'Start ligi, szybka kampania, mapy Breach i Delirium',
    keySynergy: 'Orb of Storms + Spark / Ember Fusillade + Flame Wall',
  },
  {
    id: 'cold',
    clearSpeed: 7,
    bossDps: 9,
    survivability: 9,
    budget: 6,
    ease: 7,
    bestFor: 'Bezpieczne zamrażanie bossów, wysoki endgame z Comet',
    keySynergy: 'Frost Bomb + Cast on Elemental Ailment + Comet',
  },
  {
    id: 'fire',
    clearSpeed: 7,
    bossDps: 9,
    survivability: 7,
    budget: 7,
    ease: 6,
    bestFor: 'Wysoki burst w ciasnych arenach i zabijanie rzadkich mobów',
    keySynergy: 'Flame Wall + Ember Fusillade + Firestorm',
  },
];

export interface QuickTipItem {
  id: string;
  category: string;
  text: string;
  targetSection: string;
}

export const QUICK_TIPS: QuickTipItem[] = [
  {
    id: 'tip-staff',
    category: 'Ekwipunek',
    text: 'Niebieski (Magic) Staff z +2/+3 do poziomu zaklęć często daje więcej DPS niż przeciętny Rare bez poziomów. Sprawdzaj kupca po każdym awansie.',
    targetSection: 'skills',
  },
  {
    id: 'tip-set2',
    category: 'Bossy',
    text: 'Ustaw Chiming Staff w Weapon Set II pod Sigil of Power, Frost Bomb i Elemental Weakness — oszczędzasz sloty na głównym kosturze.',
    targetSection: 'leveling',
  },
  {
    id: 'tip-ci',
    category: 'Defensywa',
    text: 'Nie bierz Chaos Inoculation przed osiągnięciem ≥ 3200 Energy Shield oraz 75% odporności na Fire, Cold i Lightning.',
    targetSection: 'tree',
  },
  {
    id: 'tip-boots',
    category: 'Tempo',
    text: 'Movement Speed na Boots to priorytet nr 1 podczas kampanii — przyspiesza unikanie ataków bossów i zbieranie Infusion Remnants.',
    targetSection: 'skills',
  },
  {
    id: 'tip-orb',
    category: 'Synergia',
    text: 'Pierwszy Lesser Jeweller’s Orb przeznacz na Orb of Storms, aby szybciej nakładać łańcuchy błyskawic i generować Lightning Infusions.',
    targetSection: 'skills',
  },
  {
    id: 'tip-frost',
    category: 'Rotacja',
    text: 'Zawsze zaczynaj okno burstu od Frost Bomb (Exposure) i Elemental Weakness — łączny spadek odporności mnoży obrażenia każdej serii Spark.',
    targetSection: 'leveling',
  },
];

export interface RotationStepSim {
  id: string;
  name: string;
  plName: string;
  role: string;
  multPct: number; // multiplicative DPS contribution when active in combo
  color: string;
  icon: 'sigil-of-power' | 'orb-of-storms' | 'frost-bomb' | 'elemental-weakness' | 'flame-wall' | 'ember-fusillade';
}

export const ROTATION_SIM_STEPS: RotationStepSim[] = [
  { id: 'sigil', name: 'Sigil of Power', plName: 'Pieczęć mocy', role: '+Spell Dmg w kręgu (Set II)', multPct: 24, color: '#e8d474', icon: 'sigil-of-power' },
  { id: 'orb', name: 'Orb of Storms', plName: 'Kula burzy', role: 'Trigger łańcuchów i Infuzji', multPct: 30, color: '#6ec4f2', icon: 'orb-of-storms' },
  { id: 'frost', name: 'Frost Bomb', plName: 'Lodowa bomba', role: 'Exposure (-20% do -50% Res)', multPct: 25, color: '#7ad4ea', icon: 'frost-bomb' },
  { id: 'ew', name: 'Elemental Weakness', plName: 'Klątwa żywiołów', role: 'Klątwa obniżająca odporności', multPct: 28, color: '#c78ef5', icon: 'elemental-weakness' },
  { id: 'wall', name: 'Flame Wall', plName: 'Ściana ognia', role: 'Płonący bonus dla pocisków', multPct: 22, color: '#ee8450', icon: 'flame-wall' },
  { id: 'main', name: 'Ember Fusillade', plName: 'Salwa żarów', role: 'Główna seria (lub Spark)', multPct: 40, color: '#ffad66', icon: 'ember-fusillade' },
];

export interface BossEncounterTip {
  boss: string;
  stage: string;
  damageType: string;
  resFocus: string;
  tip: string;
}

export const BOSS_ENCOUNTERS: BossEncounterTip[] = [
  {
    boss: 'The Rust King',
    stage: 'Akt 1',
    damageType: 'Physical / Projektile',
    resFocus: 'Life + uniki (roll)',
    tip: 'Stawiaj Flame Wall między sobą a bossem i nie przerywaj ruchu przy szarżach. Utrzymuj Spark w ciągłym odbijaniu.',
  },
  {
    boss: 'Count Geonor',
    stage: 'Koniec Aktu 1',
    damageType: 'Cold / Physical',
    resFocus: 'Cold Res ≥ 35–45%',
    tip: 'Zrób miejsce na Frost Bomb przed fazą mgły; zachowaj ładunki flaszek i unikaj ukośnych zamachów.',
  },
  {
    boss: 'Jamanra, the Abomination',
    stage: 'Koniec Aktu 2',
    damageType: 'Lightning / Physical',
    resFocus: 'Lightning Res ≥ 50%',
    tip: 'W fazie burzy piaskowej trzymaj się w strefie ochronnej i rzucaj Orb of Storms + Ember Fusillade z krótkich okien.',
  },
  {
    boss: 'Doryani, Royal Thaumaturge',
    stage: 'Koniec Aktu 3',
    damageType: 'Fire / Lightning',
    resFocus: 'Fire & Lightning Res ≥ 60%',
    tip: 'Użyj Weapon Set II (Sigil of Power + Elemental Weakness), unikaj promieni obrotowych i atakuj tuż po ich zakończeniu.',
  },
  {
    boss: 'Endgame Map Bosses',
    stage: 'Atlas T1–T15',
    damageType: 'Mieszane + Chaos',
    resFocus: '75% All Elemental + wysoka ES',
    tip: 'Przejście na Spark z Branching Bolts czyści areny szybciej; na bossów nadal zaczynaj od Frost Bomb i Elemental Weakness.',
  },
];

export interface SpiritBuffOption {
  id: string;
  name: string;
  plName: string;
  cost: number;
  role: string;
  recommended: boolean;
  defaultOn: boolean;
}

export const SPIRIT_BUFFS: SpiritBuffOption[] = [
  { id: 'mana-remnants', name: 'Mana Remnants', plName: 'Pozostałości many', cost: 30, role: 'Stała regeneracja many z pokonanych wrogów', recommended: true, defaultOn: true },
  { id: 'arctic-armour', name: 'Arctic Armour', plName: 'Arktyczny pancerz', cost: 30, role: 'Redukcja obrażeń fizycznych i ogniowych', recommended: true, defaultOn: true },
  { id: 'siphon-elements', name: 'Siphon Elements', plName: 'Syfon żywiołów', cost: 30, role: 'Więcej Infusion Remnants z dolegliwości', recommended: true, defaultOn: false },
  { id: 'coea', name: 'Cast on Elemental Ailment', plName: 'Rzucanie przy dolegliwości', cost: 60, role: 'Automatyczne wyzwalanie Comet w endgame', recommended: false, defaultOn: false },
  { id: 'clarity', name: 'Clarity (Support)', plName: 'Jasność umysłu', cost: 10, role: 'Dodatkowa regeneracja many jako wsparcie', recommended: true, defaultOn: true },
];

export interface ChaseUniqueItem {
  name: string;
  plName: string;
  slot: string;
  stage: string;
  effect: string;
  whyGood: string;
  poe2dbUrl: string;
}

export const CHASE_UNIQUES: ChaseUniqueItem[] = [
  {
    name: 'Call of the Brotherhood',
    plName: 'Zew Braterstwa',
    slot: 'Ring',
    stage: 'Endgame / CoEA',
    effect: 'Konwertuje część obrażeń Lightning na Cold.',
    whyGood: 'Pozwala zaklęciom błyskawic zamrażać wrogów i zasilać Cast on Elemental Ailment + Comet.',
    poe2dbUrl: 'https://poe2db.tw/us/Call_of_the_Brotherhood',
  },
  {
    name: 'Everlasting Gaze',
    plName: 'Wieczne Spojrzenie',
    slot: 'Amulet',
    stage: 'Endgame / CI',
    effect: 'Przekłada dużą część maksymalnej Many na Energy Shield + regeneracja many.',
    whyGood: 'Ogromny skok przeżywalności przed i po przejściu na Chaos Inoculation.',
    poe2dbUrl: 'https://poe2db.tw/us/Everlasting_Gaze',
  },
  {
    name: 'Dream Fragments',
    plName: 'Fragmenty Snów',
    slot: 'Ring',
    stage: 'Endgame',
    effect: 'Odporność na Freeze/Chill oraz ogromny bonus do maksymalnej Many i jej regeneracji.',
    whyGood: 'Rozwiązuje problemy z maną i kontrolą tłumu na wysokich mapach Atlasu.',
    poe2dbUrl: 'https://poe2db.tw/us/Dream_Fragments',
  },
  {
    name: 'Atziri’s Disdain',
    plName: 'Pogarda Atziri',
    slot: 'Helmet',
    stage: 'Mid / Endgame',
    effect: 'Dodaje część maksymalnego Life jako Energy Shield i zwiększa Rarity.',
    whyGood: 'Tanie i bardzo mocne wzmocnienie puli ES przed skompletowaniem drogiej tiary Rare.',
    poe2dbUrl: 'https://poe2db.tw/us/Atziris_Disdain',
  },
  {
    name: 'Seed of Cataclysm',
    plName: 'Nasiono Kataklizmu',
    slot: 'Ring',
    stage: 'Endgame / Crit',
    effect: 'Potężny bonus do szansy i obrażeń krytycznych zaklęć oraz Cast Speed.',
    whyGood: 'Skaluje burst bossowy Spark i Comet w późnym endgame.',
    poe2dbUrl: 'https://poe2db.tw/us/Seed_of_Cataclysm',
  },
  {
    name: 'Astramentis',
    plName: 'Astramentis',
    slot: 'Amulet',
    stage: 'Chase / Flex',
    effect: 'Ogromny płaski bonus do wszystkich atrybutów (STR / DEX / INT).',
    whyGood: 'Ułatwia spełnienie wymagań klejnotów i podbija bazową manę oraz ES.',
    poe2dbUrl: 'https://poe2db.tw/us/Astramentis',
  },
];

export interface ItemEvalSlot {
  id: string;
  label: string;
  affixes: Array<{ id: string; label: string; weight: number }>;
}

export const ITEM_EVAL_SLOTS: ItemEvalSlot[] = [
  {
    id: 'staff',
    label: 'Staff (Kostur)',
    affixes: [
      { id: 'all-lvl', label: '+Level of all Spell Skills', weight: 32 },
      { id: 'elem-lvl', label: '+Lightning / Fire Spell Levels', weight: 22 },
      { id: 'spell-dmg', label: '% Increased Spell Damage', weight: 16 },
      { id: 'cast-speed', label: '% Increased Cast Speed', weight: 14 },
      { id: 'extra-elem', label: 'Gain % as Extra Elemental Damage', weight: 10 },
      { id: 'mana-regen', label: 'Mana / Mana Regeneration', weight: 6 },
    ],
  },
  {
    id: 'body',
    label: 'Body Armour / Robe',
    affixes: [
      { id: 'high-es', label: 'Wysoka baza Energy Shield (flat + %)', weight: 32 },
      { id: 'spirit', label: '+Spirit (min. 30–50)', weight: 28 },
      { id: 'res-dual', label: '2+ odporności żywiołów (25%+)', weight: 20 },
      { id: 'life', label: '+Maximum Life (przed CI)', weight: 12 },
      { id: 'int', label: '+Intelligence', weight: 8 },
    ],
  },
  {
    id: 'boots',
    label: 'Boots (Buty)',
    affixes: [
      { id: 'ms', label: '+20–35% Movement Speed', weight: 38 },
      { id: 'es', label: 'Energy Shield (flat lub %)', weight: 24 },
      { id: 'res', label: 'Odporności żywiołów (20%+)', weight: 22 },
      { id: 'life', label: '+Maximum Life (przed CI)', weight: 10 },
      { id: 'mana', label: '+Maximum Mana / Attributes', weight: 6 },
    ],
  },
  {
    id: 'amulet',
    label: 'Amulet',
    affixes: [
      { id: 'all-lvl', label: '+Level of all Spell Skills', weight: 30 },
      { id: 'spirit', label: '+Spirit', weight: 24 },
      { id: 'cast-speed', label: '% Increased Cast Speed', weight: 16 },
      { id: 'es-pct', label: '% Increased Energy Shield / flat ES', weight: 14 },
      { id: 'mana-regen', label: 'Mana Regeneration Rate', weight: 10 },
      { id: 'res', label: 'Odporności / All Attributes', weight: 6 },
    ],
  },
];

export interface AscendancyStep {
  order: string;
  name: string;
  plName: string;
  effect: string;
  why: string;
  color: string;
}

export const STORMWEAVER_ASCENDANCY_STEPS: AscendancyStep[] = [
  {
    order: '1. Próba (2 pkt)',
    name: 'Constant Gale / Force of Will',
    plName: 'Stały Wicher / Siła Woli',
    effect: 'Arcane Surge zapewnia szybkie rzucanie zaklęć i stabilną regenerację many na wczesnym etapie kampanii.',
    why: 'Natychmiastowy komfort rotacji Spark i Ember Fusillade.',
    color: '#6ec4f2',
  },
  {
    order: '2. Próba (4 pkt)',
    name: 'Strike Twice',
    plName: 'Podwójne Uderzenie',
    effect: 'Pozwala nałożyć podwójny Shock na tym samym przeciwniku (znacznie wyższy mnożnik obrażeń).',
    why: 'Największy skok obrażeń na bossach Aktów 3–6.',
    color: '#e8d474',
  },
  {
    order: '3. Próba (6 pkt)',
    name: 'Shaper of Storms',
    plName: 'Kształtowniczka Burz',
    effect: 'Wszystkie trafienia mogą nakładać Shock — idealne pod hybrydy z lodem i ogniem.',
    why: 'Gwarantuje stabilne utrzymanie debuffów na trudnych bossach.',
    color: '#c78ef5',
  },
  {
    order: '4. Próba (8 pkt)',
    name: 'Tempest Caller',
    plName: 'Przyzywaczka Nawałnicy',
    effect: 'Trafienia krytyczne wywołują niszczycielskie burze żywiołów wspierające czyszczenie map.',
    why: 'Silne zamknięcie drzewka Ascendancy w endgame Atlasu.',
    color: '#ee8450',
  },
];

export interface AtlasStrategyItem {
  name: string;
  focus: string;
  fit: string;
  tip: string;
  color: string;
}

export const ATLAS_STRATEGIES: AtlasStrategyItem[] = [
  { name: 'Breach & Delirium', focus: 'Gęstość mobów / XP', fit: 'Bardzo wysoka', tip: 'Spark odbijający się od ścian czyści całe kręgi w sekundy. Zachowuj stabilną regenerację many.', color: '#c78ef5' },
  { name: 'Ritual', focus: 'Waluta i biżuteria', fit: 'Wysoka', tip: 'Stawiaj Orb of Storms i Flame Wall przed aktywacją ołtarza — ciasna arena podwaja trafienia Spark.', color: '#e8d474' },
  { name: 'Expedition', focus: 'Craft i waluta', fit: 'Średnia / Wysoka', tip: 'Unikaj remnantów z odpornością na Twój główny żywioł (Lightning/Cold Immune).', color: '#6ec4f2' },
  { name: 'Pinnacle Bosses', focus: 'Unikaty endgame', fit: 'Wysoka (po CI)', tip: 'Przejdź na setup z Call of the Brotherhood i Elemental Weakness w Weapon Set II.', color: '#ee8450' },
];

export interface GlossaryItem {
  term: string;
  plTitle: string;
  desc: string;
}

export const POE2_GLOSSARY: GlossaryItem[] = [
  { term: 'Exposure vs Penetration', plTitle: 'Osłabienie a penetracja odporności', desc: 'Exposure (np. z Frost Bomb) obniża całkowitą odporność celu jeszcze przed trafieniem — mogą z niego korzystać wszystkie żywioły. Penetration działa wyłącznie dla konkretnego uderzenia i sumuje się świetnie z klątwą Elemental Weakness.' },
  { term: 'Infusion Remnants', plTitle: 'Pozostałości infuzji żywiołów', desc: 'Orby i bomby Stormweaver generują na ziemi nasycenia (Lightning / Cold / Fire). Podniesienie ich wzmacnia kolejne zaklęcie — np. Ember Fusillade z Lightning Infusion zyskuje łańcuchy błyskawic.' },
  { term: 'Weapon Set II Swap', plTitle: 'Automatyczna zmiana zestawu broni', desc: 'W Path of Exile 2 możesz przypisać konkretne umiejętności (np. Sigil of Power, Elemental Weakness) do drugiego kosturu (Chiming Staff). Gra sama przełączy broń podczas rzucania klątwy i wróci do głównego kosturu.' },
  { term: 'Chaos Inoculation (CI)', plTitle: 'Odporność na chaos kosztem życia', desc: 'Keystone ustawiający maksymalne Life na 1, dając całkowitą odporność na obrażenia Chaos. Bez bezpiecznej puli ≥ 3200 Energy Shield i 75% odporności na żywioły nie wolno go brać.' },
  { term: 'Spirit Budget', plTitle: 'Budżet ducha na stałe umiejętności', desc: 'Zasób Spirit odblokowuje stałe aury i buffy (np. Mana Remnants, Arctic Armour, Cast on Elemental Ailment). Zwiększysz go z nagród questowych oraz na Body Armour i Amulecie.' },
  { term: 'Uncut & Jeweller’s Orbs', plTitle: 'Nieszlifowane klejnoty i dodatkowe gniazda', desc: 'Uncut Skill/Support Gems zamieniasz w wybraną umiejętność na odpowiednim poziomie. Lesser Jeweller’s Orb dodaje 3. gniazdo wsparcia — najlepiej wydać go w pierwszej kolejności na Orb of Storms lub główny skill.' },
];
