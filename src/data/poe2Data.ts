import type { BuildRoute } from '../lib/poe2Math.ts';

export const ASSET_IMAGES = {
  hero: '/src/assets/images/hero_stormweaver_sanctuary_1798349657269.jpg',
  lightning: '/src/assets/images/build_lightning_spark_1798349656897.jpg',
  cold: '/src/assets/images/build_cold_comet_1798349657833.jpg',
  fire: '/src/assets/images/build_fire_firestorm_1798349657183.jpg',
  staff: '/src/assets/images/gear_arcane_staff_1798349658063.jpg',
  orbs: '/src/assets/images/crafting_orbs_runes_1798352331283.jpg',
  armor: '/src/assets/images/sorceress_armor_relics_1798352331052.jpg',
  frostSigil: '/src/assets/images/frost_sigil_arcane_1798352331125.jpg',
  cathedral: '/src/assets/images/poe2_sorceress_cathedral_1798353073604.jpg',
  astrolabe: '/src/assets/images/poe2_astrolabe_tree_bg_1798353075925.jpg',
  gemsAltar: '/src/assets/images/poe2_skill_gems_altar_1798353074137.jpg',
  metaHero: '/src/assets/images/metahub_hero_stormweaver_1798354406197.jpg',
  sceneLightning: '/src/assets/images/skill_scene_lightning_1798354406048.jpg',
  sceneCold: '/src/assets/images/skill_scene_cold_1798354405885.jpg',
  sceneFire: '/src/assets/images/skill_scene_fire_1798354407216.jpg',
  arenaFloor: '/src/assets/images/arena_floor_sanctum_1798354407794.jpg',
} as const;

export interface BuildRouteInfo {
  id: BuildRoute;
  title: string;
  subtitle: string;
  tier: 'S' | 'A' | 'B';
  tierLabel: string;
  summary: string;
  progression: string;
  advice: string;
  verified: boolean;
  image: string;
  accentColor: string;
}

export const BUILD_ROUTES: BuildRouteInfo[] = [
  {
    id: 'lightning',
    title: 'Błyskawice / Stormweaver',
    subtitle: 'Polecana ścieżka startowa',
    tier: 'S',
    tierLabel: 'S · Rekomendowany',
    summary: 'Spark na starcie, Ember Fusillade + Orb of Storms w kampanii, powrót do Spark i opcjonalna Comet w endgame.',
    progression: 'Spark → Ember Fusillade + Orb of Storms → Spark → Cast on Elemental Ailment + Comet',
    advice: 'Najpełniej udokumentowana trasa poziomowa i drzewko pasywne. Nie wymaga unikatów do ukończenia kampanii.',
    verified: true,
    image: ASSET_IMAGES.lightning,
    accentColor: '#e8d474',
  },
  {
    id: 'cold',
    title: 'Lód / Comet',
    subtitle: 'Kontrola i zamrażanie',
    tier: 'A',
    tierLabel: 'A · Wariant kontroli',
    summary: 'Frost Bomb, Cold Infusions, kontrola tłumu przez freeze i późniejsza Comet w setupie hybrydowym.',
    progression: 'Spark/Frost Bomb → Cold Infusions → Hybrydowy Stormweaver → Comet',
    advice: 'Wspólna baza z drzewkiem Stormweaver. Traktuj pasywy jako wariant hybrydowy przed zdobyciem sprzętu endgame.',
    verified: false,
    image: ASSET_IMAGES.cold,
    accentColor: '#7ad4ea',
  },
  {
    id: 'fire',
    title: 'Ogień / Firestorm',
    subtitle: 'Eksplozje i podpalenie',
    tier: 'B',
    tierLabel: 'B · Eksperymentalny',
    summary: 'Flame Wall, Ember Fusillade i Firestorm. Wysoki burst na bossach przy odpowiednim doborze kosturu.',
    progression: 'Flame Wall + Spark → Ember Fusillade → Firestorm (Akty 5–6)',
    advice: 'Wymaga osobnego dostrojenia końcowego drzewka. Nie kopiuj bezkrytycznie węzłów czystego Spark.',
    verified: false,
    image: ASSET_IMAGES.fire,
    accentColor: '#ee8450',
  },
];

