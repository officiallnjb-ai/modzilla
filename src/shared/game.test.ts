import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENARIOS,
  createGameResult,
  getDailyScenarios,
  recordDecision,
} from './game.ts';

test('the game contains eight unique moderation scenarios', () => {
  assert.equal(SCENARIOS.length, 8);
  assert.equal(new Set(SCENARIOS.map((item) => item.id)).size, 8);
});

test('daily scenarios are deterministic and contain all eight cases', () => {
  const first = getDailyScenarios('2026-12-05');
  const second = getDailyScenarios('2026-12-05');

  assert.deepEqual(first, second);
  assert.equal(first.length, 8);
  assert.equal(new Set(first.map((item) => item.id)).size, 8);
});

test('a correct decision increases trust and reduces chaos', () => {
  const initial = createGameResult();
  const scenario = SCENARIOS[0];

  const updated = recordDecision(
    initial,
    scenario,
    scenario.correctDecision
  );

  assert.equal(updated.trust, 56);
  assert.equal(updated.chaos, 0);
  assert.equal(updated.correct, 1);
  assert.equal(updated.total, 1);
});

test('an incorrect decision reduces trust and increases chaos', () => {
  const initial = createGameResult();
  const scenario = SCENARIOS[0];

  const updated = recordDecision(
    initial,
    scenario,
    'remove'
  );

  assert.equal(updated.trust, 46);
  assert.equal(updated.chaos, 8);
  assert.equal(updated.correct, 0);
});

test('the game completes after eight decisions', () => {
  let result = createGameResult();

  for (const scenario of SCENARIOS) {
    result = recordDecision(result, scenario, scenario.correctDecision);
  }

  assert.equal(result.total, 8);
  assert.equal(result.correct, 8);
  assert.equal(result.completed, true);
});

test('completed games cannot accept additional decisions', () => {
  let result = createGameResult();

  for (const scenario of SCENARIOS) {
    result = recordDecision(result, scenario, scenario.correctDecision);
  }

  const unchanged = recordDecision(result, SCENARIOS[0], 'remove');

  assert.deepEqual(unchanged, result);
});
