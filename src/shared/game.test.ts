import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENARIOS,
  createGameResult,
  getDailyScenarios,
  recordDecision,
  getModeratorPersonality,
  getModeratorReaction,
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


test('correct moderation decisions produce contextual funny reactions', () => {
  assert.match(
    getModeratorReaction({ correct: true, decision: 'approve' }),
    /community/i
  );
  assert.match(
    getModeratorReaction({ correct: true, decision: 'remove' }),
    /spam/i
  );
  assert.match(
    getModeratorReaction({ correct: true, decision: 'lock' }),
    /moderator/i
  );
});

test('incorrect decisions produce different contextual reactions', () => {
  assert.match(
    getModeratorReaction({ correct: false, decision: 'approve' }),
    /comment section/i
  );
  assert.match(
    getModeratorReaction({ correct: false, decision: 'remove' }),
    /ban hammer/i
  );
  assert.match(
    getModeratorReaction({ correct: false, decision: 'lock' }),
    /lockdown/i
  );
});

test('excellent moderators earn the Community Guardian personality', () => {
  const result = {
    trust: 98,
    chaos: 0,
    correct: 8,
    total: 8,
    completed: true,
  };
  assert.equal(getModeratorPersonality(result).title, 'The Community Guardian');
});

test('high chaos earns the Chaos Magnet personality', () => {
  const result = {
    trust: 30,
    chaos: 48,
    correct: 2,
    total: 8,
    completed: true,
  };
  assert.equal(getModeratorPersonality(result).title, 'The Chaos Magnet');
});

test('low community trust earns the Iron Fist personality', () => {
  const result = {
    trust: 42,
    chaos: 16,
    correct: 3,
    total: 8,
    completed: true,
  };
  assert.equal(getModeratorPersonality(result).title, 'The Iron Fist');
});

test('balanced moderation earns the Peacekeeper personality', () => {
  const result = {
    trust: 70,
    chaos: 20,
    correct: 5,
    total: 8,
    completed: true,
  };
  assert.equal(getModeratorPersonality(result).title, 'The Peacekeeper');
});