export interface CompendiumSkill {
  id: string;
  name: string;
  plName: string;
  element: BuildRoute;
  role: string;
  description: string;
  supportsEarly: string;
  supportsLate: string;
  gearAndPassives: string;
  poe2dbUrl: string;
  image: string;
}

export const COMPENDIUM_SKILLS: CompendiumSkill[] = [
  {
    id: 'spark',
    name: 'Spark',
    plName: 'Iskra',
    element: 'lightning',
    role: 'Główny atak pociskami',
    description: 'Startuje jako podstawowe zaklęcie w Akcie 1 i wraca jako główny skill endgame po zdobyciu Branching Bolts i dobrego kosturu.',
    supportsEarly: 'Projectile Acceleration, Efficiency I, Arcane Surge',
    supportsLate: 'Considered Casting, Living Lightning I, Elemental Penetration, Pierce / Lightning Mastery',
    gearAndPassives: 'Kostur: +poziomy zaklęć, Spell Damage, Lightning Damage, Cast Speed. Pasywy: Raw Power, Practiced Signs, Stormcharged, Branching Bolts.',
    poe2dbUrl: 'https://poe2db.tw/us/Spark',
    image: ASSET_IMAGES.sceneLightning,
  },
  {
    id: 'orb-of-storms',
    name: 'Orb of Storms',
    plName: 'Kula burzy',
    element: 'lightning',
    role: 'Synergia & Infuzje',
    description: 'Kluczowa strefa: wyzwala łańcuchy błyskawic przy rzucaniu innych zaklęć w zasięgu i generuje Lightning Infusions.',
    supportsEarly: 'Unleash, Overabundance I',
    supportsLate: 'Considered Casting, Overabundance II, Efficiency II',
    gearAndPassives: 'Kostur z Spell Damage i +poziomami. Pasywy: Secrets of the Orb (+1 limit Orb Skills), Empowering Infusions.',
    poe2dbUrl: 'https://poe2db.tw/us/Orb_of_Storms',
    image: ASSET_IMAGES.sceneLightning,
  },
  {
    id: 'ember-fusillade',
    name: 'Ember Fusillade',
    plName: 'Salwa żarów',
    element: 'fire',
    role: 'Główny DPS kampanii (od poz. 14)',
    description: 'Odblokowuje się od Uncut Skill Gem tier 5 (poz. 14). Zużywa Lightning Infusion, aby żary tworzyły łańcuchy błyskawic.',
    supportsEarly: 'Compressed Duration I, Swift Affliction I',
    supportsLate: 'Compressed Duration II, Swift Affliction II, Rapid Casting I',
    gearAndPassives: 'Kostur: +all Spell Skills, Cast Speed, Spell/Elemental Damage, extra elemental damage. Pasywy: Raw Power, Potent Incantation, Empowering Infusions.',
    poe2dbUrl: 'https://poe2db.tw/us/Ember_Fusillade',
    image: ASSET_IMAGES.sceneFire,
  },
  {
    id: 'frost-bomb',
    name: 'Frost Bomb',
    plName: 'Lodowa bomba',
    element: 'cold',
    role: 'Exposure & Cold Infusion',
    description: 'Narzędzie na bossów: obniża odporności żywiołów (Exposure) i daje Cold Infusion. Utrzymuj aktualny poziom klejnotu.',
    supportsEarly: 'Rapid Casting I',
    supportsLate: 'Potent Exposure, Spell Cascade',
    gearAndPassives: 'Broń z +poziomami Spell Skills, biżuteria z maną/odpornościami. Pasywy: Overexposure, Master of Hexes.',
    poe2dbUrl: 'https://poe2db.tw/us/Frost_Bomb',
    image: ASSET_IMAGES.sceneCold,
  },
  {
    id: 'flame-wall',
    name: 'Flame Wall',
    plName: 'Ściana ognia',
    element: 'fire',
    role: 'Wzmocnienie pocisków',
    description: 'Stawiaj ścianę na torze pocisków. Każda Spark lub Ember Fusillade przechodząca przez ścianę zyskuje dodatkowe obrażenia ognia.',
    supportsEarly: 'Prolonged Duration I, Rapid Casting I',
    supportsLate: 'Prolonged Duration II, Rapid Casting II',
    gearAndPassives: 'Ogólne obrażenia zaklęć i żywiołów. Nie inwestuj w ignite bez dedykowanego źródła podpalenia.',
    poe2dbUrl: 'https://poe2db.tw/us/Flame_Wall',
    image: ASSET_IMAGES.sceneFire,
  },
  {
    id: 'firestorm',
    name: 'Firestorm',
    plName: 'Burza ognia',
    element: 'fire',
    role: 'Dodatkowy burst na bossa',
    description: 'Dostępny w Aktach 5–6. Rzuć bezpośrednio na bossa i kontynuuj rotację Ember Fusillade lub Spark.',
    supportsEarly: 'Rising Tempest, Controlled Destruction',
    supportsLate: 'Considered Casting, Deliberation',
    gearAndPassives: 'Spell/Fire/Elemental Damage, Cast Speed oraz penetracja odporności.',
    poe2dbUrl: 'https://poe2db.tw/us/Firestorm',
    image: ASSET_IMAGES.sceneFire,
  },
  {
    id: 'comet',
    name: 'Comet',
    plName: 'Kometa',
    element: 'cold',
    role: 'Endgame Burst (CoEA)',
    description: 'Potężne zaklęcie zimna do późnego endgame, wyzwalane przez Cast on Elemental Ailment. Nie jest umiejętnością startową.',
    supportsEarly: 'Wariant końcowy — nie używaj w Akcie 1–4',
    supportsLate: 'Controlled Destruction, Efficiency II, Elemental Focus, Boundless Energy II',
    gearAndPassives: 'Wysoka ES, +Spell Levels, Cold/Elemental Damage. Call of the Brotherhood i Shaper of Storms dla konfiguracji CoEA.',
    poe2dbUrl: 'https://poe2db.tw/us/Comet',
    image: ASSET_IMAGES.sceneCold,
  },
  {
    id: 'mana-tempest',
    name: 'Mana Tempest',
    plName: 'Burza many',
    element: 'lightning',
    role: 'Opcjonalny burst buff',
    description: 'Zwiększa obrażenia zaklęć kosztem ogromnego drenażu many. Wejdź w krąg na serię strzałów i szybko wyjdź.',
    supportsEarly: 'Efficiency II',
    supportsLate: 'Efficiency II, Mobility',
    gearAndPassives: 'Regeneracja many, Open Mind, cost efficiency.',
    poe2dbUrl: 'https://poe2db.tw/us/Mana_Tempest',
    image: ASSET_IMAGES.sceneLightning,
  },
  {
    id: 'elemental-weakness',
    name: 'Elemental Weakness',
    plName: 'Klątwa żywiołów',
    element: 'cold',
    role: 'Debuff na bossy',
    description: 'Obniża odporności żywiołów silnych przeciwników i bossów. Kluczowy mnożnik obrażeń w trudnych starciach.',
    supportsEarly: 'Focused Curse',
    supportsLate: 'Focused Curse, Expanse',
    gearAndPassives: 'Weapon Set II z premią do curse magnitude i Exposure effect. Pasywy: Overexposure, Master of Hexes.',
    poe2dbUrl: 'https://poe2db.tw/us/Elemental_Weakness',
    image: ASSET_IMAGES.frostSigil,
  },
  {
    id: 'mana-remnants',
    name: 'Mana Remnants',
    plName: 'Pozostałości many',
    element: 'lightning',
    role: 'Persistent Skill (Spirit)',
    description: 'Umiejętność za Spirit wspomagająca utrzymanie many w długich walkach. Wymaga wolnego budżetu Spirit.',
    supportsEarly: 'Harmonic Remnants I',
    supportsLate: 'Harmonic Remnants II, Remnant Potency',
    gearAndPassives: 'Spirit na napierśniku/amulecie oraz regeneracja many. Nie rezerwuj ponad dostępny limit Spirit.',
    poe2dbUrl: 'https://poe2db.tw/us/Mana_Remnants',
    image: ASSET_IMAGES.sceneLightning,
  },
];

