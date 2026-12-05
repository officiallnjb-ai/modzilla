import './index.css';
import { useEffect, useState } from 'react';
import type { GameSessionResponse, Decision } from '../shared/api';

export const App = () => {
  const [game, setGame] = useState<GameSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  const loadGame = async (): Promise<GameSessionResponse> => {
    const response = await fetch('/api/init');
    if (!response.ok) throw new Error('Unable to load game');
    return response.json() as Promise<GameSessionResponse>;
  };

  useEffect(() => {
    let active = true;

    void loadGame()
      .then((data) => {
        if (!active) return;
        setGame(data);
        setShowFeedback(Boolean(data.lastDecision));
      })
      .catch(() => {
        if (active) {
          setError('Could not load your game. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const decide = async (decision: Decision) => {
    if (!game || submitting) return;

    const scenario = game.scenarios[game.currentIndex];
    if (!scenario) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId: scenario.id,
          decision,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Decision failed');
      }

      setGame(data as GameSessionResponse);
      setShowFeedback(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101827] text-white flex items-center justify-center">
        Loading MODZILLA...
      </main>
    );
  }

  if (!game) {
    return (
      <main className="min-h-screen bg-[#101827] text-white p-8">
        <h1 className="text-3xl font-black">MODZILLA</h1>
        <p className="mt-4">{error}</p>
        <button onClick={() => {
          setLoading(true);
          setError('');
          void loadGame()
            .then((data) => {
              setGame(data);
              setShowFeedback(Boolean(data.lastDecision));
            })
            .catch(() => {
              setError('Could not load your game. Please try again.');
            })
            .finally(() => setLoading(false));
        }} className="mt-5 bg-orange-500 p-3 rounded-xl">
          Retry
        </button>
      </main>
    );
  }

  const { result, scenarios, currentIndex } = game;
  const scenario = scenarios[currentIndex];
  const completed = result.completed;

  return (
    <main className="min-h-screen bg-[#101827] text-white p-5 pb-10">
      <header className="flex justify-between items-center">
        <div>
          <p className="text-orange-400 text-xs font-bold tracking-[0.3em]">
            DAILY MODERATION GAME
          </p>
          <h1 className="text-3xl font-black mt-1">MODZILLA</h1>
        </div>
        <div className="text-right">
          <p className="text-gray-400 text-xs">PLAYER</p>
          <p className="font-bold">{game.username}</p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 mt-7">
        <div className="bg-[#1e293b] rounded-2xl p-4">
          <p className="text-gray-400 text-xs">COMMUNITY TRUST</p>
          <p className="text-3xl font-black text-green-400 mt-1">
            {result.trust}%
          </p>
        </div>
        <div className="bg-[#1e293b] rounded-2xl p-4">
          <p className="text-gray-400 text-xs">COMMUNITY CHAOS</p>
          <p className="text-3xl font-black text-red-400 mt-1">
            {result.chaos}%
          </p>
        </div>
      </section>

      <section className="mt-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-bold">DAILY PROGRESS</span>
          <span className="text-orange-400">
            {result.total}/{scenarios.length}
          </span>
        </div>
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 transition-all"
            style={{
              width: `${(result.total / scenarios.length) * 100}%`,
            }}
          />
        </div>
      </section>

      {error && (
        <p className="mt-4 text-red-400 text-sm">{error}</p>
      )}

      {completed ? (
        <section className="mt-8 bg-[#1e293b] rounded-2xl p-6 text-center">
          <div className="text-5xl">🏆</div>
          <h2 className="text-2xl font-black mt-4">DAY COMPLETE!</h2>
          <p className="text-gray-300 mt-3">
            You completed all eight moderation challenges.
          </p>
          <p className="text-4xl font-black text-orange-400 mt-5">
            {result.correct}/8
          </p>
          <p className="text-gray-400">Correct decisions</p>
          <p className="mt-5 text-sm text-gray-300">
            Come back tomorrow for a new daily challenge.
          </p>
        </section>
      ) : showFeedback && game.lastDecision ? (
        <section className="mt-8 bg-[#1e293b] rounded-2xl p-6">
          <p className="text-orange-400 text-xs font-bold">
            MODERATION FEEDBACK
          </p>
          <h2 className="text-2xl font-black mt-3">
            {game.lastDecision.correct
              ? 'Excellent decision! 🎯'
              : 'Not quite right!'}
          </h2>
          <p className="text-gray-300 mt-4">
            {game.lastDecision.explanation}
          </p>
          <p className="mt-4 text-sm text-gray-400">
            Your decision: {game.lastDecision.decision.toUpperCase()}
          </p>
          <button
            onClick={() => setShowFeedback(false)}
            className="w-full mt-6 bg-orange-500 hover:bg-orange-600 p-4 rounded-xl font-bold"
          >
            NEXT CHALLENGE →
          </button>
        </section>
      ) : scenario ? (
        <section className="mt-8">
          <div className="flex justify-between items-center">
            <span className="text-orange-400 text-xs font-bold">
              CHALLENGE {currentIndex + 1}
            </span>
            <span className="text-gray-400 text-xs">
              {scenario.category}
            </span>
          </div>

          <div className="mt-4 bg-[#1e293b] rounded-2xl p-5">
            <h2 className="text-2xl font-black">
              {scenario.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed">
              {scenario.post}
            </p>
            <div className="mt-5 border-l-4 border-orange-500 pl-4">
              <p className="text-xs text-gray-400 font-bold">
                MODERATOR CONTEXT
              </p>
              <p className="text-gray-300 mt-2 text-sm">
                {scenario.context}
              </p>
            </div>
          </div>

          <h3 className="mt-7 font-bold text-sm">
            WHAT SHOULD THE MODERATOR DO?
          </h3>

          <div className="grid gap-3 mt-4">
            {([
              ['approve', 'APPROVE', 'Keep the content visible'],
              ['remove', 'REMOVE', 'Take down the content'],
              ['lock', 'LOCK', 'Stop further discussion'],
            ] as const).map(([decision, label, description]) => (
              <button
                key={decision}
                disabled={submitting}
                onClick={() => void decide(decision)}
                className="w-full text-left bg-[#1e293b] border border-gray-700 hover:border-orange-500 disabled:opacity-50 rounded-xl p-4"
              >
                <span className="font-black">{label}</span>
                <span className="block text-sm text-gray-400 mt-1">
                  {description}
                </span>
              </button>
            ))}
          </div>

          {submitting && (
            <p className="text-center text-orange-400 mt-5">
              Recording your decision...
            </p>
          )}
        </section>
      ) : null}

      <footer className="text-center text-gray-500 text-xs mt-10">
        MODZILLA • ONE QUEUE. EIGHT DECISIONS.
      </footer>
    </main>
  );
};

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
