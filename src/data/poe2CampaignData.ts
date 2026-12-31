import type { BuildRoute } from '../lib/poe2Math';

export interface ActChecklistItem {
  id: string;
  label: string;
  reward: string;
  critical?: boolean;
}

export interface CampaignActData {
  act: number;
  title: string;
  zoneLevel: string;
  targetMinutes: number;
  bossName: string;
  bossPlName: string;
  bossDamageType: string;
  bossTips: string;
  checklist: ActChecklistItem[];
}

export const CAMPAIGN_ACTS: CampaignActData[] = [
  {
    act: 1,
    title: 'Akt 1 · Ogham',
    zoneLevel: '1–16',
    targetMinutes: 48,
    bossName: 'Count Geonor',
    bossPlName: 'Hrabia Geonor',
    bossDamageType: 'Cold + Physical',
    bossTips: 'Zadbaj o odporność na zimno (pierścień Sapphire Ring). Uciekaj z kręgu mgły podczas fazy wilkołaka.',
    checklist: [
      { id: 'a1-clearfell', label: 'Clearfell — Bera (Beira of the Rotten Pack)', reward: '+10% Cold Resistance', critical: true },
      { id: 'a1-hunting', label: 'Hunting Grounds — Crowbell', reward: '+2 punkty umiejętności', critical: true },
      { id: 'a1-freythorn', label: 'Freythorn — King in the Mists', reward: '+30 Spirit', critical: true },
      { id: 'a1-manor', label: 'Ogham Manor — Candlemass', reward: '+20 maximum Life', critical: false },
    ],
  },
  {
    act: 2,
    title: 'Akt 2 · Vastiri Desert',
    zoneLevel: '16–32',
    targetMinutes: 65,
    bossName: 'Jamanra, the Abomination',
    bossPlName: 'Jamanra, Ohyda',
    bossDamageType: 'Lightning + Physical',
    bossTips: 'Kluczowe jest 45–60% Lightning Res. Używaj Flame Wall + Orb of Storms, aby topić tarczę podczas fazy burzy piaskowej.',
    checklist: [
      { id: 'a2-keth', label: 'Keth — Kabala, Constrictor Queen', reward: '+2 punkty umiejętności', critical: true },
      { id: 'a2-valley', label: 'Valley of the Titans — Relikty', reward: 'Stały wybór Charm Charge / Mana', critical: false },
      { id: 'a2-deshar', label: 'Deshar — List i posąg sióstr', reward: '+10% Lightning Resistance', critical: true },
      { id: 'a2-trial', label: 'Trial of the Sekhemas (1. Ascendancy)', reward: 'Pierwsze 2 punkty Ascendancy', critical: true },
    ],
  },
  {
    act: 3,
    title: 'Akt 3 · Utzaal & Jungle',
    zoneLevel: '32–45',
    targetMinutes: 75,
    bossName: 'Doryani, Royal Thaumaturge',
    bossPlName: 'Doryani, Królewski Taumaturg',
    bossDamageType: 'Fire + Lightning + Phys',
    bossTips: 'Faza mecha wymaga ciągłego ruchu wokół lasera. Włącz Frost Bomb (-20% Res) i Sigil of Power w przerwach.',
    checklist: [
      { id: 'a3-venom', label: 'Jungle Ruins / Venom Crypts', reward: 'Eliksir (Stun / Ailment / Mana Regen)', critical: true },
      { id: 'a3-aztec', label: 'Azak Bog — Ignagduk, the Bog Witch', reward: '+30 Spirit', critical: true },
      { id: 'a3-black', label: 'Jiquani’s Machinarium — Blackjaw', reward: '+10% Fire Resistance', critical: true },
      { id: 'a3-chaos', label: 'Trial of Chaos (2. Ascendancy)', reward: 'Punkty Ascendancy 3–4', critical: true },
    ],
  },
  {
    act: 4,
    title: 'Akt 4 · Cruel Ogham (lub Nowy Akt)',
    zoneLevel: '45–53',
    targetMinutes: 42,
    bossName: 'Count Geonor (Cruel)',
    bossPlName: 'Hrabia Geonor (Okrutny)',
    bossDamageType: 'Cold + Physical',
    bossTips: 'Po karze odporności dobij Cold Res powyżej 65%. Od tego momentu koszt many rośnie — rozważ Open Mind.',
    checklist: [
      { id: 'a4-bera', label: 'Clearfell — Beira (Cruel)', reward: '+10% Cold Resistance', critical: true },
      { id: 'a4-crowbell', label: 'Hunting Grounds — Crowbell (Cruel)', reward: '+2 punkty umiejętności', critical: true },
      { id: 'a4-spirit', label: 'Freythorn — King in the Mists (Cruel)', reward: '+30 Spirit', critical: true },
    ],
  },
  {
    act: 5,
    title: 'Akt 5 · Cruel Vastiri',
    zoneLevel: '53–60',
    targetMinutes: 50,
    bossName: 'Jamanra (Cruel)',
    bossPlName: 'Jamanra (Okrutny)',
    bossDamageType: 'Lightning + Physical',
    bossTips: 'Utrzymuj 75% Lightning Res. Dobry moment na kostur +4/+5 do zaklęć i test Firestorm/Spark.',
    checklist: [
      { id: 'a5-kabala', label: 'Keth — Kabala (Cruel)', reward: '+2 punkty umiejętności', critical: true },
      { id: 'a5-light', label: 'Deshar — Posąg sióstr (Cruel)', reward: '+10% Lightning Resistance', critical: true },
    ],
  },
  {
    act: 6,
    title: 'Akt 6 · Cruel Utzaal → Mapy',
    zoneLevel: '60–65+',
    targetMinutes: 55,
    bossName: 'Doryani (Cruel)',
    bossPlName: 'Doryani (Okrutny)',
    bossDamageType: 'Fire + Lightning + Phys',
    bossTips: 'Po ukończeniu Aktu 6 sprawdź odporności z karą -60% w Kalkulatorze EHP przed wejściem na mapy T1+.',
    checklist: [
      { id: 'a6-bog', label: 'Azak Bog — Ignagduk (Cruel)', reward: '+40 Spirit', critical: true },
      { id: 'a6-fire', label: 'Machinarium — Blackjaw (Cruel)', reward: '+10% Fire Resistance', critical: true },
      { id: 'a6-maps', label: 'Wejście do Atlasu i pierwsza mapa T1', reward: 'Odblokowanie Endgame', critical: true },
    ],
  },
];

