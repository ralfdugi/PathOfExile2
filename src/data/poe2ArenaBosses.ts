export interface ArenaBossDef {
  id: string;
  name: string;
  plName: string;
  tierLabel: string;
  hpPool: number;
  baseResPct: number;
  colorHex: string;
  glowHex: string;
  scale: number;
  style: 'golem' | 'knight' | 'wolf' | 'colossus' | 'thaumaturge' | 'monolith';
  note: string;
}

export const ARENA_BOSSES: ArenaBossDef[] = [
  {
    id: 'training-golem',
    name: 'Training Golem',
    plName: 'Golem Treningowy',
    tierLabel: 'Manekin',
    hpPool: 25000,
    baseResPct: 20,
    colorHex: '#7f90b3',
    glowHex: '#6ec4f2',
    scale: 1,
    style: 'golem',
    note: 'Standardowy cel pomiarowy do porównywania zmian sprzętu.',
  },
  {
    id: 'rust-king',
    name: 'Rust King',
    plName: 'Król Rdzy',
    tierLabel: 'Akt 1 Mini-Boss',
    hpPool: 58000,
    baseResPct: 25,
    colorHex: '#b87344',
    glowHex: '#ee8450',
    scale: 1.08,
    style: 'knight',
    note: 'Podatny na kontrolę zimna i ciągłe uderzenia Spark.',
  },
  {
    id: 'geonor',
    name: 'Count Geonor',
    plName: 'Hrabia Geonor',
    tierLabel: 'Akt 1 Boss',
    hpPool: 115000,
    baseResPct: 35,
    colorHex: '#9ec5ff',
    glowHex: '#7ad4ea',
    scale: 1.15,
    style: 'wolf',
    note: 'Wysoka odporność na zimno — warto użyć Elemental Weakness.',
  },
  {
    id: 'jamanra',
    name: 'Jamanra',
    plName: 'Jamanra, Ohyda',
    tierLabel: 'Akt 2 Boss',
    hpPool: 240000,
    baseResPct: 40,
    colorHex: '#e8c468',
    glowHex: '#e8d474',
    scale: 1.24,
    style: 'colossus',
    note: 'Sprawdza wytrzymałość DPS na dłuższym dystansie i penetrację.',
  },
  {
    id: 'doryani',
    name: 'Doryani',
    plName: 'Doryani, Taumaturg',
    tierLabel: 'Akt 3 Boss',
    hpPool: 460000,
    baseResPct: 45,
    colorHex: '#e06055',
    glowHex: '#ee8450',
    scale: 1.28,
    style: 'thaumaturge',
    note: 'Wieloetapowe starcie — idealny benchmark pod mid/late game.',
  },
  {
    id: 'pinnacle-monolith',
    name: 'Pinnacle Monolith',
    plName: 'Monolit Pinnacle',
    tierLabel: 'Endgame T15+',
    hpPool: 1200000,
    baseResPct: 50,
    colorHex: '#c78ef5',
    glowHex: '#c78ef5',
    scale: 1.38,
    style: 'monolith',
    note: 'Najwyższa odporność (50%) — test dla buildów Endgame CI z pełną penetracją.',
  },
];

export function getArenaBossById(id: string): ArenaBossDef {
  return ARENA_BOSSES.find((b) => b.id === id) ?? ARENA_BOSSES[0];
}
