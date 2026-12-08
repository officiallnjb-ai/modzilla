import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPracticeScenarioBank,
  getPracticeScenarios,
} from './practice-session.ts';

const TEST_DATE = '2026-12-08';

test('practice bank contains 24 distinct scenarios', () => {
  const bank = getPracticeScenarioBank();
  const ids = bank.map((scenario) => scenario.id);

  assert.equal(bank.length, 24);
  assert.equal(new Set(ids).size, 24);
});

test('the first three practice rounds contain 24 distinct scenarios', () => {
  const usedIds: string[] = [];
  const allRoundIds: string[] = [];

  for (let round = 1; round <= 3; round += 1) {
    const scenarios = getPracticeScenarios(TEST_DATE, round, usedIds);
    const roundIds = scenarios.map((scenario) => scenario.id);

    assert.equal(scenarios.length, 8);
    assert.equal(new Set(roundIds).size, 8);

    for (const id of roundIds) {
      assert.ok(!usedIds.includes(id), `Scenario ${id} repeated in round ${round}`);
    }

    usedIds.push(...roundIds);
    allRoundIds.push(...roundIds);
  }

  assert.equal(new Set(allRoundIds).size, 24);
});

test('practice rotation starts a fresh cycle after all 24 scenarios are used', () => {
  const usedIds = getPracticeScenarioBank().map((scenario) => scenario.id);
  const nextRound = getPracticeScenarios(TEST_DATE, 4, usedIds);

  assert.equal(nextRound.length, 8);
  assert.equal(new Set(nextRound.map((scenario) => scenario.id)).size, 8);
});
