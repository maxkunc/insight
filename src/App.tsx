import { useEffect, useRef, useState } from 'react';
import { recordFinish, recordGame, recordPick } from './db';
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
import { CATEGORIES, QUESTIONS, categoryOf, questionCount, type Category, type CategoryId } from './questions';
import Mascot, { PlayerMascot, Sparkle } from './Mascot';
import Dashboard from './Dashboard';
import { Icon } from './Icon';

type Screen = 'home' | 'players' | 'play' | 'stats';


export default function App() {
  const saved = useRef(loadLocal());
  const [screen, setScreen] = useState<Screen>('home');
  const [game, setGame] = useState<Game | null>(saved.current?.g ?? null);
  const [phase, setPhase] = useState<Phase>(saved.current?.phase ?? 'pass');
  const [players, setPlayers] = useState<string[]>(loadPlayers);
  const [pendingDeck, setPendingDeck] = useState<CategoryId[] | null>(null);
  const [statsGameId, setStatsGameId] = useState<string | null>(null);
  const [lastGame, setLastGame] = useState<Game | null>(null);
  const [rules, setRules] = useState(false);

  useEffect(() => {
    saveLocal(game, phase);
  }, [game, phase]);
  useEffect(() => {
    savePlayers(players);
  }, [players]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, phase]);

  function start(ps: string[], deck: CategoryId[]) {
    const g = newGame(ps, deck);
    recordGame({ id: g.id, players: ps, categories: deck });
    setGame(g);
    setPhase('pass');
    setScreen('play');
  }

  function chooseDeck(deck: CategoryId[]) {
    if (players.length >= 3) start(players, deck);
    else {
      setPendingDeck(deck);
      setScreen('players');
    }
  }

  function endGame() {
    if (!game) return;
    const played = game.picks.length > 0;
    if (played) recordFinish(game.id);
    setLastGame(played ? game : null);
    setStatsGameId(played ? game.id : null);
    setGame(null);
    setScreen(played ? 'stats' : 'home');
  }

  const nav = (s: Screen) => {
    if (s === 'stats') setStatsGameId(null);
    if (s === 'players') setPendingDeck(null);
    setScreen(s);
  };

  return (
    <div className="app">
      {screen === 'home' && (
        <Home
          players={players}
          game={game}
          onResume={() => setScreen('play')}
          onPlay={chooseDeck}
          onNav={nav}
          onRules={() => setRules(true)}
        />
      )}
      {screen === 'players' && (
        <Players
          players={players}
          setPlayers={setPlayers}
          deck={pendingDeck}
          onBack={() => setScreen('home')}
          onStart={() => (pendingDeck ? start(players, pendingDeck) : setScreen('home'))}
        />
      )}
      {screen === 'play' && game && (
        <Play game={game} phase={phase} setGame={setGame} setPhase={setPhase} onEnd={endGame} onHome={() => setScreen('home')} />
      )}
      {screen === 'stats' && (
        <Dashboard
          initialGameId={statsGameId}
          localGame={lastGame}
          onHome={() => setScreen('home')}
          onReplay={lastGame ? () => start(lastGame.players, lastGame.categories) : undefined}
        />
      )}
      {(screen === 'home' || screen === 'stats') && <BottomNav active={screen} onNav={nav} onRules={() => setRules(true)} />}
      {rules && <Rules onClose={() => setRules(false)} />}
    </div>
  );
}

/* ---------------- Home: pick a deck ---------------- */

