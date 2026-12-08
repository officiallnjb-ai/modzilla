import * as practiceModule from './practice.ts';
import { SCENARIOS } from './game.ts';
import type { Scenario } from './game.ts';

function isScenario(value: unknown): value is Scenario {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.category === 'string' &&
    typeof item.post === 'string' &&
    typeof item.context === 'string' &&
    typeof item.explanation === 'string' &&
    ['approve', 'remove', 'lock'].includes(
      String(item.correctDecision)
    )
  );
}

export function getPracticeScenarioBank(): Scenario[] {
  const found: Scenario[] = [];
  const visited = new WeakSet<object>();

  const collect = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;

    if (visited.has(value)) return;
    visited.add(value);

    if (Array.isArray(value)) {
      for (const item of value) collect(item);
      return;
    }

    if (isScenario(value)) {
      found.push(value);
      return;
    }

    for (const item of Object.values(value)) collect(item);
  };

  collect(practiceModule);

  const dailyIds = new Set(SCENARIOS.map(item => item.id));
  const unique = new Map<string, Scenario>();

  for (const scenario of found) {
    if (!dailyIds.has(scenario.id)) {
      unique.set(scenario.id, scenario);
    }
  }

  if (unique.size < 8) {
    throw new Error(
      `MODZILLA needs at least 8 additional practice scenarios; found ${unique.size}.`
    );
  }

  return [...unique.values()];
}

export function getPracticeScenarios(
  date: string,
  round: number,
  usedIds: string[] = []
): Scenario[] {
  const bank = getPracticeScenarioBank();
  const used = new Set(usedIds);

  let available = bank.filter(item => !used.has(item.id));

  // Once the complete bank has been played, begin a fresh rotation.
  if (available.length < 8) {
    available = bank;
  }

  const seed = [...date].reduce(
    (sum, char) => sum + char.charCodeAt(0), 0
  );

  const offset = (
    seed + Math.max(0, round - 1) * 8
  ) % available.length;

  const rotated = [
    ...available.slice(offset),
    ...available.slice(0, offset)
  ];

  return rotated.slice(0, 8);
}