export interface PassiveNodeItem {
  id: string;
  name: string;
  stage: string;
  points: number;
  effect: string;
  statBoost: string;
  x: number;
  y: number;
  element: BuildRoute | 'utility';
  prereq?: string;
}

export const PASSIVE_TREE_NODES: PassiveNodeItem[] = [
  { id: 'raw-power', name: 'Raw Power', stage: 'Akt 1', points: 4, effect: 'Obrażenia zaklęć + Inteligencja', statBoost: '+20% Spell Damage, +10 INT', x: 10, y: 50, element: 'utility' },
  { id: 'practiced-signs', name: 'Practiced Signs', stage: 'Akt 1', points: 7, effect: 'Szybkość rzucania zaklęć', statBoost: '+12% Cast Speed', x: 22, y: 34, element: 'utility', prereq: 'raw-power' },
  { id: 'elemental-force', name: 'Elemental Force', stage: 'Akt 1', points: 11, effect: 'Obrażenia żywiołów + odporności', statBoost: '+18% Elemental Damage, +8% All Res', x: 22, y: 66, element: 'utility', prereq: 'raw-power' },
  { id: 'potent-incantation', name: 'Potent Incantation', stage: 'Akt 1', points: 15, effect: 'Silny skok Spell Damage (wyższy koszt many)', statBoost: '+30% Spell Damage', x: 35, y: 50, element: 'utility', prereq: 'practiced-signs' },
  { id: 'open-mind', name: 'Open Mind', stage: 'Akt 2', points: 21, effect: 'Regeneracja many do utrzymania rotacji', statBoost: '+25% Mana Regen', x: 47, y: 28, element: 'utility', prereq: 'potent-incantation' },
  { id: 'secrets-orb', name: 'Secrets of the Orb', stage: 'Akt 2', points: 26, effect: '+1 limit umiejętności typu Orb', statBoost: '+1 Orb Limit, +20% Orb Duration', x: 47, y: 50, element: 'lightning', prereq: 'potent-incantation' },
  { id: 'empowering-infusions', name: 'Empowering Infusions', stage: 'Akt 2', points: 30, effect: 'Premia do Spell Damage po zużyciu Infuzji', statBoost: '+35% Spell Damage (on Infusion)', x: 47, y: 72, element: 'fire', prereq: 'elemental-force' },
  { id: 'stormcharged', name: 'Stormcharged', stage: 'Akty 3–4', points: 44, effect: 'Penetracja odporności żywiołów przeciwnika', statBoost: '+18% Elem Penetration, +25% Crit', x: 61, y: 34, element: 'lightning', prereq: 'secrets-orb' },
  { id: 'stormbreaker', name: 'Stormbreaker', stage: 'Akty 3–4', points: 53, effect: 'Więcej obrażeń za różne dolegliwości żywiołów', statBoost: '+24% More Damage (3 ailments)', x: 61, y: 66, element: 'lightning', prereq: 'empowering-infusions' },
  { id: 'elemental-equilibrium', name: 'Elemental Equilibrium', stage: 'Akty 5–6', points: 62, effect: 'Zmienia rodzaj generowanych Infusion Remnants', statBoost: 'Rotacja Infuzji Cold/Fire/Lightning', x: 74, y: 50, element: 'utility', prereq: 'stormcharged' },
  { id: 'branching-bolts', name: 'Branching Bolts', stage: 'Spark (73 pkt)', points: 73, effect: 'Dodatkowe łańcuchy dla Lightning Skills', statBoost: '+2 Chain / Spark bounce boost', x: 86, y: 30, element: 'lightning', prereq: 'elemental-equilibrium' },
  { id: 'chaos-inoculation', name: 'Chaos Inoculation', stage: 'Comet (90 pkt)', points: 90, effect: 'Pełna odporność na Chaos, Life = 1 (tylko przy dużej ES!)', statBoost: 'Wymaga ES >= 3200 & capped Res', x: 86, y: 70, element: 'cold', prereq: 'elemental-equilibrium' },
];