function Home(props: {
  players: string[];
  game: Game | null;
  onResume: () => void;
  onPlay: (deck: CategoryId[]) => void;
  onNav: (s: Screen) => void;
  onRules: () => void;
}) {
  const decks: { cat: Category; ids: CategoryId[]; count: number }[] = CATEGORIES.map((c) => ({ cat: c, ids: [c.id], count: questionCount(c.id) }));
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return;
    setActive(Math.round(el.scrollLeft / (card.offsetWidth + 16)));
  }

  function go(i: number) {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 20, behavior: 'smooth' });
  }

  return (
    <div className="screen home">
      <header className="top-pills">
        <button className="pill" onClick={() => props.onNav('players')}>
          <span className="pill-avatars">
            {props.players.slice(0, 3).map((p) => (
              <span key={p} className="mini-av">
                <PlayerMascot name={p} size={26} />
              </span>
            ))}
            {props.players.length === 0 && <span className="mini-av plus">+</span>}
          </span>
          {props.players.length ? hracu(props.players.length) : 'Přidat hráče'}
        </button>
        <span className="pill">
          {QUESTIONS.length}
          <span className="coin">🌶️</span>
        </span>
      </header>

      <div className="title-row">
        <h1 className="display">
          Vyber si{' '}
          <br />
          balíček
        </h1>
        <div className="side-btns">
          <button className="round-btn" onClick={() => props.onNav('stats')} aria-label="Žebříček">
            <Icon name="podium" />
          </button>
          <button className="round-btn" onClick={props.onRules} aria-label="Jak hrát">
            <Icon name="help" />
          </button>
        </div>
      </div>

      {props.game && (
        <button className="resume" onClick={props.onResume}>
          <span>
            <b>Rozehraná hra</b>
            <span className="small">
              Kolo {props.game.round} · {hracu(props.game.players.length)}
            </span>
          </span>
          <span className="resume-go">Pokračovat ▶</span>
        </button>
      )}

      <div className="carousel" ref={track} onScroll={onScroll}>
        {decks.map(({ cat, ids, count }, i) => (
          <article key={cat.name} className="deck" style={{ background: cat.color, color: cat.ink }}>
            <div className="cloud">
              <h2>{cat.name}</h2>
              <span className="meta">
                <i className="dot" /> {otazek(count)} · {'🌶️'.repeat(cat.heat)}
              </span>
            </div>
            <div className="deck-art">
              <Sparkle size={22} style={{ position: 'absolute', left: '10%', top: '18%' }} />
              <Sparkle size={14} style={{ position: 'absolute', right: '14%', top: '8%' }} />
              <Sparkle size={18} style={{ position: 'absolute', right: '8%', bottom: '22%' }} />
              <Mascot shape={cat.mascot.shape} color={cat.mascot.color} size="78%" mood={i % 3 === 0 ? 'worried' : i % 3 === 1 ? 'happy' : 'shocked'} arm={i % 2 === 0} />
            </div>
            <p className="deck-blurb">{cat.blurb}</p>
            <button className={btnOn(cat)} onClick={() => props.onPlay(ids)}>
              Hrát <Icon name="play" />
            </button>
          </article>
        ))}
        {/* tablet grid only: a sixth tile so the 3×2 grid is complete */}
        <article className="deck players-tile">
          <div className="cloud">
            <h2>Kdo hraje</h2>
            <span className="meta">{props.players.length ? `${hracu(props.players.length)} připraveno` : 'Přidej aspoň 3'}</span>
          </div>
          <div className="tile-avatars">
            {props.players.slice(0, 8).map((p) => (
              <span key={p} className="tile-av" title={p}>
                <PlayerMascot name={p} size={52} />
                <span>{p}</span>
              </span>
            ))}
            {props.players.length === 0 && <Mascot shape="heart" color="#FF4D8D" size={120} mood="smirk" />}
          </div>
          <button className="btn-black" onClick={() => props.onNav('players')}>
            {props.players.length ? 'Upravit hráče' : 'Přidat hráče'} <Icon name="users" />
          </button>
        </article>
      </div>
      <div className="dots">
        {decks.map((d, i) => (
          <button key={d.cat.name} className={i === active ? 'on' : ''} onClick={() => go(i)} aria-label={`Deck ${i + 1}`} />
        ))}
      </div>
    </div>
  );
}

function BottomNav({ active, onNav, onRules }: { active: Screen; onNav: (s: Screen) => void; onRules: () => void }) {
  return (
    <nav className="bottom-nav">
      <button className={active === 'home' ? 'nav-pill' : 'nav-round'} onClick={() => onNav('home')} aria-label="Balíčky">
        <Icon name="game" />
        {active === 'home' && <span>Balíčky</span>}
      </button>
      <button className={active === 'stats' ? 'nav-pill' : 'nav-round'} onClick={() => onNav('stats')} aria-label="Žebříček">
        <Icon name="podium" />
        {active === 'stats' && <span>Žebříček</span>}
      </button>
      <button className="nav-round" onClick={() => onNav('players')} aria-label="Hráči">
        <Icon name="users" />
      </button>
      <button className="nav-round" onClick={onRules} aria-label="Jak hrát">
        <Icon name="menu" />
      </button>
    </nav>
  );
}

