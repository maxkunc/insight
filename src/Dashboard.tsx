import { useEffect, useMemo, useState } from 'react';
import { fetchAllTime, type GameRow, type PickRow } from './db';
import type { Game } from './game';
import { CATEGORIES, categoryOf } from './questions';
import { computeStats, pct, secs, type Count } from './stats';
import Mascot, { PlayerMascot, Sparkle } from './Mascot';
import { Icon } from './Icon';

interface Props {
  initialGameId: string | null;
  localGame: Game | null;
  onHome: () => void;
  onReplay?: () => void;
}

const STICKERS = ['#FFD23F', '#FF9EC7', '#C9A7FF', '#8EE3B4', '#FFB38A', '#5BC8F5'];

export default function Dashboard({ initialGameId, localGame, onHome, onReplay }: Props) {
  const [games, setGames] = useState<GameRow[]>([]);
  const [picks, setPicks] = useState<PickRow[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'offline'>('loading');
  const [gameId, setGameId] = useState<string | null>(initialGameId);

  useEffect(() => {
    let alive = true;
    fetchAllTime()
      .then((r) => {
        if (!alive) return;
        setGames(r.games);
        setPicks(r.picks);
        setState('ok');
      })
      .catch(() => alive && setState('offline'));
    return () => {
      alive = false;
    };
  }, []);

  // The game just played is always available locally, even before it has synced.
  const scopedPicks = useMemo(() => {
    if (!gameId) return picks;
    const remote = picks.filter((p) => p.game_id === gameId);
    if (localGame?.id === gameId && localGame.picks.length > remote.length) return localGame.picks;
    return remote;
  }, [gameId, picks, localGame]);

  const roster = useMemo(() => {
    if (!gameId) return [];
    return localGame?.id === gameId ? localGame.players : games.find((g) => g.id === gameId)?.players ?? [];
  }, [gameId, games, localGame]);

  const s = useMemo(() => computeStats(scopedPicks, roster), [scopedPicks, roster]);
  const playedGames = games.filter((g) => picks.some((p) => p.game_id === g.id));
  const [first, second, third] = s.leaderboard;
  const rest = s.leaderboard.slice(3);

  return (
    <div className="screen dash">
      <header className="top-pills">
        <button className="round-btn" onClick={onHome} aria-label="Home">
          <Icon name="back" />
        </button>
        <span className="pill">{gameId ? 'This game' : 'All time'}</span>
      </header>
      <h1 className="display">
        Who Gets
        <br />
        Picked?
      </h1>

      <div className="filters">
        <button className={`pill ${!gameId ? 'pill-on' : ''}`} onClick={() => setGameId(null)}>
          All time
        </button>
        <select className={`pill ${gameId ? 'pill-on' : ''}`} value={gameId ?? ''} onChange={(e) => setGameId(e.target.value || null)} aria-label="Choose a game">
          <option value="">Pick a game…</option>
          {localGame && !playedGames.some((g) => g.id === localGame.id) && (
            <option value={localGame.id}>Just now · {localGame.players.join(', ')}</option>
          )}
          {playedGames.map((g) => (
            <option key={g.id} value={g.id}>
              {fmtDate(g.created_at)} · {g.players.join(', ')}
            </option>
          ))}
        </select>
      </div>

      {state === 'loading' && !gameId && <p className="muted center">Loading the leaderboard…</p>}
      {state === 'offline' && <p className="error center">Can’t reach the stats server — showing what’s on this phone.</p>}

      {s.rounds === 0 ? (
        state !== 'loading' && (
          <div className="empty">
            <Mascot shape="ghost" color="#FF8FC1" size={140} mood="worried" />
            <p>No rounds played yet. Pick a deck and start a game!</p>
          </div>
        )
      ) : (
        <>
          <section className="podium" aria-label="Top three">
            <Podium entry={second} place={2} color="#C9A7FF" height={62} />
            <Podium entry={first} place={1} color="#FF4D8D" height={82} />
            <Podium entry={third} place={3} color="#FFB38A" height={48} />
          </section>

          {rest.length > 0 && (
            <section className="other-rank">
              <h2 className="display small-display">Other Rank</h2>
              {rest.map((c, i) => (
                <div className="rank-row" key={c.name}>
                  <PlayerMascot name={c.name} size={40} />
                  <span className="rank-txt">
                    <span className="small muted">{ordinal(i + 4)}</span>
                    <b>{c.name}</b>
                  </span>
                  <span className="rank-pts">{c.count} picks</span>
                </div>
              ))}
            </section>
          )}

          <div className="tiles">
            <Tile value={s.rounds} label="questions answered" />
            <Tile value={s.players} label="players" />
            {!gameId && <Tile value={playedGames.length} label="games played" />}
            <Tile value={pct(s.reveals, s.rounds)} label="exposed by coin" />
          </div>

          {s.awards.length > 0 && (
            <section className="card">
              <h3>🏆 Awards</h3>
              <div className="awards">
                {s.awards.map((a, i) => (
                  <div className="sticker" key={a.title} style={{ background: STICKERS[i % STICKERS.length], rotate: `${(i % 2 ? 1 : -1) * 2}deg` }}>
                    <span className="award-emoji">{a.emoji}</span>
                    <span className="award-title">{a.title}</span>
                    <strong>{a.name}</strong>
                    <span className="award-detail">{a.detail}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="card">
            <h3>👑 Most picked</h3>
            <p className="sub">How often each person was chosen as the answer</p>
            <Bars data={s.leaderboard.slice(0, gameId ? 30 : 12)} total={s.rounds} />
          </section>

          {s.byCategory.some((c) => c.total > 0) && (
            <section className="card">
              <h3>🔥 Deck leaders</h3>
              <div className="cat-leaders">
                {s.byCategory
                  .filter((c) => c.total > 0)
                  .map((c) => {
                    const cat = categoryOf(c.category);
                    return (
                      <div className="cat-leader" key={c.category} style={{ background: cat.color, color: cat.ink }}>
                        <Mascot shape={cat.mascot.shape} color={cat.mascot.color} size={44} mood="smirk" look="center" />
                        <span className="small">{cat.name}</span>
                        <strong>{c.top?.name}</strong>
                        <span className="small">
                          {c.top?.count} of {c.total} picks
                        </span>
                      </div>
                    );
                  })}
              </div>
            </section>
          )}

          {s.fans.length > 0 && (
            <section className="card">
              <h3>😍 Biggest fans</h3>
              <p className="sub">Who keeps picking whom</p>
              <ul className="list">
                {s.fans.slice(0, 6).map((f) => (
                  <li key={f.from + f.to}>
                    <span>
                      <b>{f.from}</b> <span className="arrow">→</span> <b>{f.to}</b>
                    </span>
                    <span className="num">{f.count}×</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.mutuals.length > 0 && (
            <section className="card">
              <h3>💞 Mutual picks</h3>
              <p className="sub">Pairs who chose each other</p>
              <ul className="list">
                {s.mutuals.slice(0, 6).map((m) => (
                  <li key={m.a + m.b}>
                    <span>
                      <b>{m.a}</b> <span className="arrow">⇄</span> <b>{m.b}</b>
                    </span>
                    <span className="num">{m.count}×</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.avgDecide.length > 0 && (
            <section className="card">
              <h3>⏱️ Thinking time</h3>
              <p className="sub">Average time to make a pick (slowest first)</p>
              <Bars data={s.avgDecide.map((d) => ({ name: d.name, count: d.ms }))} fmt={secs} />
            </section>
          )}

          {s.selfPicks.length > 0 && (
            <section className="card">
              <h3>🪞 Picked themselves</h3>
              <ul className="list">
                {s.selfPicks.map((c) => (
                  <li key={c.name}>
                    <b>{c.name}</b>
                    <span className="num">{c.count}×</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="card">
            <h3>📜 Exposed answers</h3>
            <p className="sub">Rounds where the coin landed heads</p>
            <ul className="list">
              {scopedPicks.filter((p) => p.revealed).length === 0 && <li className="muted">Every secret is still safe… for now.</li>}
              {scopedPicks
                .filter((p) => p.revealed)
                .slice(0, 15)
                .map((p) => (
                  <li key={p.game_id + p.round}>
                    <span>
                      <span className="small muted">
                        {categoryOf(p.category).emoji} {p.question}
                      </span>
                      <br />
                      <b>{p.asker}</b> picked <b>{p.picked}</b>
                    </span>
                  </li>
                ))}
            </ul>
          </section>

          {!gameId && (
            <section className="card">
              <h3>🗂️ Questions by deck</h3>
              <Bars
                data={CATEGORIES.map((c) => ({
                  name: `${c.emoji} ${c.name}`,
                  count: s.byCategory.find((b) => b.category === c.id)?.total ?? 0,
                }))
                  .filter((d) => d.count > 0)
                  .sort((a, b) => b.count - a.count)}
                total={s.rounds}
              />
            </section>
          )}
        </>
      )}

      <div className="bottom-actions">
        {onReplay && (
          <button className="btn-black wide" onClick={onReplay}>
            Play Again, Same Group <Icon name="play" />
          </button>
        )}
        <button className="btn-pink wide" onClick={onHome}>
          Back to Home <Icon name="game" />
        </button>
      </div>
    </div>
  );
}

function Podium({ entry, place, color, height }: { entry?: Count; place: number; color: string; height: number }) {
  if (!entry) return <div className="podium-col" />;
  return (
    <div className="podium-col">
      <span className="podium-place">{ordinal(place)}</span>
      <span className="podium-name">{entry.name}</span>
      <span className="podium-av">
        <PlayerMascot name={entry.name} size={place === 1 ? 64 : 52} mood={place === 1 ? 'happy' : 'smirk'} />
      </span>
      <div className="podium-block" style={{ background: color, height: `${height * 2.2}px` }}>
        {place === 1 && <Sparkle size={16} style={{ position: 'absolute', right: 10, top: 10 }} />}
        <span className="pts">{entry.count} PICKS</span>
        {place === 1 && <span className="crown">👑</span>}
      </div>
    </div>
  );
}

function Tile({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="tile">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

/** Ranked horizontal bars: one series, one colour, value labelled at the bar end; hover shows the detail. */
function Bars({ data, total, fmt }: { data: Count[]; total?: number; fmt?: (v: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="bars" role="table">
      {data.map((d) => {
        const label = fmt ? fmt(d.count) : String(d.count);
        return (
          <div className="bar-row" key={d.name} role="row" title={`${d.name}: ${label}${total ? ` (${pct(d.count, total)})` : ''}`}>
            <span className="bar-name" role="cell">
              {d.name}
            </span>
            <span className="bar-track" role="cell">
              <span className="bar-fill" style={{ width: `${(d.count / max) * 100}%` }} />
            </span>
            <span className="bar-val" role="cell">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