export interface LevelingStage {
  minLvl: number;
  maxLvl: number;
  act: string;
  skills: string;
  supports: string;
  gear: string;
  task: string;
  tree: string;
}

export const LEVELING_STAGES: LevelingStage[] = [
  {
    minLvl: 5,
    maxLvl: 13,
    act: 'Akt 1 · Start',
    skills: 'Spark + Frost Bomb + Flame Wall',
    supports: 'Spark: Unleash / Controlled Destruction / Rapid Casting I; Frost Bomb: Rapid Casting I; Flame Wall: Prolonged Duration I + Rapid Casting I.',
    gear: 'Kostur: Spell Damage / +poziomy zaklęć. Buty: Movement Speed. Pancerz: życie, ES i odporności.',
    task: 'Zbieraj Uncut Gems. Sprawdzaj sprzedawcę po każdym powrocie do miasta. Utrzymuj Frost Bomb na aktualnym poziomie dla Exposure.',
    tree: 'Raw Power → Practiced Signs → Elemental Force → Potent Incantation → Stripped Defences (cel: ok. 15 pkt).',
  },
  {
    minLvl: 14,
    maxLvl: 29,
    act: 'Akt 2 · Przełom Tier 5',
    skills: 'Ember Fusillade + Orb of Storms; Spark do czyszczenia, Frost Bomb i Elemental Weakness na bossy.',
    supports: 'Ember Fusillade: Compressed Duration I + Swift Affliction I, potem Rapid Casting I. Orb: Overabundance I + Unleash + Considered Casting.',
    gear: 'Poz. ~15: Rare Druidic Staff, Wicker Tiara, Hexer’s Robe; buty z ruchem. Poz. ~30: Pyrophyte Staff, Chain Tiara, Keth Raiment.',
    task: 'Na poz. 14 odblokowuje się Tier 5 Uncut Skill Gem — weź Ember Fusillade i Orb of Storms. Pierwszy Lesser Jeweller’s Orb daj w Orb of Storms.',
    tree: 'Open Mind → Secrets of the Orb → Empowering Infusions → Overexposure (cel: ok. 30 pkt).',
  },
  {
    minLvl: 30,
    maxLvl: 40,
    act: 'Akty 3–4 · Weapon Set II',
    skills: 'Ember Fusillade + Orb of Storms + Sigil of Power (Set II); Arctic Armour gdy Spirit pozwala.',
    supports: 'Orb: Overabundance II + Unleash + Considered Casting. Wyższe tiery Flame Wall i Frost Bomb.',
    gear: 'Roaring Staff, Desert Circlet, Luxurious Robe; tani Chiming Staff w zestawie II dla Sigil of Power. Runy pod odporności.',
    task: 'Ustaw Weapon Set II: Chiming Staff + Sigil of Power + Frost Bomb + Elemental Weakness. W Venom Draught wybierz 25% Mana Regeneration Rate.',
    tree: 'Pure Energy → Anticipation → Sacrificial Blood → All Natural → Stormcharged → Breaking Point → Stormbreaker → Chronomancy → Roil (cel: ok. 53 pkt).',
  },
  {
    minLvl: 41,
    maxLvl: 60,
    act: 'Akty 5–6 · Infuzje i Firestorm',
    skills: 'Ember Fusillade + Orb of Storms + Firestorm + Siphon Elements.',
    supports: 'Firestorm: Rising Tempest + Controlled Destruction + Considered Casting + Deliberation. Orb: Overabundance II + Efficiency II.',
    gear: 'Ravenous Staff, Skycrown Tiara, Vile Robe; Chiming Staff w zestawie II. Utrzymuj odporności blisko 75%.',
    task: 'Siphon Elements generuje więcej Infusion Remnants z dolegliwości. Zbieraj Greater runy i sprawdź budżet Spirit.',
    tree: 'Dampening Shield → Elemental Equilibrium → Echoing Frost → Echoing Thunder → Alternating Current → Echoing Flames → Master of Hexes (cel: ok. 62 pkt).',
  },
  {
    minLvl: 61,
    maxLvl: 76,
    act: 'Koniec kampanii / przejście na Spark',
    skills: 'Przygotuj powrót Ember Fusillade → Spark. Zachowaj Orb of Storms i boss setup.',
    supports: 'Spark: Lightning Mastery / Efficiency II / Elemental Penetration. Nie usuwaj starych wsparć przed testem DPS na Arenie 3D.',
    gear: 'Permafrost Staff, Kamasan Tiara, Sacramental Robe. Szukaj wysokiej ES, Spirit, odporności i +Spell Levels.',
    task: 'Przejdź na Spark dopiero gdy masz kostur i pasywy wspierające Lightning. Zbierz wszystkie 24 punkty pasywne z questów.',
    tree: 'Melding → Insightfulness → Branching Bolts → Illuminated Crown (cel: ok. 73 pkt).',
  },
  {
    minLvl: 77,
    maxLvl: 90,
    act: 'Endgame / wariant Comet (CI)',
    skills: 'Spark + Cast on Elemental Ailment + Comet (tylko po spełnieniu warunków Spirit i sprzętu).',
    supports: 'CoEA + Comet: Controlled Destruction, Efficiency II, Elemental Focus, Boundless Energy II.',
    gear: 'Permafrost Staff, Ancestral Tiara, Feathered Raiment; Call of the Brotherhood i wysoka ES (>= 3200–4500 przed CI).',
    task: 'Warunki CI: stabilna ES >= 3200, zmakowane odporności żywiołów, Call of the Brotherhood i Shaper of Storms.',
    tree: 'Climate Change → Endless Blizzard → Inescapable Cold → Chilled to the Bone → Glaciation → Chaos Inoculation → Enhanced Barrier (cel: ok. 90 pkt).',
  },
];

