import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDefenseEhp,
  computeABDiffs,
  createSnapshotFromState,
  DEFAULT_DEFENSE_INPUT,
} from './poe2Defense';
import { calculatePoE2Dps, DEFAULT_GEAR_BY_STAGE } from './poe2Math';
import { applyCraftOrb, computeCraftScore, createEmptyCraftItem } from '../data/poe2CraftingData';
import { generatePoE2LootFilterText } from '../data/poe2CampaignData';

test('calculateDefenseEhp marks Endgame CI ready when ES and resistances meet thresholds', () => {
  const res = calculateDefenseEhp({
    ...DEFAULT_DEFENSE_INPUT,
    energyShield: 4600,
    fireRes: 135,
    coldRes: 135,
    lightningRes: 135,
    resPenalty: -60,
    isChaosInoculation: true,
    hasStunMitigation: true,
    hasFreezeImmunity: true,
    hasBleedRemoval: true,
    hasEsRechargeSpeed: true,
  });
  assert.equal(res.ciReady, true);
  assert.equal(res.ciReadinessScore, 100);
  assert.equal(res.effectiveChaosRes, 100);
  assert.equal(res.resCapMissingTotal, 0);
});

test('computeABDiffs detects DPS increase from early to endgame preset', () => {
  const dpsEarly = calculatePoE2Dps('spark', DEFAULT_GEAR_BY_STAGE.early);
  const dpsEnd = calculatePoE2Dps('spark', DEFAULT_GEAR_BY_STAGE.endgame);
  const a = createSnapshotFromState('A', 'sorceress', 'stormweaver', 'lightning', 'spark', DEFAULT_GEAR_BY_STAGE.early, dpsEarly);
  const b = createSnapshotFromState('B', 'sorceress', 'stormweaver', 'lightning', 'spark', DEFAULT_GEAR_BY_STAGE.endgame, dpsEnd);
  const diffs = computeABDiffs(a, b);
  const dpsRow = diffs.find((d) => d.key === 'dps');
  assert.ok(dpsRow && dpsRow.delta > 0 && dpsRow.deltaPct > 0);
});

test('crafting engine upgrades normal -> magic -> rare and rejects orbs after vaal corruption', () => {
  const base = createEmptyCraftItem('voltaic-staff');
  const m = applyCraftOrb(base, 'transmutation', () => 0.1);
  assert.equal(m.ok, true);
  assert.equal(m.next.rarity, 'magic');
  const r = applyCraftOrb(m.next, 'regal', () => 0.2);
  assert.equal(r.ok, true);
  assert.equal(r.next.rarity, 'rare');
  assert.ok(computeCraftScore(r.next) > 0);
  const c = applyCraftOrb(r.next, 'vaal', () => 0.9);
  assert.equal(c.next.corrupted, true);
  const blocked = applyCraftOrb(c.next, 'chaos', () => 0.5);
  assert.equal(blocked.ok, false);
});

test('loot filter generator emits valid PoE2 filter rules', () => {
  const txt = generatePoE2LootFilterText({
    strictness: 'mapping',
    route: 'lightning',
    highlightStaffWand: true,
    highlightEsBases: true,
    highlightSkillGems: true,
    hideNormalWeapons: true,
    minCurrencyTier: 'regal',
  });
  assert.match(txt, /Rarity Unique/);
  assert.match(txt, /Divine Orb/);
  assert.match(txt, /BaseEnergyShield >= 50/);
});
