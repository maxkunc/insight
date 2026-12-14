import { useEffect, useRef, useState } from 'react';
import { recordFinish, recordGame, recordPick, recordReveal } from './db';
import {
  currentQuestion,
  loadLocal,
  loadPlayers,
  newGame,
  nextQuestion,
  saveLocal,
  savePlayers,
  type Game,
  type Phase,
} from './game';
import { CATEGORIES, categoryOf, type CategoryId } from './questions';
import Dashboard from './Dashboard';

type Screen = 'home' | 'setup' | 'play' | 'stats';

export default function App() {
  const saved = useRef(loadLocal());
  const [screen, setScreen] = useState<Screen>('home');
  const [game, setGame] = useState<Game | null>(saved.current?.g ?? null);
  const [phase, setPhase] = useState<Phase>(saved.current?.phase ?? 'pass');
  const [statsGameId, setStatsGameId] = useState<string | null>(null);
  const [lastGame, setLastGame] = useState<Game | null>(null);

  useEffect(() => saveLocal(game, phase), [game, phase]);

  function start(players: string[], categories: CategoryId[]) {
    const g = newGame(players, categories);
    savePlayers(players);
    recordGame({ id: g.id, players, categories });
    setGame(g);
    setPhase('pass');
    setScreen('play');
  }

  function endGame() {
    if (!game) return;
    if (game.picks.length) recordFinish(game.id);
    setLastGame(game.picks.length ? game : null);
    setStatsGameId(game.picks.length ? game.id : null);
    setGame(null);
    setScreen(game.picks.length ? 'stats' : 'home');
  }

  return (
    <div className="app">
      {screen === 'home' && (
        <Home
          canResume={!!game}
          onResume={() => setScreen('play')}
          onNew={() => setScreen('setup')}
          onStats={() => {
            setStatsGameId(null);
            setScreen('stats');
          }}
        />
      )}
      {screen === 'setup' && <Setup onBack={() => setScreen('home')} onStart={start} />}
      {screen === 'play' && game && (
        <Play game={game} phase={phase} setGame={setGame} setPhase={setPhase} onEnd={endGame} onHome={() => setScreen('home')} />
      )}
      {screen === 'stats' && (
        <Dashboard
          initialGameId={statsGameId}
          localGame={lastGame}
          onHome={() => setScreen('home')}
          onReplay={
            lastGame
              ? () => {
                  start(lastGame.players, lastGame.categories);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

/* ---------------- Home ---------------- */

function Home(props: { canResume: boolean; onResume: () => void; onNew: () => void; onStats: () => void }) {
  return (
    <div className="screen home">
      <div className="home-hero">
        <div className="logo-eye" aria-hidden>
          👁️
        </div>
        <h1 className="logo">INSIGHT</h1>
        <p className="tagline">
          The truth game. No dares.
          <br />
          Pass the phone, pick a friend, keep it secret.
        </p>
      </div>
      <div className="stack">
        {props.canResume && (
          <button className="btn primary" onClick={props.onResume}>
            ▶ Continue game
          </button>
        )}
        <button className={props.canResume ? 'btn' : 'btn primary'} onClick={props.onNew}>
          ✨ New game
        </button>
        <button className="btn ghost" onClick={props.onStats}>
          📊 Stats dashboard
        </button>
      </div>
      <ol className="how">
        <li>Type everyone’s name.</li>
        <li>Pass the phone. Only the holder sees the question.</li>
        <li>They secretly pick who in the group fits it best.</li>
        <li>Show the question to everyone. Flip a coin to expose the answer… or not.</li>
      </ol>
    </div>
  );
}

/* ---------------- Setup ---------------- */

function Setup(props: { onBack: () => void; onStart: (players: string[], cats: CategoryId[]) => void }) {
  const [players, setPlayers] = useState<string[]>(loadPlayers);
  const [name, setName] = useState('');
  const [cats, setCats] = useState<CategoryId[]>(['funny', 'squad', 'chaos']);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  function add() {
    const n = name.trim().slice(0, 40);
    if (!n) return;
    if (players.some((p) => p.toLowerCase() === n.toLowerCase())) {
      setError(`${n} is already playing`);
      return;
    }
    if (players.length >= 30) return;
    setPlayers([...players, n]);
    setName('');
    setError('');
    input.current?.focus();
  }

  const toggle = (c: CategoryId) => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);
  const ready = players.length >= 3 && cats.length > 0;

  return (
    <div className="screen setup">
      <header className="bar">
        <button className="icon-btn" onClick={props.onBack} aria-label="Back">
          ←
        </button>
        <h2>New game</h2>
        <span />
      </header>

      <section>
        <h3 className="label">Who’s playing?</h3>
        <form
          className="name-row"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <input
            ref={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Type a name"
            maxLength={40}
            autoCapitalize="words"
            autoComplete="off"
            enterKeyHint="done"
          />
          <button className="btn add" type="submit" disabled={!name.trim()}>
            Add
          </button>
        </form>
        {error && <p className="error">{error}</p>}
        <div className="chips">
          {players.map((p, i) => (
            <span className="chip" key={p} style={{ background: avatarColor(i) }}>
              {p}
              <button aria-label={`Remove ${p}`} onClick={() => setPlayers(players.filter((x) => x !== p))}>
                ×
              </button>
            </span>
          ))}
          {players.length === 0 && <p className="muted">Add at least 3 players.</p>}
        </div>
        {players.length > 0 && (
          <button className="link" onClick={() => setPlayers([])}>
            Clear all
          </button>
        )}
      </section>

      <section>
        <h3 className="label">Pick the vibe</h3>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`cat-card ${cats.includes(c.id) ? 'on' : ''}`}
              style={{ background: cats.includes(c.id) ? c.gradient : undefined }}
              onClick={() => toggle(c.id)}
            >
              <span className="cat-emoji">{c.emoji}</span>
              <span className="cat-name">{c.name}</span>
              <span className="cat-blurb">{c.blurb}</span>
              <span className="check">{cats.includes(c.id) ? '✓' : ''}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="sticky-bottom">
        <button className="btn primary big" disabled={!ready} onClick={() => props.onStart(players, cats)}>
          {players.length < 3 ? `Add ${3 - players.length} more player${players.length === 2 ? '' : 's'}` : cats.length ? 'Start game →' : 'Pick a vibe'}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Play ---------------- */

function Play(props: {
  game: Game;
  phase: Phase;
  setGame: (g: Game) => void;
  setPhase: (p: Phase) => void;
  onEnd: () => void;
  onHome: () => void;
}) {
  const { game, phase, setGame, setPhase } = props;
  const asker = game.players[game.turn];
  const q = currentQuestion(game);
  const cat = categoryOf(q.category);
  const [selected, setSelected] = useState<string | null>(null);
  const [coin, setCoin] = useState<'idle' | 'flipping' | 'heads' | 'tails'>('idle');
  const pickStart = useRef(Date.now());
  const lastPick = game.picks[game.picks.length - 1];

  useEffect(() => {
    if (phase === 'pick') {
      pickStart.current = Date.now();
      setSelected(null);
    }
    if (phase === 'pass') setCoin('idle');
  }, [phase, game.round]);

  function lockIn() {
    if (!selected) return;
    const row = {
      game_id: game.id,
      round: game.round,
      question_id: q.id,
      question: q.text,
      category: q.category,
      asker,
      picked: selected,
      revealed: false,
      decide_ms: Math.min(Date.now() - pickStart.current, 3600000),
      created_at: new Date().toISOString(),
    };
    recordPick(row);
    setGame({ ...game, picks: [...game.picks, row] });
    setPhase('reveal');
  }

  function flip() {
    if (coin !== 'idle' || !lastPick) return;
    setCoin('flipping');
    const heads = Math.random() < 0.5;
    setTimeout(() => {
      setCoin(heads ? 'heads' : 'tails');
      if (heads) {
        recordReveal(game.id, lastPick.round);
        setGame({
          ...game,
          picks: game.picks.map((p) => (p.round === lastPick.round ? { ...p, revealed: true } : p)),
        });
      }
    }, 1400);
  }

  function next() {
    const g = nextQuestion(game);
    setGame({ ...g, round: game.round + 1, turn: (game.turn + 1) % game.players.length });
    setPhase('pass');
  }

  function skip() {
    setGame(nextQuestion(game));
    pickStart.current = Date.now();
    setSelected(null);
  }

  if (phase === 'pass')
    return (
      <div className="screen pass">
        <header className="bar">
          <button className="icon-btn" onClick={props.onHome} aria-label="Home">
            ⌂
          </button>
          <span className="round">Round {game.round}</span>
          <button className="link danger" onClick={props.onEnd}>
            End game
          </button>
        </header>
        <div className="pass-body">
          <p className="muted">Pass the phone to</p>
          <h1 className="pass-name">{asker}</h1>
          <div className="card-back" style={{ background: cat.gradient }}>
            <span className="cb-q">?</span>
            <span className="cb-label">
              {cat.emoji} {cat.name}
            </span>
          </div>
          <p className="muted small">Everyone else — no peeking 👀</p>
        </div>
        <div className="sticky-bottom">
          <button className="btn primary big" onClick={() => setPhase('pick')}>
            I’m {asker} — see question
          </button>
        </div>
      </div>
    );

  if (phase === 'pick')
    return (
      <div className="screen pick">
        <header className="bar">
          <span className="tag" style={{ background: cat.gradient }}>
            {cat.emoji} {cat.name}
          </span>
          <span className="muted small">Only {asker} looks</span>
          <button className="link" onClick={skip}>
            Skip ↻
          </button>
        </header>
        <h2 className="pick-q">{q.text}</h2>
        <p className="label center">Choose secretly</p>
        <div className="player-grid">
          {game.players.map((p, i) => (
            <button
              key={p}
              className={`player ${selected === p ? 'sel' : ''}`}
              onClick={() => setSelected(p)}
              style={selected === p ? { background: cat.gradient } : undefined}
            >
              <span className="avatar" style={{ background: avatarColor(i) }}>
                {initials(p)}
              </span>
              <span className="pname">{p === asker ? `${p} (me)` : p}</span>
            </button>
          ))}
        </div>
        <div className="sticky-bottom">
          <button className="btn primary big" disabled={!selected} onClick={lockIn}>
            {selected ? `Lock in ${selected}` : 'Tap a name'}
          </button>
        </div>
      </div>
    );

  // reveal
  return (
    <div className="screen reveal" style={{ background: cat.gradient }}>
      <div className="reveal-top">
        <span className="tag dark">
          {cat.emoji} {cat.name} · Round {game.round}
        </span>
      </div>
      <div className="reveal-body">
        <p className="reveal-who">{asker} was asked</p>
        <h1 className="reveal-q">{lastPick?.question ?? q.text}</h1>
        <div className="coin-area">
          {coin === 'idle' && <p className="reveal-hint">{asker} has chosen someone. Who do you think it is?</p>}
          {coin === 'flipping' && <div className="coin spin">🪙</div>}
          {coin === 'heads' && (
            <div className="exposed pop">
              <span className="small">Heads — exposed!</span>
              <strong>{lastPick?.picked}</strong>
            </div>
          )}
          {coin === 'tails' && (
            <div className="exposed pop">
              <span className="small">Tails</span>
              <strong>The secret stays secret 🤫</strong>
            </div>
          )}
        </div>
      </div>
      <div className="reveal-actions">
        {coin === 'idle' && (
          <button className="btn glass" onClick={flip}>
            🪙 Flip a coin to reveal
          </button>
        )}
        <button className="btn white big" onClick={next} disabled={coin === 'flipping'}>
          Continue →
        </button>
      </div>
    </div>
  );
}

/* ---------------- helpers ---------------- */

const COLORS = ['#ff5f6d', '#ffb347', '#43e97b', '#1fa2ff', '#c471ed', '#f64f59', '#12c2e9', '#f7971e', '#38ef7d', '#ee0979'];
export const avatarColor = (i: number) => COLORS[i % COLORS.length];
export const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0]?.toUpperCase())
    .join('');
