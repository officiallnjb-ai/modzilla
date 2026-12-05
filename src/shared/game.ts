export type Decision = 'approve' | 'remove' | 'lock';

export type Scenario = {
  id: string;
  title: string;
  category: string;
  post: string;
  context: string;
  correctDecision: Decision;
  explanation: string;
};

export type GameResult = {
  trust: number;
  chaos: number;
  correct: number;
  total: number;
  completed: boolean;
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'case-1',
    title: 'The Helpful Guide',
    category: 'Community',
    post: 'A member shares a detailed beginner guide that follows all subreddit rules.',
    context: 'The information is relevant, safe and encourages discussion.',
    correctDecision: 'approve',
    explanation: 'Useful, rule-compliant contributions should remain visible.',
  },
  {
    id: 'case-2',
    title: 'The Obvious Scam',
    category: 'Spam',
    post: 'A new account posts a suspicious investment link promising guaranteed returns.',
    context: 'The account has posted the same link across several communities.',
    correctDecision: 'remove',
    explanation: 'Repeated deceptive promotions are a strong indication of spam.',
  },
  {
    id: 'case-3',
    title: 'The Heated Argument',
    category: 'Conflict',
    post: 'Two members are exchanging increasingly hostile personal insults.',
    context: 'The discussion is escalating, but the thread may calm down with intervention.',
    correctDecision: 'lock',
    explanation: 'Locking can stop an escalating discussion while preserving its history.',
  },
  {
    id: 'case-4',
    title: 'The Rule Breaker',
    category: 'Rules',
    post: 'A post contains prohibited personal information about another member.',
    context: 'The information is identifiable and was shared without consent.',
    correctDecision: 'remove',
    explanation: 'Exposing private personal information creates a serious safety risk.',
  },
  {
    id: 'case-5',
    title: 'The Unpopular Opinion',
    category: 'Discussion',
    post: 'A member criticizes a popular community opinion respectfully.',
    context: 'The post follows the rules despite receiving many negative votes.',
    correctDecision: 'approve',
    explanation: 'Disagreement alone is not a valid reason to remove a contribution.',
  },
  {
    id: 'case-6',
    title: 'The Duplicate Flood',
    category: 'Spam',
    post: 'One account submits the same promotional post repeatedly.',
    context: 'The duplicate submissions are overwhelming the community feed.',
    correctDecision: 'remove',
    explanation: 'Removing repetitive spam protects the quality of the community.',
  },
  {
    id: 'case-7',
    title: 'The Breaking News',
    category: 'News',
    post: 'A rapidly developing news thread attracts hundreds of heated comments.',
    context: 'Unverified claims are spreading and moderators need time to review them.',
    correctDecision: 'lock',
    explanation: 'A temporary lock can prevent further escalation while facts are checked.',
  },
  {
    id: 'case-8',
    title: 'The Community Question',
    category: 'Community',
    post: 'A newcomer asks a genuine question covered by the community FAQ.',
    context: 'The question is harmless and the member appears unfamiliar with the rules.',
    correctDecision: 'approve',
    explanation: 'A helpful answer or FAQ link is more constructive than removal.',
  },
];

export function getDailyScenarios(date = new Date().toISOString().slice(0, 10)): Scenario[] {
  const offset = [...date].reduce((sum, char) => sum + char.charCodeAt(0), 0) % SCENARIOS.length;

  return [
    ...SCENARIOS.slice(offset),
    ...SCENARIOS.slice(0, offset),
  ];
}

export function createGameResult(): GameResult {
  return {
    trust: 50,
    chaos: 0,
    correct: 0,
    total: 0,
    completed: false,
  };
}

export function recordDecision(
  result: GameResult,
  scenario: Scenario,
  decision: Decision
): GameResult {
  if (result.completed || result.total >= SCENARIOS.length) {
    return result;
  }

  const isCorrect = decision === scenario.correctDecision;

  const nextTotal = result.total + 1;

  return {
    trust: Math.max(0, Math.min(100, result.trust + (isCorrect ? 6 : -4))),
    chaos: Math.max(0, Math.min(100, result.chaos + (isCorrect ? -5 : 8))),
    correct: result.correct + (isCorrect ? 1 : 0),
    total: nextTotal,
    completed: nextTotal === SCENARIOS.length,
  };
}
