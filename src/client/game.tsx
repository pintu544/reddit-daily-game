import './index.css';
import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import type { GameState, InitResponse, MoveResponse } from '../shared/api';

function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [word, setWord] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/init');
    const data = (await res.json()) as InitResponse;
    if (data.state) setState(data.state);
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (!state) return <main className="wrap"><p className="muted">Loading today’s chain…</p></main>;
  const last = state.chain.length ? state.chain[state.chain.length - 1]!.word : state.seed.startWord;
  const needed = last[last.length - 1]!.toUpperCase();
  const progress = Math.min(100, Math.round((state.chain.length / state.seed.goal) * 100));

  async function submit() {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/move', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word }),
      });
      const data = await res.json() as MoveResponse & { message?: string };
      if (!res.ok) { setError(data.message ?? 'That word did not work.'); return; }
      setState(data.state); setWord('');
      showToast(`+${data.points} points — chain extended!`);
    } finally { setBusy(false); }
  }

  return (
    <main className="wrap">
      <header>
        <p className="kicker">Daily Chain · {state.seed.date}</p>
        <h1>One word each.<br />One chain together.</h1>
        <p className="muted">Today’s theme: {state.seed.theme}. Start word <strong>{state.seed.startWord}</strong>.</p>
      </header>

      <section className="goal" aria-label="Community goal">
        <div className="goal-row"><span>Community goal</span><span>{state.chain.length} / {state.seed.goal} words</span></div>
        <div className="bar"><div style={{ width: `${progress}%` }} /></div>
      </section>

      <section className="chain" aria-label="Today's chain">
        <span className="chip seed">{state.seed.startWord}</span>
        {state.chain.map((e, i) => (
          <span key={i} className="chip" title={`u/${e.username} · +${e.points}`}>{e.word}<small>u/{e.username}</small></span>
        ))}
        <span className="chip next">{needed}…</span>
      </section>

      <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="play">
        <label htmlFor="word">Add a word starting with {needed}</label>
        <div className="row">
          <input id="word" value={word} onChange={(e) => setWord(e.target.value)}
            placeholder={`${needed.toLowerCase()}…`} autoComplete="off" maxLength={14} />
          <button disabled={busy || !word.trim()}>{busy ? 'Adding…' : 'Add word'}</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="muted small">Hi u/{state.username} · {state.myMovesToday}/3 words today · streak {state.streak} day{state.streak === 1 ? '' : 's'} · {state.totalPoints} total points. Rare letters (J Q X Z) score bonus.</p>
      </form>

      {state.leaderboard.length > 0 && (
        <section className="board">
          <h2>Today’s top builders</h2>
          <ol>{state.leaderboard.map((r) => <li key={r.username}><span>u/{r.username}</span><strong>{r.points}</strong></li>)}</ol>
        </section>
      )}
      <footer className="muted small">New seed every day at midnight UTC. No repeats, no playing twice in a row — pass it on.</footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
