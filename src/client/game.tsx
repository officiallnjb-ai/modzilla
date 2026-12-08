import './index.css';
import { useEffect, useRef, useState } from 'react';
import type { GameSessionResponse, Decision } from '../shared/api';
import {
  getModeratorPersonality,
  getModeratorReaction,
} from '../shared/game';

export const App = () => {
  const [game, setGame] = useState<GameSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getAudioContext = (): AudioContext | null => {
    if (typeof window === 'undefined' || !window.AudioContext) return null;

    if (!audioContextRef.current) {
      const context = new AudioContext();
      const master = context.createGain();
      master.gain.value = 0.7;
      master.connect(context.destination);
      audioContextRef.current = context;
      masterGainRef.current = master;
    }

    const context = audioContextRef.current;
    if (context.state === 'suspended') void context.resume();
    return context;
  };

  const playTone = (
    frequency: number,
    duration = 0.16,
    waveform: OscillatorType = 'sine',
    volume = 0.045,
    delay = 0
  ) => {
    const context = getAudioContext();
    const master = masterGainRef.current;
    if (!context || !master) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;

    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration);
  };

  const playDecisionSound = (decision: Decision) => {
    const notes: Record<Decision, number[]> = {
      approve: [660, 880],
      remove: [220, 165],
      lock: [440, 330],
    };

    notes[decision].forEach((frequency, index) => {
      playTone(frequency, 0.12, 'square', 0.025, index * 0.09);
    });
  };

  const startBackgroundMusic = () => {
    if (musicTimerRef.current) return;
    if (!getAudioContext()) return;

    const melody = [392, 440, 523, 440, 349, 392, 440, 330];
    let note = 0;

    musicTimerRef.current = setInterval(() => {
      playTone(melody[note % melody.length] ?? 392, 0.38, 'triangle', 0.012);
      note++;
    }, 520);
  };

  const stopBackgroundMusic = () => {
    if (musicTimerRef.current) {
      clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }
  };

  const toggleAudio = () => {
    if (audioEnabled) {
      stopBackgroundMusic();
      setAudioEnabled(false);
      return;
    }

    setAudioEnabled(true);
    getAudioContext();
    startBackgroundMusic();
    playTone(523, 0.2, 'sine', 0.04);
  };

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

  useEffect(() => {
    return () => {
      stopBackgroundMusic();
      if (audioContextRef.current) {
        void audioContextRef.current.close();
      }
    };
  }, []);

  const decide = async (decision: Decision) => {
    if (!game || submitting) return;

    const scenario = game.scenarios[game.currentIndex];
    if (!scenario) return;

    if (audioEnabled) playDecisionSound(decision);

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

      if (audioEnabled) {
        if (data.lastDecision?.correct) {
          playTone(784, 0.22, 'sine', 0.055);
          playTone(988, 0.28, 'sine', 0.045, 0.16);
        } else {
          playTone(196, 0.32, 'sawtooth', 0.04);
        }
      }

      setShowFeedback(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startNextRound = async () => {
    if (!game || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/next', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to start the next round.');
      }

      setGame(data as GameSessionResponse);
      setShowFeedback(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start the next round. Please retry.'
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
        <button
          type="button"
          onClick={toggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute sounds and music' : 'Enable sounds and music'}
          className="bg-[#1e293b] border border-gray-700 rounded-xl px-3 py-2 text-xs font-bold"
        >
          {audioEnabled ? '🔊 SOUND ON' : '🔇 SOUND OFF'}
        </button>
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

      <section className="mt-4 bg-[#1e293b] rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold">🌪️ CHAOS METER</span>
          <span className="text-sm font-black text-red-400">
            {result.chaos <= 20 ? 'UNDER CONTROL' :
             result.chaos <= 50 ? 'GETTING WILD' :
             result.chaos <= 75 ? 'TOTAL MAYHEM' : 'INTERNET APOCALYPSE'}
          </span>
        </div>
        <div
          className="h-4 bg-gray-700 rounded-full overflow-hidden"
          role="progressbar"
          aria-label="Community chaos"
          aria-valuenow={result.chaos}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-600 transition-all duration-700 ease-out"
            style={{ width: `${result.chaos}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Every decision changes the temperature of your community.
        </p>
      </section>

      <section className="mt-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-bold">{game.mode === 'practice' ? 'PRACTICE PROGRESS' : 'DAILY PROGRESS'}</span>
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
          <h2 className="text-2xl font-black mt-4">
            {game.mode === 'practice' ? 'ROUND COMPLETE!' : 'DAY COMPLETE!'}
          </h2>
          <p className="text-gray-300 mt-3">
            {game.mode === 'practice'
              ? `You completed practice round ${game.practiceRound ?? 1}. Ready for another challenge?`
              : 'You completed all eight daily moderation challenges.'}
          </p>
          <p className="text-4xl font-black text-orange-400 mt-5">
            {result.correct}/8
          </p>
          <p className="text-gray-400">Correct decisions</p>

          <div className="mt-7 bg-[#101827] rounded-2xl p-5 border border-orange-500/40">
            <p className="text-orange-400 text-xs font-bold tracking-widest">
              {game.mode === 'practice'
                ? 'YOUR ROUND PERSONALITY'
                : 'YOUR MODERATOR PERSONALITY'}
            </p>
            <div className="text-5xl mt-4">
              {getModeratorPersonality(result).emoji}
            </div>
            <h3 className="text-xl font-black mt-3">
              {getModeratorPersonality(result).title}
            </h3>
            <p className="text-gray-300 text-sm mt-3 leading-relaxed">
              {getModeratorPersonality(result).description}
            </p>
          </div>

          {game.mode !== 'practice' && (
            <p className="mt-5 text-sm text-gray-300">
              Your official daily challenge is complete. You can still practise!
            </p>
          )}

          {error && (
            <p className="mt-4 text-red-400 text-sm">{error}</p>
          )}

          <button
            type="button"
            onClick={() => void startNextRound()}
            disabled={submitting}
            className="w-full mt-7 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 p-4 rounded-xl font-black"
          >
            {submitting ? 'STARTING ROUND...' : 'NEXT →'}
          </button>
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
          <div className="mt-5 bg-[#101827] border border-orange-500/40 rounded-xl p-4">
            <p className="text-orange-400 text-xs font-black tracking-wider">
              🤖 MODZILLA SAYS
            </p>
            <p className="text-white mt-2 font-semibold">
              {getModeratorReaction(game.lastDecision)}
            </p>
          </div>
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