export function getLevelingStageForLevel(level: number): LevelingStage {
  return (
    LEVELING_STAGES.find((s) => level >= s.minLvl && level <= s.maxLvl) ??
    LEVELING_STAGES[LEVELING_STAGES.length - 1]
  );
}

export const GEAR_SLOTS = [
  { slot: 'Staff', priority: '+Level of all Spell Skills · +Lightning/Fire Levels · Spell Damage · Cast Speed · Extra Elemental · Mana Regen', note: 'Najważniejszy slot ofensywny w kampanii. Niebieski (Magic) z +poziomami bije słabego Rare.' },
  { slot: 'Weapon Set II (Chiming Staff)', priority: 'Sigil of Power · Exposure Effect · Curse Magnitude', note: 'Tani drugi kostur tylko pod buffy i klątwy na bossów.' },
  { slot: 'Helmet / Tiara', priority: 'Energy Shield · Life (przed CI) · Odporności · Atrybuty', note: 'Kluczowa baza ES w późnym endgame.' },
  { slot: 'Body Armour / Robe', priority: 'Wysoka Energy Shield · Spirit · Odporności · Life', note: 'Główny slot defensywny i źródło Spirit pod persistent skille.' },
  { slot: 'Gloves', priority: 'Energy Shield · Odporności · Life · Cast Speed', note: 'Cast Speed traktuj jako bonus, nie kosztem odporności.' },
  { slot: 'Boots', priority: 'Movement Speed · Energy Shield · Odporności', note: 'Szybkość ruchu to bezwzględny priorytet podczas levelingu.' },
  { slot: 'Amulet', priority: '+Spell Levels · Cast Speed · Spirit · ES · Mana Regen', note: 'Jeden z najsilniejszych slotów skalujących DPS.' },
  { slot: 'Rings', priority: 'Odporności · Cast Speed · Lightning/Cold Damage · Mana', note: 'Uzupełniaj nimi braki do 75% odporności.' },
  { slot: 'Belt', priority: 'Life · Odporności · Modyfikatory mikstur', note: 'Prosta stabilizacja defensywy.' },
  { slot: 'Focus / Off-hand', priority: '+Spell Levels · ES · Mana · Odporności', note: 'Stosuj w parze z różdżką i porównuj łączny wynik z kosturem.' },
];