function Rules({ onClose }: { onClose: () => void }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <Mascot shape="heart" color="#FF4D8D" size={96} mood="smirk" />
        <h2 className="display small-display">Jak hrát</h2>
        <ol className="rules">
          <li>Napište jména všech hráčů a vyberte pikantní balíček.</li>
          <li>Předávejte si telefon. Otázku vidí jen ten, kdo ho drží.</li>
          <li>Ten v tajnosti vybere, na koho ze skupiny otázka nejvíc sedí.</li>
          <li>Pak otázku i odpověď ukáže všem — a může se vysvětlovat!</li>
          <li>V žebříčku uvidíte, koho vybíráte nejčastěji.</li>
        </ol>
        <button className="btn-black wide" onClick={onClose}>
          Jdeme na to <Icon name="play" />
        </button>
      </div>
    </div>
  );
}

/* ---------------- Players ---------------- */

function Players(props: {
  players: string[];
  setPlayers: (p: string[]) => void;
  deck: CategoryId[] | null;
  onBack: () => void;
  onStart: () => void;
}) {
  const { players, setPlayers } = props;
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const deckCat = props.deck ? categoryOf(props.deck[0]) : null;

  function add() {
    const n = name.trim().slice(0, 40);
    if (!n) return;
    if (players.some((p) => p.toLowerCase() === n.toLowerCase())) return setError(`${n} už hraje`);
    if (players.length >= 30) return setError('Maximálně 30 hráčů');
    setPlayers([...players, n]);
    setName('');
    setError('');
    input.current?.focus();
  }

  const ready = players.length >= 3;
  return (
    <div className="screen players">
      <header className="top-pills">
        <button className="round-btn" onClick={props.onBack} aria-label="Zpět">
          <Icon name="back" />
        </button>
        {deckCat && (
          <span className="pill" style={{ background: deckCat.color, color: deckCat.ink }}>
            {deckCat.emoji} {deckCat.name}
          </span>
        )}
      </header>
      <h1 className="display">
        Kdo
        <br />
        hraje?
      </h1>

      <div className="answer-card" style={{ background: '#FF9EC7' }}>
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
            placeholder="Napiš jméno…"
            maxLength={40}
            autoCapitalize="words"
            autoComplete="off"
            enterKeyHint="done"
          />
          <button className="add-btn" type="submit" disabled={!name.trim()} aria-label="Přidat hráče">
            +
          </button>
        </form>
        {error && <p className="error">{error}</p>}
        <div className="options">
          {players.map((p, i) => (
            <div className="option" key={p}>
              <span className="letter">{letter(i)}</span>
              <span className="opt-name">{p}</span>
              <button className="opt-x" aria-label={`Odebrat ${p}`} onClick={() => setPlayers(players.filter((x) => x !== p))}>
                ×
              </button>
            </div>
          ))}
          {players.length < 3 && (
            <div className="option ghost">
              <span className="letter">{letter(players.length)}</span>
              <span className="opt-name">Přidej ještě {3 - players.length}…</span>
            </div>
          )}
        </div>
        <button className="btn-black wide" disabled={!ready} onClick={props.onStart}>
          {props.deck ? 'Začít hru' : 'Uložit hráče'} <Icon name="play" />
        </button>
      </div>
      {players.length > 0 && (
        <button className="text-link" onClick={() => setPlayers([])}>
          Smazat všechny hráče
        </button>
      )}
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
  const pickStart = useRef(Date.now());
  const lastPick = game.picks[game.picks.length - 1];
  const turnInRound = game.picks.length % game.players.length;

  useEffect(() => {
    if (phase === 'pick') {
      pickStart.current = Date.now();
      setSelected(null);
    }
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
      revealed: true, // the answer is always shown to the group
      decide_ms: Math.min(Date.now() - pickStart.current, 3600000),
      created_at: new Date().toISOString(),
    };
    recordPick(row);
    setGame({ ...game, picks: [...game.picks, row] });
    setPhase('reveal');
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
        <header className="play-head">
          <button className="round-btn" onClick={props.onHome} aria-label="Domů">
            <Icon name="home" />
          </button>
          <div className="segments" aria-label={`Tah ${turnInRound + 1} z ${game.players.length}`}>
            {game.players.slice(0, 12).map((p, i) => (
              <i key={p} className={i < Math.min(turnInRound + 1, 12) ? 'on' : ''} />
            ))}
          </div>
          <span className="pill">
            <Icon name="timer" /> {String(game.round).padStart(2, '0')}
          </span>
        </header>
        <div>
          <p className="kicker">Předej telefon hráči</p>
          <h1 className="display huge">{asker}</h1>
        </div>
        <article className="deck secret" style={{ background: cat.color, color: cat.ink }}>
          <div className="cloud">
            <h2>Přísně tajné</h2>
            <span className="meta">
              {cat.emoji} {cat.name}
            </span>
          </div>
          <div className="deck-art">
            <Sparkle size={20} style={{ position: 'absolute', left: '12%', top: '20%' }} />
            <Sparkle size={14} style={{ position: 'absolute', right: '12%', top: '12%' }} />
            <Mascot shape={cat.mascot.shape} color={cat.mascot.color} size="70%" mood="worried" arm />
          </div>
          <button className={btnOn(cat)} onClick={() => setPhase('pick')}>
            Jsem {asker} — ukaž otázku <Icon name="play" />
          </button>
        </article>
        <button className="text-link" onClick={props.onEnd}>
          Ukončit hru a zobrazit výsledky
        </button>
      </div>
    );

  if (phase === 'pick')
    return (
      <div className="screen pick">
        <header className="play-head">
          <span className="pill" style={{ background: cat.color, color: cat.ink }}>
            {cat.emoji} {cat.name}
          </span>
          <button className="pill" onClick={skip}>
            Přeskočit ↻
          </button>
        </header>
        <p className="kicker center">Dívá se jen {asker} 👀 Ostatní nekoukat!</p>
        <div className="answer-card" style={{ background: cat.color, color: cat.ink }}>
          <h2 className="question">{q.text}</h2>
          <div className="options two-col">
            {game.players.map((p, i) => (
              <button key={p} className={`option ${selected === p ? 'sel' : ''}`} onClick={() => setSelected(p)}>
                <span className="letter">{letter(i)}</span>
                <span className="opt-name">{p === asker ? `${p} (já)` : p}</span>
              </button>
            ))}
          </div>
          <button className={`${btnOn(cat)} wide`} disabled={!selected} onClick={lockIn}>
            {selected ? `Potvrdit: ${selected}` : 'Vyber v tajnosti'} <Icon name="lock" />
          </button>
        </div>
      </div>
    );

  return (
    <div className="screen reveal" style={{ background: cat.color, color: cat.ink }}>
      <header className="play-head">
        <span className="pill">
          {cat.emoji} Kolo {game.round}
        </span>
        <span className="pill">Otázka pro: {asker}</span>
      </header>
      <h1 className="display reveal-q">{lastPick?.question ?? q.text}</h1>
      <div className="reveal-art">
        <Sparkle size={26} style={{ position: 'absolute', left: '14%', top: '10%' }} />
        <Sparkle size={16} style={{ position: 'absolute', right: '18%', top: '0%' }} />
        <Sparkle size={20} style={{ position: 'absolute', right: '10%', bottom: '18%' }} />
        <Mascot shape={cat.mascot.shape} color={cat.mascot.color} size="min(52vw, 260px)" mood="shocked" arm />
        <div className="result-pill hot pop">
          <span className="result-label">{asker} vybral/a</span>
          <b>{lastPick?.picked}</b>
        </div>
      </div>
      <div className="reveal-actions">
        <button className="btn-black wide" onClick={next}>
          Další hráč <Icon name="play" />
        </button>
      </div>
    </div>
  );
}

const btnOn = (c: Category) => (c.color === '#1E1A1D' ? 'btn-pink' : 'btn-black');

/** Czech plural: 1 hráč, 2–4 hráči, 5+ hráčů */
export const plural = (n: number, one: string, few: string, many: string) =>
  `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
const hracu = (n: number) => plural(n, 'hráč', 'hráči', 'hráčů');
const otazek = (n: number) => plural(n, 'otázka', 'otázky', 'otázek');

export const letter = (i: number) => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1));