export interface LootFilterConfig {
  strictness: 'campaign' | 'mapping' | 'strict';
  route: BuildRoute;
  highlightStaffWand: boolean;
  highlightEsBases: boolean;
  highlightSkillGems: boolean;
  hideNormalWeapons: boolean;
  minCurrencyTier: 'all' | 'regal' | 'exalted';
}

export function generatePoE2LootFilterText(cfg: LootFilterConfig): string {
  const lines: string[] = [
    '# Path of Exile 2 — Wygenerowano przez PoE2 Meta Hub',
    `# Tryb: ${cfg.strictness} | Sciezka: ${cfg.route.toUpperCase()}`,
    '',
    '# 1. Unikaty i najwyzsza waluta',
    'Show',
    '    Rarity Unique',
    '    SetTextColor 175 96 37 255',
    '    SetBorderColor 175 96 37 255',
    '    SetBackgroundColor 53 13 13 245',
    '    SetFontSize 42',
    '    PlayAlertSound 3 300',
    '    MinimapIcon 0 Brown Star',
    '',
    'Show',
    '    Class == "Currency"',
    '    BaseType "Divine Orb" "Mirror of Kalandra" "Perfect Jeweller\'s Orb"',
    '    SetTextColor 255 0 0 255',
    '    SetBackgroundColor 255 255 255 255',
    '    SetBorderColor 255 0 0 255',
    '    SetFontSize 45',
    '    PlayAlertSound 6 300',
    '',
    'Show',
    '    Class == "Currency"',
    cfg.minCurrencyTier === 'exalted'
      ? '    BaseType "Exalted Orb" "Chaos Orb" "Vaal Orb" "Greater Jeweller\'s Orb"'
      : cfg.minCurrencyTier === 'regal'
        ? '    BaseType "Exalted Orb" "Chaos Orb" "Regal Orb" "Vaal Orb" "Orb of Alchemy" "Artificer\'s Orb"'
        : '    Rarity >= Normal',
    '    SetTextColor 232 212 116 255',
    '    SetBorderColor 232 212 116 255',
    '    SetBackgroundColor 24 20 12 235',
    '    SetFontSize 38',
    '    PlayAlertSound 2 220',
    '',
  ];

  if (cfg.highlightStaffWand) {
    lines.push(
      '# 2. Kostury i rozdzki pod zaklecia',
      'Show',
      '    Class == "Staves" "Wands" "Foci"',
      cfg.strictness === 'strict' ? '    Rarity Rare' : '    Rarity >= Magic',
      '    SetTextColor 110 196 242 255',
      '    SetBorderColor 110 196 242 255',
      '    SetBackgroundColor 12 23 41 240',
      '    SetFontSize 36',
      ''
    );
  }

  if (cfg.highlightEsBases) {
    lines.push(
      '# 3. Bazy Energy Shield pod przejscie na CI',
      'Show',
      '    BaseEnergyShield >= 50',
      cfg.strictness === 'campaign' ? '    Rarity >= Magic' : '    Rarity Rare',
      '    SetTextColor 199 142 245 255',
      '    SetBorderColor 199 142 245 255',
      '    SetBackgroundColor 26 16 38 235',
      '    SetFontSize 34',
      ''
    );
  }

  if (cfg.highlightSkillGems) {
    lines.push(
      '# 4. Klejnoty umiejetnosci i wsparcia',
      'Show',
      '    Class == "Skill Gems" "Support Gems" "Uncut Skill Gems" "Uncut Support Gems"',
      '    SetTextColor 126 194 150 255',
      '    SetBorderColor 126 194 150 255',
      '    SetFontSize 35',
      ''
    );
  }

  if (cfg.hideNormalWeapons) {
    lines.push(
      '# 5. Ukryj niskie biale przedmioty',
      'Hide',
      '    Rarity Normal',
      '    ItemLevel < 65',
      '    Class == "One Hand Maces" "Two Hand Maces" "Bows" "Crossbows" "Swords"',
      ''
    );
  }

  lines.push('# Domyslne wyswietlanie reszty', 'Show', '    SetFontSize 28');
  return lines.join('\n');
}