export const GEAR_MILESTONES = [
  { stage: 'Poz. ~15', items: 'Rare Druidic Staff, Wicker Tiara, Hexer’s Robe', runes: 'Lesser Iron / Desert / Glacial / Storm Rune', goal: 'Poziomy zaklęć, Spell Damage, ruch na butach' },
  { stage: 'Poz. ~30', items: 'Rare Pyrophyte Staff, Chain Tiara, Keth Raiment; Chiming Staff (Set II)', runes: 'Iron Rune, Desert Rune, Glacial Rune', goal: 'Skok DPS + utility na drugim zestawie' },
  { stage: 'Poz. ~52', items: 'Rare Roaring Staff, Desert Circlet, Luxurious Robe', runes: 'Greater Iron / Desert / Glacial / Storm Rune', goal: 'Utrzymaj odporności i wysoką bazę ES' },
  { stage: 'Poz. ~65', items: 'Rare Ravenous Staff, Skycrown Tiara, Vile Robe', runes: 'Greater Runes, lepsze flaszki i charmy', goal: 'Przygotowanie do końca kampanii' },
  { stage: 'Poz. ~75–85', items: 'Rare Permafrost Staff, Ancestral Tiara, Feathered Raiment', runes: 'Perfect Iron / Desert / Glacial / Storm Rune', goal: 'Wysoka ES przed ewentualnym przejściem na CI' },
];

