export interface ClassGuideSpec {
  classId: string;
  ascendancyId: string;
  className: string;
  plClassName: string;
  ascName: string;
  plAscName: string;
  accentHex: string;
  tier: 'S' | 'A' | 'B';
  difficulty: 'Łatwy' | 'Średni' | 'Zaawansowany';
  archetype: string;
  summary: string;
  coreSkills: Array<{ name: string; plName: string; role: string; supports: string }>;
  spiritSetup: string[];
  defensePlan: string;
  rotation: string[];
  keyPassives: string[];
  ascendancyOrder: string[];
  gearPriorities: string[];
}

export const DETAILED_CLASS_GUIDES: ClassGuideSpec[] = [
  {
    classId: 'witch',
    ascendancyId: 'infernalist',
    className: 'Witch',
    plClassName: 'Wiedźma',
    ascName: 'Infernalist',
    plAscName: 'Infernalistka',
    accentHex: '#ee8450',
    tier: 'S',
    difficulty: 'Łatwy',
    archetype: 'Minions / Fire Explosions',
    summary: 'Jedna z najbezpieczniejszych klas na start ligi: armia szkieletów z Sceptre i eksplozje ognia czyszczą kampanię oraz bossy bez drogiego sprzętu.',
    coreSkills: [
      { name: 'Raging Spirits', plName: 'Wściekłe Duchy', role: 'Główny DPS', supports: 'Feeding Frenzy, Martial Tempo, Fire Infusion' },
      { name: 'Flame Wall', plName: 'Ściana Ognia', role: 'Generator + Added Fire', supports: 'Fortress, Arcane Tempo, Persistence' },
      { name: 'Skeletal Arsonist', plName: 'Szkielet Podpalacz', role: 'AoE & Boss Detonate', supports: 'Scattershot, Fire Penetration, Heft' },
      { name: 'Flammability', plName: 'Łatwopalność', role: 'Klątwa -Fire Res', supports: 'Heightened Curse, Focused Curse' },
    ],
    spiritSetup: ['Summon Infernal Hound (Ascendancy)', 'Skeletal Arsonists (min. 4–6)', 'Grim Feast / Raging Spirits'],
    defensePlan: 'Połączenie Life + Energy Shield (Grim Feast przekracza 2× bazowy ES), 75% odporności oraz mięsna ściana przywołańców.',
    rotation: [
      'Rzuć Flammability na bossa lub elitarny pack.',
      'Postaw Flame Wall przed wrogami (tworzy Raging Spirits).',
      'Rozkaż Skeletal Arsonist detonować najsłabszych przeciwników.',
      'Utrzymuj dystans i odnawiaj ES poprzez podnoszenie dusz.',
    ],
    keyPassives: ['Lord of Horrors', 'Restless Dead', 'Crazed Minions', 'Open Mind', 'Eternal Youth'],
    ascendancyOrder: ['Loyal Hellhound (1)', 'Altered Flesh (2)', 'Beidat’s Will (3)', 'Beidat’s Reserve (4)'],
    gearPriorities: ['Sceptre: +Levels to Minion Skills & +Spirit', 'Hełm: +2 Minion Skills + ES', 'Amulet: +Spirit + Fire/Cold/Light Res'],
  },
  {
    classId: 'monk',
    ascendancyId: 'invoker',
    className: 'Monk',
    plClassName: 'Mnich',
    ascName: 'Invoker',
    plAscName: 'Przyzywacz Żywiołów',
    accentHex: '#6ec4f2',
    tier: 'S',
    difficulty: 'Średni',
    archetype: 'Quarterstaff / Cold & Lightning',
    summary: 'Niezwykle dynamiczny styl melee-hybrid: zamraża całe grupy falą lodu i detonuje je łańcuchami błyskawic z Tempest Bell.',
    coreSkills: [
      { name: 'Ice Strike', plName: 'Lodowe Uderzenie', role: 'Główny atak + Freeze', supports: 'Martial Tempo, Primal Armament, Ice Bite' },
      { name: 'Tempest Bell', plName: 'Dzwon Burzy', role: 'Burst na bossa', supports: 'Close Combat, Concentrated Effect, Overabundance' },
      { name: 'Charged Staff', plName: 'Naładowany Kij', role: 'Buff zasięgu i błyskawic', supports: 'Persistence, Lightning Penetration' },
      { name: 'Shattering Palm', plName: 'Druzgocąca Dłoń', role: 'Doskok + AoE Clear', supports: 'Magnified Effect, Cold Infusion' },
    ],
    spiritSetup: ['Herald of Ice (detonacje packów)', 'Herald of Thunder (łańcuchy)', 'Ghost Dance (odnawianie ES)'],
    defensePlan: 'Hybryda Evasion + Energy Shield z pasywem Ghost Dance i wysokim Freeze/Chill kontrolującym zagrożenia z bliska.',
    rotation: [
      'Wskocz w grupę przez Shattering Palm.',
      'Uderzaj Ice Strike, aby nabić Combo i zamrozić cel.',
      'Postaw Tempest Bell przy bossie i bij w dzwon (potrójny burst).',
      'Utrzymuj aktywny Charged Staff przy każdym starciu z elitą.',
    ],
    keyPassives: ['Flow Like Water', 'Essence of the Mountain', 'Insightfulness', 'Falcon Technique', 'Subterfuge Mask'],
    ascendancyOrder: ['I am the Blizzard (1)', 'Lead me through Grace (2)', 'Sunder my Enemies (3)', 'Unbound Avatar (4)'],
    gearPriorities: ['Quarterstaff: wysoki Physical + Elemental DPS', 'Rękawice: Flat Cold/Lightning + Attack Speed', 'Zbroja: wysoki Evasion + Energy Shield'],
  },
  {
    classId: 'ranger',
    ascendancyId: 'deadeye',
    className: 'Ranger',
    plClassName: 'Łowczyni',
    ascName: 'Deadeye',
    plAscName: 'Celne Oko',
    accentHex: '#7ec296',
    tier: 'S',
    difficulty: 'Łatwy',
    archetype: 'Bow / Lightning Arrow + Rods',
    summary: 'Najszybszy clear speed w grze: Lightning Arrow łączy się z Lightning Rodami, zapełniając ekran łańcuchami piorunów na dużym dystansie.',
    coreSkills: [
      { name: 'Lightning Arrow', plName: 'Strzała Błyskawic', role: 'Główny skill czyszczący', supports: 'Scattershot, Martial Tempo, Primal Armament' },
      { name: 'Lightning Rod', plName: 'Piorunochron', role: 'Detonacja bossów', supports: 'Scattershot, Lightning Infusion, Concentrated' },
      { name: 'Voltaic Mark', plName: 'Znak Woltaiczny', role: 'Bonus Shock na bossa', supports: 'Persistence, Mark for Death' },
      { name: 'Freezing Salvo', plName: 'Lodowa Salwa', role: 'Kontrola elity', supports: 'Cold Penetration, Biting Frost' },
    ],
    spiritSetup: ['Herald of Thunder', 'Wind Dancer (Evasion & Knockback)', 'Grim Feast / Herald of Ice'],
    defensePlan: 'Wysokie Evasion (65%+) + Tailwind + dystans i stały ruch (strafing). W endgame opcja hybrydy EV/ES.',
    rotation: [
      'Rzuć Voltaic Mark na bossa.',
      'Wystrzel 2–3 serie Lightning Rod pod nogi przeciwnika.',
      'Odpalaj Lightning Arrow przez pręty, aby wyzwalać dziesiątki łańcuchów.',
      'Utrzymuj 10 ładunków Tailwind przez ciągłe uniki i strzały.',
    ],
    keyPassives: ['Frenzied', 'Master Fletching', 'Piercing Shot', 'Heavy Ammunition', 'Stalking Panther'],
    ascendancyOrder: ['Gathering Winds (1)', 'Endless Munitions (2)', 'Point Blank (3)', 'Eagle Eyes (4)'],
    gearPriorities: ['Bow: +2–3 Additional Arrows lub wysoki Phys/Light', 'Quiver: +Projectiles / Attack Speed / Crit', 'Buty: +30–35% Movement Speed'],
  },
  {
    classId: 'warrior',
    ascendancyId: 'titan',
    className: 'Warrior',
    plClassName: 'Wojownik',
    ascName: 'Titan',
    plAscName: 'Tytan',
    accentHex: '#ee8450',
    tier: 'A',
    difficulty: 'Średni',
    archetype: '2H Mace / Heavy Slams & Stun',
    summary: 'Ogłusza nawet bossy Pinnacle jednym potężnym Hammer of the Gods, wspieranym przez Aftershocks i ogromną pulę pancerza.',
    coreSkills: [
      { name: 'Boneshatter', plName: 'Łamacz Kości', role: 'Czyszczenie ogłuszonych packów', supports: 'Impact Shockwave, Martial Tempo, Heavy Swing' },
      { name: 'Rolling Slam', plName: 'Toczący Uderzenie', role: 'Inicjacja + Heavy Stun', supports: 'Brutality, Fist of War, Overpower' },
      { name: 'Hammer of the Gods', plName: 'Młot Bogów', role: 'Jednostrzałowy burst na bossa', supports: 'Fist of War, Close Combat, Bleed/Fire' },
      { name: 'Infernal Cry', plName: 'Piekielny Okrzyk', role: 'Wzmocnienie kolejnego ciosu', supports: 'Premeditation, Raging Cry' },
    ],
    spiritSetup: ['Herald of Ash (wybuchy ognia)', 'Scavenged Plating (Armour stacks)', 'Time of Need (regeneracja)'],
    defensePlan: 'Ciężki Armour + Life (3 000+) + odporności 75%+ + ciągłe przerywanie ataków wroga przez Heavy Stun.',
    rotation: [
      'Zbij pasek Stun wroga przez Rolling Slam.',
      'Na ogłuszonym bossie użyj Infernal Cry.',
      'Spuść Hammer of the Gods dla maksymalnego obrażenia z Aftershock.',
      'Packi dobijaj jednym Boneshatterem (łańcuchowa eksplozja).',
    ],
    keyPassives: ['Hulking Form', 'Crushing Verdict', 'Resolute Technique', 'Skullcrusher', 'Titan’s Determination'],
    ascendancyOrder: ['Crushing Impacts (1)', 'Earthbreaker (2)', 'Colossal Capacity (3)', 'Hulking Form (4)'],
    gearPriorities: ['2H Mace: maksymalny Physical Damage + +Melee Levels', 'Zbroja: Armour + Life + All Res', 'Pas: Life + Armour + Stun Threshold'],
  },
];

