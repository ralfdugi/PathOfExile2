import { clamp, type BuildRoute, type DpsResult, type GearAndPassiveState } from './poe2Math';

export interface DefenseInput {
  life: number;
  energyShield: number;
  mana: number;
  momPct: number; // % of damage taken from mana before life (0..50)
  armour: number;
  evasion: number;
  blockPct: number;
  fireRes: number;
  coldRes: number;
  lightningRes: number;
  chaosRes: number;
  resPenalty: number; // 0, -10, -20, -30, -60
  maxElemRes: number; // usually 75..90
  enemyHitSize: number; // typical boss/map hit e.g. 2200
  isChaosInoculation: boolean;
  hasStunMitigation: boolean;
  hasFreezeImmunity: boolean;
  hasBleedRemoval: boolean;
  hasEsRechargeSpeed: boolean;
}

export interface DefenseResult {
  effectiveLifePool: number;
  effectiveManaBuffer: number;
  effectiveFireRes: number;
  effectiveColdRes: number;
  effectiveLightningRes: number;
  effectiveChaosRes: number;
  armourPhysReductionPct: number;
  evasionChancePct: number;
  effectiveBlockPct: number;
  maxHitPhysical: number;
  maxHitFire: number;
  maxHitCold: number;
  maxHitLightning: number;
  maxHitChaos: number;
  ehpPhysical: number;
  ehpElementalAvg: number;
  ehpChaos: number;
  overallEhp: number;
  resCapMissingTotal: number;
  ciReadinessScore: number; // 0..100
  ciReady: boolean;
  ciChecks: Array<{
    id: string;
    label: string;
    detail: string;
    passed: boolean;
    critical: boolean;
  }>;
}

export const DEFAULT_DEFENSE_INPUT: DefenseInput = {
  life: 1150,
  energyShield: 2450,
  mana: 950,
  momPct: 0,
  armour: 420,
  evasion: 1100,
  blockPct: 18,
  fireRes: 92,
  coldRes: 88,
  lightningRes: 95,
  chaosRes: 35,
  resPenalty: -30,
  maxElemRes: 75,
  enemyHitSize: 2200,
  isChaosInoculation: false,
  hasStunMitigation: false,
  hasFreezeImmunity: true,
  hasBleedRemoval: true,
  hasEsRechargeSpeed: true,
};

export function createDefenseFromGear(gear: GearAndPassiveState): DefenseInput {
  const penalty = gear.characterLevel >= 65 ? -60 : gear.characterLevel >= 40 ? -30 : gear.characterLevel >= 20 ? -10 : 0;
  const isCI = gear.life <= 1 && gear.energyShield >= 2500;
  return {
    ...DEFAULT_DEFENSE_INPUT,
    life: isCI ? 1 : gear.life,
    energyShield: gear.energyShield,
    fireRes: gear.fireRes - penalty,
    coldRes: gear.coldRes - penalty,
    lightningRes: gear.lightningRes - penalty,
    chaosRes: isCI ? 100 : gear.characterLevel >= 65 ? 45 : 20,
    resPenalty: penalty,
    isChaosInoculation: isCI,
    hasStunMitigation: gear.characterLevel >= 70,
  };
}