export const CURRENCIES = [
  { name: 'Orb of Transmutation', use: 'Normalny → Magiczny', tip: 'Użyj na dobrej bazie kosturu, gdy szukasz pierwszego mocnego moda.' },
  { name: 'Orb of Augmentation', use: 'Dodaje mod do Magicznego', tip: 'Dobierz drugi mod do udanego magicznego kosturu.' },
  { name: 'Regal Orb', use: 'Magiczny → Rare', tip: 'Nie wydawaj na bazę ze słabym startowym modem.' },
  { name: 'Exalted Orb', use: 'Dodaje mod do Rare', tip: 'Zachowaj na wartościowy przedmiot endgame.' },
  { name: 'Runes', use: 'Bonus w gnieździe sprzętu', tip: 'Dobieraj pod braki odporności lub obrażenia broni.' },
  { name: 'Lesser Jeweller’s Orb', use: 'Dodatkowe gniazdo Support', tip: 'Priorytet: Orb of Storms i główny skill.' },
];

export const BOSS_ROTATION = [
  { step: 1, title: 'Sigil of Power (Set II)', detail: 'Postaw krąg wzmocnienia w miejscu walki, jeśli masz Chiming Staff.' },
  { step: 2, title: 'Orb of Storms', detail: 'Rzuć kulę w zasięgu bossa — wyzwala łańcuchy błyskawic i generuje Lightning Infusions.' },
  { step: 3, title: 'Frost Bomb', detail: 'Nałóż Exposure obniżające odporności żywiołów oraz zdobądź Cold Infusion.' },
  { step: 4, title: 'Elemental Weakness', detail: 'Rzuć klątwę na mocnego bossa, aby jeszcze mocniej obniżyć jego odporności.' },
  { step: 5, title: 'Ember Fusillade / Spark', detail: 'Główna seria obrażeń przez Flame Wall i w zasięgu Orb of Storms.' },
  { step: 6, title: 'Firestorm (od Aktu 5)', detail: 'Dodatkowe obrażenia na trudniejszych bossach w fazach bez uników.' },
  { step: 7, title: 'Pozycjonowanie i Mana Tempest', detail: 'Unikaj telegraphed attacks; z Mana Tempest korzystaj krótko i wychodź z kręgu.' },
];

