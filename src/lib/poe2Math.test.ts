import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePoE2Dps,
  computeStatDeltaPct,
  cosineSimilarity,
  DEFAULT_GEAR_BY_STAGE,
  getBaseGemLevelForCharLevel,
} from './poe2Math';

test('getBaseGemLevelForCharLevel maps milestones accurately', () => {
  assert.equal(getBaseGemLevelForCharLevel(5), 2);
  assert.equal(getBaseGemLevelForCharLevel(14), 5);
  assert.equal(getBaseGemLevelForCharLevel(45), 14);
  assert.equal(getBaseGemLevelForCharLevel(85), 20);
});

test('higher spell levels and penetration meaningfully increase DPS', () => {
  const base = calculatePoE2Dps('spark', DEFAULT_GEAR_BY_STAGE.mid);
  const upgraded = calculatePoE2Dps('spark', {
    ...DEFAULT_GEAR_BY_STAGE.mid,
    spellLevels: DEFAULT_GEAR_BY_STAGE.mid.spellLevels + 3,
    penetrationPct: DEFAULT_GEAR_BY_STAGE.mid.penetrationPct + 20,
  });

  assert.ok(upgraded.totalDps > base.totalDps * 1.4, 'expected >40% DPS jump');
  assert.ok(upgraded.effectiveEnemyRes < base.effectiveEnemyRes);
});

test('Frost Bomb exposure and Elemental Weakness reduce enemy resistance', () => {
  const withoutDebuffs = calculatePoE2Dps('ember-fusillade', {
    ...DEFAULT_GEAR_BY_STAGE.mid,
    hasFrostBombExposure: false,
    hasElementalWeakness: false,
  });
  const withDebuffs = calculatePoE2Dps('ember-fusillade', {
    ...DEFAULT_GEAR_BY_STAGE.mid,
    hasFrostBombExposure: true,
    hasElementalWeakness: true,
  });

  assert.equal(withoutDebuffs.effectiveEnemyRes - withDebuffs.effectiveEnemyRes, 44);
  assert.ok(withDebuffs.totalDps > withoutDebuffs.totalDps);
});

test('Chaos Inoculation readiness gate enforces ES and resistances', () => {
  assert.equal(calculatePoE2Dps('spark', DEFAULT_GEAR_BY_STAGE.early).ciReady, false);
  assert.equal(calculatePoE2Dps('comet', DEFAULT_GEAR_BY_STAGE.endgame).ciReady, true);
  assert.equal(
    calculatePoE2Dps('comet', { ...DEFAULT_GEAR_BY_STAGE.endgame, energyShield: 2100 }).ciReady,
    false
  );
});

test('cosineSimilarity returns 1 for identical vectors and 0 for orthogonal', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 2, 3], [1, 2, 3]) - 1) < 1e-6);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([], []), 0);
});

test('computeStatDeltaPct handles normal and zero baseline', () => {
  assert.equal(computeStatDeltaPct(1000, 1250), 25);
  assert.equal(computeStatDeltaPct(1000, 800), -20);
  assert.equal(computeStatDeltaPct(0, 500), 100);
});