export function calculateDefenseEhp(input: DefenseInput): DefenseResult {
  const cap = clamp(input.maxElemRes, 75, 90);
  const rawLife = input.isChaosInoculation ? 1 : Math.max(1, input.life);
  const es = Math.max(0, input.energyShield);
  const mana = Math.max(0, input.mana);
  const momFrac = clamp(input.momPct, 0, 60) / 100;

  // MoM only effectively extends life when mana can absorb up to momFrac of the life hit
  const effectiveManaBuffer = momFrac > 0 ? Math.min(mana, (rawLife / Math.max(0.01, 1 - momFrac)) * momFrac) : 0;
  const effectiveLifePool = rawLife + es + effectiveManaBuffer;

  const effectiveFireRes = clamp(input.fireRes + input.resPenalty, -60, cap);
  const effectiveColdRes = clamp(input.coldRes + input.resPenalty, -60, cap);
  const effectiveLightningRes = clamp(input.lightningRes + input.resPenalty, -60, cap);
  const effectiveChaosRes = input.isChaosInoculation ? 100 : clamp(input.chaosRes + Math.round(input.resPenalty * 0.5), -60, 75);

  // PoE2-style Armour mitigation approximation: Armour / (Armour + 10 * Hit)
  const hit = Math.max(100, input.enemyHitSize);
  const armour = Math.max(0, input.armour);
  const armourPhysReductionPct = clamp((armour / (armour + 10 * hit)) * 100, 0, 90);

  // Evasion approximation against endgame monster accuracy
  const evasion = Math.max(0, input.evasion);
  const evasionChancePct = evasion > 0 ? clamp((evasion / (evasion + 3600)) * 85, 0, 75) : 0;

  const effectiveBlockPct = clamp(input.blockPct, 0, 75);

  const physTakenMult = Math.max(0.1, 1 - armourPhysReductionPct / 100);
  const fireTakenMult = Math.max(0.1, 1 - effectiveFireRes / 100);
  const coldTakenMult = Math.max(0.1, 1 - effectiveColdRes / 100);
  const lightTakenMult = Math.max(0.1, 1 - effectiveLightningRes / 100);
  const chaosTakenMult = input.isChaosInoculation ? 0.0001 : Math.max(0.25, 1 - effectiveChaosRes / 100);

  const maxHitPhysical = Math.round(effectiveLifePool / physTakenMult);
  const maxHitFire = Math.round(effectiveLifePool / fireTakenMult);
  const maxHitCold = Math.round(effectiveLifePool / coldTakenMult);
  const maxHitLightning = Math.round(effectiveLifePool / lightTakenMult);
  const maxHitChaos = input.isChaosInoculation ? 999999 : Math.round(effectiveLifePool / chaosTakenMult);

  // Avoidance multiplier (block + evasion)
  const avoidMult = 1 / Math.max(0.2, (1 - effectiveBlockPct / 100) * (1 - evasionChancePct / 100));
  const cappedAvoidMult = Math.min(4.2, avoidMult);

  const ehpPhysical = Math.round(maxHitPhysical * cappedAvoidMult);
  const ehpFire = Math.round(maxHitFire * cappedAvoidMult);
  const ehpCold = Math.round(maxHitCold * cappedAvoidMult);
  const ehpLightning = Math.round(maxHitLightning * cappedAvoidMult);
  const ehpElementalAvg = Math.round((ehpFire + ehpCold + ehpLightning) / 3);
  const ehpChaos = input.isChaosInoculation ? 999999 : Math.round(maxHitChaos * Math.min(2.5, cappedAvoidMult));

  const overallEhp = input.isChaosInoculation
    ? Math.round(ehpPhysical * 0.45 + ehpElementalAvg * 0.55)
    : Math.round(ehpPhysical * 0.35 + ehpElementalAvg * 0.45 + ehpChaos * 0.2);

  const resCapMissingTotal =
    Math.max(0, cap - effectiveFireRes) +
    Math.max(0, cap - effectiveColdRes) +
    Math.max(0, cap - effectiveLightningRes);

  const ciChecks = [
    {
      id: 'es-pool',
      label: 'Energy Shield ≥ 3 200',
      detail: `Obecnie: ${es.toLocaleString('pl-PL')} ES (optimum pod mapy T15: 4 500+)`,
      passed: es >= 3200,
      critical: true,
    },
    {
      id: 'elem-res',
      label: `Odporności żywiołów = ${cap}%`,
      detail: `Fire ${effectiveFireRes}% · Cold ${effectiveColdRes}% · Lightning ${effectiveLightningRes}%`,
      passed: effectiveFireRes >= cap && effectiveColdRes >= cap && effectiveLightningRes >= cap,
      critical: true,
    },
    {
      id: 'stun',
      label: 'Ochrona przed Stun (Threshold / Charm)',
      detail: 'Przy 1 Life próg ogłuszenia zależy od Energy Shield lub specjalnego pasywa/charmu.',
      passed: input.hasStunMitigation,
      critical: true,
    },
    {
      id: 'freeze',
      label: 'Odporność na Freeze / Chill',
      detail: 'Flaszka lub charm usuwający zamrożenie ratuje przed natychmiastowym zgonem w packu.',
      passed: input.hasFreezeImmunity,
      critical: false,
    },
    {
      id: 'bleed',
      label: 'Usuwanie Bleed / Corrupted Blood',
      detail: 'Krwawienie omija część komfortu regeneracji ES — wymagany charm lub flaszka.',
      passed: input.hasBleedRemoval,
      critical: false,
    },
    {
      id: 'recharge',
      label: 'Szybsze odnawianie ES (Recharge / Delay)',
      detail: 'Skrócenie opóźnienia ES recharge pozwala bezpiecznie wracać do walki po uniku.',
      passed: input.hasEsRechargeSpeed,
      critical: false,
    },
  ];

  const criticalPassed = ciChecks.filter((c) => c.critical && c.passed).length;
  const totalCritical = ciChecks.filter((c) => c.critical).length;
  const optionalPassed = ciChecks.filter((c) => !c.critical && c.passed).length;
  const totalOptional = ciChecks.filter((c) => !c.critical).length;

  const ciReadinessScore = Math.round(
    (criticalPassed / Math.max(1, totalCritical)) * 75 +
      (optionalPassed / Math.max(1, totalOptional)) * 25
  );
  const ciReady = criticalPassed === totalCritical;

  return {
    effectiveLifePool: Math.round(effectiveLifePool),
    effectiveManaBuffer: Math.round(effectiveManaBuffer),
    effectiveFireRes: Math.round(effectiveFireRes),
    effectiveColdRes: Math.round(effectiveColdRes),
    effectiveLightningRes: Math.round(effectiveLightningRes),
    effectiveChaosRes: Math.round(effectiveChaosRes),
    armourPhysReductionPct: Number(armourPhysReductionPct.toFixed(1)),
    evasionChancePct: Number(evasionChancePct.toFixed(1)),
    effectiveBlockPct: Math.round(effectiveBlockPct),
    maxHitPhysical,
    maxHitFire,
    maxHitCold,
    maxHitLightning,
    maxHitChaos,
    ehpPhysical,
    ehpElementalAvg,
    ehpChaos,
    overallEhp,
    resCapMissingTotal: Math.round(resCapMissingTotal),
    ciReadinessScore,
    ciReady,
    ciChecks,
  };
}

