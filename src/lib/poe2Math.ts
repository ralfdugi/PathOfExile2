export type BuildRoute = 'lightning' | 'cold' | 'fire';

export interface SkillSpec {
  id: string;
  name: string;
  plName: string;
  element: BuildRoute;
  baseMin: number;
  baseMax: number;
  baseCastTime: number; // seconds
  baseCritPct: number;
  hitsPerCast: number;
  manaCost: number;
  levelScalingFactor: number; // multiplicative per effective spell level
}

export interface GearAndPassiveState {
  characterLevel: number;
  spellLevels: number; // +0 to +12 from staff/amulet/focus
  spellDamagePct: number; // increased spell/elemental %
  castSpeedPct: number; // increased cast speed %
  extraElemPct: number; // gain damage as extra elemental %
  critChancePct: number; // increased crit chance %
  critBonusPct: number; // crit damage bonus % (base 100%)
  penetrationPct: number; // elemental penetration %
  enemyResPct: number; // enemy base elemental resistance (e.g., 30 or 50 for boss)
  // Active tactical toggles
  hasFlameWall: boolean;
  hasOrbOfStorms: boolean;
  hasFrostBombExposure: boolean;
  hasElementalWeakness: boolean;
  hasEmpoweringInfusion: boolean;
  hasSigilOfPower: boolean;
  hasStormbreaker: boolean;
  // Defenses
  energyShield: number;
  life: number;
  fireRes: number;
  coldRes: number;
  lightningRes: number;
  spirit: number;
}

export interface DpsResult {
  skillId: string;
  effectiveLevel: number;
  rawHitAvg: number;
  mitigationMult: number;
  effectiveEnemyRes: number;
  effectiveCritChance: number;
  critMultiplier: number;
  avgHitAfterCrit: number;
  castsPerSec: number;
  hitsPerSec: number;
  directDps: number;
  orbBonusDps: number;
  totalDps: number;
  manaPerSec: number;
  manaSustainWarning: boolean;
  effectiveHpPool: number;
  ciReady: boolean;
  resCapMissing: number;
  breakdown: {
    baseScaled: number;
    increasedMult: number;
    extraElemMult: number;
    synergyMult: number;
    resistanceMult: number;
    critMultWeighted: number;
  };
}

export const SIM_SKILLS: SkillSpec[] = [
  {
    id: 'spark',
    name: 'Spark',
    plName: 'Iskra',
    element: 'lightning',
    baseMin: 8,
    baseMax: 156,
    baseCastTime: 0.7,
    baseCritPct: 9,
    hitsPerCast: 1.8, // multi-projectile bounce estimate against boss/arena
    manaCost: 14,
    levelScalingFactor: 1.115,
  },
  {
    id: 'ember-fusillade',
    name: 'Ember Fusillade',
    plName: 'Salwa żarów',
    element: 'fire',
    baseMin: 34,
    baseMax: 52,
    baseCastTime: 0.65,
    baseCritPct: 9,
    hitsPerCast: 4, // volley
    manaCost: 18,
    levelScalingFactor: 1.12,
  },
  {
    id: 'orb-of-storms',
    name: 'Orb of Storms',
    plName: 'Kula burzy',
    element: 'lightning',
    baseMin: 26,
    baseMax: 78,
    baseCastTime: 0.75,
    baseCritPct: 10,
    hitsPerCast: 2.2,
    manaCost: 24,
    levelScalingFactor: 1.11,
  },
  {
    id: 'frost-bomb',
    name: 'Frost Bomb',
    plName: 'Lodowa bomba',
    element: 'cold',
    baseMin: 95,
    baseMax: 145,
    baseCastTime: 0.85,
    baseCritPct: 11,
    hitsPerCast: 1,
    manaCost: 28,
    levelScalingFactor: 1.125,
  },
  {
    id: 'firestorm',
    name: 'Firestorm',
    plName: 'Burza ognia',
    element: 'fire',
    baseMin: 58,
    baseMax: 89,
    baseCastTime: 0.9,
    baseCritPct: 10,
    hitsPerCast: 3.4,
    manaCost: 34,
    levelScalingFactor: 1.12,
  },
  {
    id: 'comet',
    name: 'Comet',
    plName: 'Kometa',
    element: 'cold',
    baseMin: 280,
    baseMax: 425,
    baseCastTime: 1.25,
    baseCritPct: 13,
    hitsPerCast: 1,
    manaCost: 52,
    levelScalingFactor: 1.13,
  },
];