export const QUICK_CLASS_BLUEPRINTS = [
  { classId: 'mercenary', name: 'Mercenary · Witchhunter', plName: 'Najemnik · Łowca Czarownic', weapon: 'Crossbow', style: 'Galvanic Shards + Shockburst Rounds + Cull', tip: 'Szybka wymiana amunicji oraz przełamywanie barier magicznych bossów.' },
  { classId: 'huntress', name: 'Huntress · Amazon', plName: 'Łowczyni Włóczni · Amazonka', weapon: 'Spear + Buckler', style: 'Lightning Spear + Parry + Crit Counter', tip: 'Parowanie tarczą otwiera potężne okno na krytyczny rzut włócznią.' },
  { classId: 'duelist', name: 'Duelist · Master at Arms', plName: 'Pojedynkowicz · Mistrz Oręża', weapon: 'Swords / Swap', style: 'Weapon Swap Combo + Bleed', tip: 'Wykorzystuj dwa zestawy pasywów pod osobne bronie do mobilności i burstu.' },
  { classId: 'shadow', name: 'Shadow · Assassin', plName: 'Cień · Zabójca', weapon: 'Daggers', style: 'Crit + Poison + Execute', tip: 'Wysoka szansa krytyczna mnoży obrażenia w fazach końcowych bossów.' },
  { classId: 'druid', name: 'Druid · Shaman', plName: 'Druid · Szaman', weapon: 'Talisman / Staff', style: 'Bear/Wolf Shapeshift + Storm Totems', tip: 'Łącz totemy burzy z szałem w formie bestii na trudniejszych arenach.' },
];
