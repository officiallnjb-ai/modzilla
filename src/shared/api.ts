import type { Decision, GameResult, Scenario } from './game';

export type LastDecision = {
  scenarioId: string;
  decision: Decision;
  correct: boolean;
  explanation: string;
};

export type GameSessionResponse = {
  type: 'game';
  postId: string;
  username: string;
  date: string;
  scenarios: Scenario[];
  result: GameResult;
  currentIndex: number;
  lastDecision: LastDecision | null;
  mode?: 'daily' | 'practice';
  practiceRound?: number;
  dailyResult?: GameResult;
};

export type DecisionRequest = {
  scenarioId: string;
  decision: Decision;
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};

export type { Decision } from './game';