export const DEFAULT_GEAR_BY_STAGE: Record<'early' | 'mid' | 'endgame', GearAndPassiveState> = {
  early: {
    characterLevel: 14,
    spellLevels: 2,
    spellDamagePct: 65,
    castSpeedPct: 18,
    extraElemPct: 12,
    critChancePct: 20,
    critBonusPct: 100,
    penetrationPct: 8,
    enemyResPct: 20,
    hasFlameWall: true,
    hasOrbOfStorms: true,
    hasFrostBombExposure: true,
    hasElementalWeakness: false,
    hasEmpoweringInfusion: false,
    hasSigilOfPower: false,
    hasStormbreaker: false,
    energyShield: 240,
    life: 390,
    fireRes: 35,
    coldRes: 28,
    lightningRes: 32,
    spirit: 30,
  },
  mid: {
    characterLevel: 45,
    spellLevels: 4,
    spellDamagePct: 185,
    castSpeedPct: 42,
    extraElemPct: 28,
    critChancePct: 80,
    critBonusPct: 130,
    penetrationPct: 22,
    enemyResPct: 35,
    hasFlameWall: true,
    hasOrbOfStorms: true,
    hasFrostBombExposure: true,
    hasElementalWeakness: true,
    hasEmpoweringInfusion: true,
    hasSigilOfPower: true,
    hasStormbreaker: false,
    energyShield: 1450,
    life: 920,
    fireRes: 70,
    coldRes: 62,
    lightningRes: 75,
    spirit: 100,
  },
  endgame: {
    characterLevel: 85,
    spellLevels: 7,
    spellDamagePct: 340,
    castSpeedPct: 78,
    extraElemPct: 52,
    critChancePct: 185,
    critBonusPct: 180,
    penetrationPct: 38,
    enemyResPct: 50,
    hasFlameWall: true,
    hasOrbOfStorms: true,
    hasFrostBombExposure: true,
    hasElementalWeakness: true,
    hasEmpoweringInfusion: true,
    hasSigilOfPower: true,
    hasStormbreaker: true,
    energyShield: 4600,
    life: 1,
    fireRes: 75,
    coldRes: 75,
    lightningRes: 75,
    spirit: 165,
  },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getSkillById(skillId: string): SkillSpec {
  return SIM_SKILLS.find((s) => s.id === skillId) ?? SIM_SKILLS[0];
}

export function getBaseGemLevelForCharLevel(charLevel: number): number {
  if (charLevel < 10) return 2;
  if (charLevel < 14) return 4;
  if (charLevel < 22) return 5;
  if (charLevel < 32) return 8;
  if (charLevel < 45) return 11;
  if (charLevel < 60) return 14;
  if (charLevel < 75) return 17;
  return 20;
}

export function calculatePoE2Dps(skillId: string, state: GearAndPassiveState): DpsResult {
  const skill = getSkillById(skillId);
  const baseGemLvl = getBaseGemLevelForCharLevel(clamp(state.characterLevel, 1, 100));
  const effectiveLevel = clamp(baseGemLvl + clamp(state.spellLevels, 0, 15), 1, 35);

  const avgBase = (skill.baseMin + skill.baseMax) / 2;
  const levelMult = Math.pow(skill.levelScalingFactor, effectiveLevel - 1);
  const baseScaled = avgBase * levelMult;

  // Flat added damage approximation from Flame Wall passing projectiles
  const flameWallAdded =
    state.hasFlameWall && (skill.id === 'spark' || skill.id === 'ember-fusillade')
      ? 14 * Math.pow(1.09, effectiveLevel - 1)
      : 0;

  const increasedSum =
    clamp(state.spellDamagePct, 0, 2000) +
    (state.hasEmpoweringInfusion ? 35 : 0) +
    (state.hasSigilOfPower ? 40 : 0);
  const increasedMult = 1 + increasedSum / 100;

  const extraElemMult = 1 + clamp(state.extraElemPct, 0, 400) / 100;

  // More multipliers (Stormbreaker with multiple elemental ailments, Infusion chains)
  let synergyMult = 1;
  if (state.hasStormbreaker) synergyMult *= 1.24;
  if (state.hasEmpoweringInfusion && skill.id === 'ember-fusillade') synergyMult *= 1.18;

  // Resistance math: enemyRes - exposure - curse - penetration
  const exposureReduction = state.hasFrostBombExposure ? 20 : 0;
  const curseReduction = state.hasElementalWeakness ? 24 : 0;
  const effectiveEnemyRes = clamp(
    state.enemyResPct - exposureReduction - curseReduction - clamp(state.penetrationPct, 0, 120),
    -50,
    90
  );
  const mitigationMult = 1 - effectiveEnemyRes / 100;

  // Crit math
  const effectiveCritChance = clamp(
    skill.baseCritPct * (1 + clamp(state.critChancePct, 0, 1200) / 100),
    0,
    100
  );
  const critMultiplier = 1 + clamp(state.critBonusPct, 50, 800) / 100;
  const critMultWeighted = 1 + (effectiveCritChance / 100) * (critMultiplier - 1);

  const rawHitAvg = (baseScaled + flameWallAdded) * increasedMult * extraElemMult * synergyMult;
  const hitAfterRes = rawHitAvg * mitigationMult;
  const avgHitAfterCrit = hitAfterRes * critMultWeighted;

  const castsPerSec = (1 / skill.baseCastTime) * (1 + clamp(state.castSpeedPct, -50, 400) / 100);
  const hitsPerSec = castsPerSec * skill.hitsPerCast;
  const directDps = avgHitAfterCrit * hitsPerSec;

  // Orb of Storms triggers extra lightning bolts when casting spells inside its circle
  const orbBonusDps =
    state.hasOrbOfStorms && skill.id !== 'orb-of-storms'
      ? (52 * Math.pow(1.11, effectiveLevel - 1)) * increasedMult * mitigationMult * castsPerSec * 1.1
      : 0;

  const totalDps = Math.round(directDps + orbBonusDps);

  // Mana sustain approximation
  const scaledManaCost = skill.manaCost * (1 + (effectiveLevel - 1) * 0.085);
  const manaPerSec = Number((scaledManaCost * castsPerSec).toFixed(1));
  const estManaRegen = 12 + state.characterLevel * 1.45;
  const manaSustainWarning = manaPerSec > estManaRegen * 1.35;

  // Effective defense summary
  const effectiveHpPool = state.life + state.energyShield;
  const ciReady = state.energyShield >= 3200 && state.fireRes >= 70 && state.coldRes >= 70 && state.lightningRes >= 70;
  const resCapMissing =
    Math.max(0, 75 - state.fireRes) +
    Math.max(0, 75 - state.coldRes) +
    Math.max(0, 75 - state.lightningRes);

  return {
    skillId: skill.id,
    effectiveLevel,
    rawHitAvg: Math.round(rawHitAvg),
    mitigationMult: Number(mitigationMult.toFixed(3)),
    effectiveEnemyRes: Math.round(effectiveEnemyRes),
    effectiveCritChance: Number(effectiveCritChance.toFixed(1)),
    critMultiplier: Number(critMultiplier.toFixed(2)),
    avgHitAfterCrit: Math.round(avgHitAfterCrit),
    castsPerSec: Number(castsPerSec.toFixed(2)),
    hitsPerSec: Number(hitsPerSec.toFixed(2)),
    directDps: Math.round(directDps),
    orbBonusDps: Math.round(orbBonusDps),
    totalDps,
    manaPerSec,
    manaSustainWarning,
    effectiveHpPool: Math.round(effectiveHpPool),
    ciReady,
    resCapMissing: Math.round(resCapMissing),
    breakdown: {
      baseScaled: Math.round(baseScaled + flameWallAdded),
      increasedMult: Number(increasedMult.toFixed(2)),
      extraElemMult: Number(extraElemMult.toFixed(2)),
      synergyMult: Number(synergyMult.toFixed(2)),
      resistanceMult: Number(mitigationMult.toFixed(2)),
      critMultWeighted: Number(critMultWeighted.toFixed(2)),
    },
  };
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

export function computeStatDeltaPct(baseline: number, current: number): number {
  if (baseline <= 0) return current > 0 ? 100 : 0;
  return Number((((current - baseline) / baseline) * 100).toFixed(1));
}
