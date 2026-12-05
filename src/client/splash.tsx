import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import { dailySeed } from '../shared/game';

function Splash() {
  const seed = dailySeed();
  return (
    <main className="wrap splash">
      <p className="kicker">Daily Chain · {seed.date}</p>
      <h1>Hey {context.username ?? 'there'} —<br />today starts with “{seed.startWord}”.</h1>
      <p className="muted">Theme: {seed.theme}. Add one word starting with the last letter, then pass the chain to the next redditor.</p>
      <button className="cta" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>Play today’s chain</button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><Splash /></StrictMode>);
