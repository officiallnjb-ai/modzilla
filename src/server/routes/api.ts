import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  getDailyScenarios,
  createGameResult,
  recordDecision,
} from '../../shared/game';
import { getPracticeScenarios } from '../../shared/practice-session';
import type {
  Decision,
  GameSessionResponse,
  DecisionRequest,
  LastDecision,
} from '../../shared/api';

type StoredSession = {
  result: GameSessionResponse['result'];
  currentIndex: number;
  lastDecision: LastDecision | null;
  mode?: 'daily' | 'practice';
  practiceRound?: number;
  usedPracticeIds?: string[];
  dailyResult?: GameSessionResponse['result'];
};

export const api = new Hono();

const getIdentity = () => {
  const { postId, userId } = context;

  if (!postId || !userId) {
    return null;
  }

  return { postId, userId };
};

const getToday = () => new Date().toISOString().slice(0, 10);

const getSessionKey = (
  postId: string,
  userId: string,
  date: string
) => `modzilla:game:${postId}:${userId}:${date}`;

const isDecision = (value: unknown): value is Decision =>
  value === 'approve' || value === 'remove' || value === 'lock';

const loadSession = async (
  postId: string,
  userId: string,
  date: string
): Promise<StoredSession> => {
  const key = getSessionKey(postId, userId, date);
  const saved = await redis.get(key);

  if (saved) {
    try {
      const parsed = JSON.parse(saved) as StoredSession;

      if (
        parsed &&
        parsed.result &&
        typeof parsed.currentIndex === 'number' &&
        parsed.currentIndex >= 0 &&
        parsed.currentIndex <= 8
      ) {
        return parsed;
      }
    } catch {
      console.error('Invalid saved MODZILLA session; creating a new session.');
    }
  }

  const session: StoredSession = {
    result: createGameResult(),
    currentIndex: 0,
    lastDecision: null,
  };

  await redis.set(key, JSON.stringify(session));
  return session;
};

const buildResponse = async (
  postId: string,
  date: string,
  session: StoredSession
): Promise<GameSessionResponse> => {
  const username = await reddit.getCurrentUsername();

  return {
    type: 'game',
    postId,
    username: username ?? 'player',
    date,
    scenarios:
      session.mode === 'practice'
        ? getPracticeScenarios(
            date,
            session.practiceRound ?? 1,
            session.usedPracticeIds ?? []
          )
        : getDailyScenarios(date),
    result: session.result,
    currentIndex: session.currentIndex,
    lastDecision: session.lastDecision,
    mode: session.mode ?? 'daily',
    practiceRound: session.practiceRound ?? 0,
    dailyResult: session.dailyResult,
  };
};

api.get('/init', async (c) => {
  const identity = getIdentity();

  if (!identity) {
    return c.json(
      { status: 'error', message: 'Reddit player or post context is missing.' },
      401
    );
  }

  try {
    const date = getToday();
    const session = await loadSession(
      identity.postId,
      identity.userId,
      date
    );

    return c.json(
      await buildResponse(
        identity.postId,
        date,
        session
      )
    );
  } catch (error) {
    console.error('MODZILLA initialization failed:', error);
    return c.json(
      { status: 'error', message: 'Unable to load your game. Please retry.' },
      500
    );
  }
});

api.post('/decision', async (c) => {
  const identity = getIdentity();

  if (!identity) {
    return c.json(
      { status: 'error', message: 'Reddit player or post context is missing.' },
      401
    );
  }

  try {
    const body = await c.req.json<DecisionRequest>();

    if (
      typeof body.scenarioId !== 'string' ||
      !isDecision(body.decision)
    ) {
      return c.json(
        { status: 'error', message: 'Invalid moderation decision.' },
        400
      );
    }

    const date = getToday();
    const session = await loadSession(
      identity.postId,
      identity.userId,
      date
    );

    const scenarios =
      session.mode === 'practice'
        ? getPracticeScenarios(
            date,
            session.practiceRound ?? 1,
            session.usedPracticeIds ?? []
          )
        : getDailyScenarios(date);

    const scenario = scenarios[session.currentIndex];

    if (!scenario || session.result.completed) {
      return c.json(
        { status: 'error', message: 'This daily game is already complete.' },
        409
      );
    }

    if (scenario.id !== body.scenarioId) {
      return c.json(
        { status: 'error', message: 'This scenario is no longer current. Refresh your game.' },
        409
      );
    }

    const correct = body.decision === scenario.correctDecision;

    session.result = recordDecision(
      session.result,
      scenario,
      body.decision
    );

    session.currentIndex = session.result.total;

    session.lastDecision = {
      scenarioId: scenario.id,
      decision: body.decision,
      correct,
      explanation: scenario.explanation,
    };

    const key = getSessionKey(
      identity.postId,
      identity.userId,
      date
    );

    await redis.set(key, JSON.stringify(session));

    return c.json(
      await buildResponse(
        identity.postId,
        date,
        session
      )
    );
  } catch (error) {
    console.error('MODZILLA decision failed:', error);
    return c.json(
      { status: 'error', message: 'Unable to record your decision. Please retry.' },
      500
    );
  }
});


// Start the next practice round without changing the official daily result.
api.post('/next', async (c) => {
  const identity = getIdentity();

  if (!identity) {
    return c.json(
      { status: 'error', message: 'Reddit player or post context is missing.' },
      401
    );
  }

  try {
    const date = getToday();
    const session = await loadSession(
      identity.postId,
      identity.userId,
      date
    );

    if (!session.result.completed) {
      return c.json(
        { status: 'error', message: 'Complete the current round first.' },
        409
      );
    }

    if (session.mode !== 'practice') {
      // Preserve the official daily score permanently in this session.
      session.dailyResult = session.result;
      session.mode = 'practice';
      session.practiceRound = 1;
      session.usedPracticeIds = [];
    } else {
      const completedScenarios = getPracticeScenarios(
        date,
        session.practiceRound ?? 1,
        session.usedPracticeIds ?? []
      );

      session.usedPracticeIds = [
        ...(session.usedPracticeIds ?? []),
        ...completedScenarios.map(item => item.id)
      ];

      session.practiceRound = (session.practiceRound ?? 1) + 1;
    }

    session.result = createGameResult();
    session.currentIndex = 0;
    session.lastDecision = null;

    const key = getSessionKey(
      identity.postId,
      identity.userId,
      date
    );

    await redis.set(key, JSON.stringify(session));

    return c.json(
      await buildResponse(identity.postId, date, session)
    );
  } catch (error) {
    console.error('MODZILLA next round failed:', error);

    return c.json(
      { status: 'error', message: 'Unable to start the next round. Please retry.' },
      500
    );
  }
});