export const CHECKLIST_ITEMS = [
  { id: 'route-chosen', label: 'Wybrałem kierunek rozwoju (Błyskawice / Lód / Ogień).' },
  { id: 'spark-main', label: 'Mam Spark na głównym przycisku ataku.' },
  { id: 'frost-bomb', label: 'Mam Frost Bomb do nakładania Exposure na bossów.' },
  { id: 'flame-wall', label: 'Mam Flame Wall ustawiony na torze pocisków.' },
  { id: 'better-staff', label: 'Znalazłem lepszy kostur (+poziomy zaklęć lub Spell Damage).' },
  { id: 'vendor-check', label: 'Sprawdziłem sprzedawcę w mieście pod kątem kosturu i butów.' },
  { id: 'ms-boots', label: 'Mam buty z Movement Speed.' },
  { id: 'uncut-support', label: 'Znalazłem i użyłem Uncut Support Gem.' },
  { id: 'all-valid', label: 'Sprawdziłem zgodność wsparcia na liście All Valid.' },
  { id: 'quest-passives', label: 'Odebrałem punkty pasywne i Spirit z nagród questowych.' },
  { id: 'res-check', label: 'Utrzymuję życie / Energy Shield oraz odporności żywiołów.' },
  { id: 'next-level', label: 'Przejrzałem plan działania i DPS na następny próg poziomu.' },
];

export const SOURCES_LIST = [
  { title: 'ARPGDB — Spark Comet Stormweaver 1.0 / 1.0.1', desc: 'Progresja umiejętności aktami, kolejność notable, gear etapami i rotacja na bossach.', url: 'https://arpgdb.com/path-of-exile-2/guides/spark-comet-stormweaver-build/' },
  { title: 'Mobalytics — AnimePrincess Stormweaver', desc: '8 etapów builda, priorytety statystyk i dobór przedmiotów.', url: 'https://mobalytics.gg/poe-2/builds/animeprincess-stormweaver-sorc-league-starter' },
  { title: 'PoE2DB — Skill Gems', desc: 'Poziomy klejnotów, wymagania atrybutów, tagi i kompatybilne supporty.', url: 'https://poe2db.tw/us/Skill_Gems' },
  { title: 'D4Guides.gg', desc: 'Inspiracja strukturą katalogu buildów, tier listy, poradników i planera.', url: 'https://d4guides.gg/pl/' },
  { title: 'PoE2 Planner & Tree Viewer', desc: 'Zewnętrzne mapy pełnego drzewka pasywnego Path of Exile 2.', url: 'https://burn1n9m4n.github.io/poe2-tree-viewer/' },
];

export interface SearchCorpusDoc {
  id: string;
  category: string;
  title: string;
  text: string;
  targetSection: string;
}

export const SEARCH_CORPUS: SearchCorpusDoc[] = [
  ...COMPENDIUM_SKILLS.map((s) => ({
    id: `skill-${s.id}`,
    category: 'Umiejętność',
    title: `${s.name} (${s.plName})`,
    text: `${s.name} ${s.plName} ${s.element} ${s.role}: ${s.description} Supporty: ${s.supportsEarly}, ${s.supportsLate}. ${s.gearAndPassives}`,
    targetSection: 'skills',
  })),
  ...PASSIVE_TREE_NODES.map((n) => ({
    id: `node-${n.id}`,
    category: 'Węzeł pasywny',
    title: `${n.name} (${n.stage})`,
    text: `${n.name} ${n.stage} (${n.points} pkt): ${n.effect}. Bonus: ${n.statBoost}`,
    targetSection: 'tree',
  })),
  ...GEAR_SLOTS.map((g, idx) => ({
    id: `gear-${idx}`,
    category: 'Ekwipunek',
    title: g.slot,
    text: `${g.slot}: ${g.priority}. ${g.note}`,
    targetSection: 'skills',
  })),
  ...BOSS_ROTATION.map((b) => ({
    id: `boss-${b.step}`,
    category: 'Rotacja na bossa',
    title: `Krok ${b.step}: ${b.title}`,
    text: `${b.title}: ${b.detail}`,
    targetSection: 'leveling',
  })),
  ...CURRENCIES.map((c, idx) => ({
    id: `currency-${idx}`,
    category: 'Crafting i waluta',
    title: c.name,
    text: `${c.name} — ${c.use}. ${c.tip}`,
    targetSection: 'skills',
  })),
];