export interface BuildSnapshotAB {
  label: string;
  classId: string;
  ascendancyId: string;
  route: BuildRoute;
  skillId: string;
  level: number;
  dps: number;
  directDps: number;
  castsPerSec: number;
  critChance: number;
  manaPerSec: number;
  life: number;
  energyShield: number;
  physEhp: number;
  elemEhp: number;
  chaosEhp: number;
  spirit: number;
  resCapMissing: number;
  savedAt: string;
}

export function createSnapshotFromState(
  label: string,
  classId: string,
  ascendancyId: string,
  route: BuildRoute,
  skillId: string,
  gear: GearAndPassiveState,
  dps: DpsResult,
  defense?: DefenseResult
): BuildSnapshotAB {
  const def = defense ?? calculateDefenseEhp(createDefenseFromGear(gear));
  return {
    label: label.trim() || `Konfiguracja poz. ${gear.characterLevel}`,
    classId,
    ascendancyId,
    route,
    skillId,
    level: gear.characterLevel,
    dps: dps.totalDps,
    directDps: dps.directDps,
    castsPerSec: dps.castsPerSec,
    critChance: dps.effectiveCritChance,
    manaPerSec: dps.manaPerSec,
    life: gear.life,
    energyShield: gear.energyShield,
    physEhp: def.ehpPhysical,
    elemEhp: def.ehpElementalAvg,
    chaosEhp: def.ehpChaos,
    spirit: gear.spirit,
    resCapMissing: def.resCapMissingTotal,
    savedAt: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }),
  };
}

export interface ABMetricDiff {
  key: string;
  label: string;
  aVal: number;
  bVal: number;
  delta: number;
  deltaPct: number;
  unit?: string;
  lowerIsBetter?: boolean;
  infiniteChaos?: boolean;
}

export function computeABDiffs(a: BuildSnapshotAB, b: BuildSnapshotAB): ABMetricDiff[] {
  const row = (
    key: string,
    label: string,
    aVal: number,
    bVal: number,
    unit = '',
    lowerIsBetter = false
  ): ABMetricDiff => {
    const delta = Number((bVal - aVal).toFixed(1));
    const deltaPct = aVal <= 0 ? (bVal > 0 ? 100 : 0) : Number((((bVal - aVal) / aVal) * 100).toFixed(1));
    return { key, label, aVal, bVal, delta, deltaPct, unit, lowerIsBetter };
  };

  return [
    row('dps', 'Łączny DPS', a.dps, b.dps),
    row('directDps', 'Bezpośredni DPS', a.directDps, b.directDps),
    row('castsPerSec', 'Rzuty / sekundę', a.castsPerSec, b.castsPerSec, '/s'),
    row('critChance', 'Szansa na Crit', a.critChance, b.critChance, '%'),
    row('manaPerSec', 'Zużycie many / s', a.manaPerSec, b.manaPerSec, '/s', true),
    row('energyShield', 'Energy Shield', a.energyShield, b.energyShield),
    row('life', 'Life', a.life, b.life),
    row('physEhp', 'EHP Fizyczne', a.physEhp, b.physEhp),
    row('elemEhp', 'EHP Żywiołów (śr.)', a.elemEhp, b.elemEhp),
    {
      ...row('chaosEhp', 'EHP Chaos', Math.min(a.chaosEhp, 999999), Math.min(b.chaosEhp, 999999)),
      infiniteChaos: a.chaosEhp >= 999999 || b.chaosEhp >= 999999,
    },
    row('spirit', 'Spirit', a.spirit, b.spirit),
    row('resCapMissing', 'Brak do capa 75% Res', a.resCapMissing, b.resCapMissing, '%', true),
  ];
}
