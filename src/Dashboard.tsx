import { useEffect, useMemo, useState } from 'react';
import { fetchAllTime, type GameRow, type PickRow } from './db';
import type { Game } from './game';
import { CATEGORIES, categoryOf } from './questions';
import { computeStats, pct, secs, type Count } from './stats';

interface Props {
  initialGameId: string | null;
  localGame: Game | null;
  onHome: () => void;
  onReplay?: () => void;
}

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

  return (
    <div className="screen dash">
      <header className="bar">
        <button className="icon-btn" onClick={onHome} aria-label="Home">
          ⌂
        </button>
        <h2>{gameId ? 'Game results' : 'All-time stats'}</h2>
        <span />
      </header>

      <div className="seg">
        <button className={!gameId ? 'on' : ''} onClick={() => setGameId(null)}>
          All time
        </button>
        <select
          className={gameId ? 'on' : ''}
          value={gameId ?? ''}
          onChange={(e) => setGameId(e.target.value || null)}
          aria-label="Choose a game"
        >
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

      {state === 'loading' && !gameId && <p className="muted center">Loading stats…</p>}
      {state === 'offline' && <p className="error center">Can’t reach the stats server — showing what’s on this phone.</p>}

      {s.rounds === 0 ? (
        state !== 'loading' && <p className="muted center empty">No rounds played yet. Start a game!</p>
      ) : (
        <>
          <div className="tiles">
            <Tile value={s.rounds} label="questions answered" />
            <Tile value={s.players} label="players" />
            {!gameId && <Tile value={playedGames.length} label="games" />}
            <Tile value={pct(s.reveals, s.rounds)} label="exposed by coin" />
          </div>

          {s.awards.length > 0 && (
            <section className="panel">
              <h3>🏆 Awards</h3>
              <div className="awards">
                {s.awards.map((a) => (
                  <div className="award" key={a.title}>
                    <span className="award-emoji">{a.emoji}</span>
                    <span className="award-title">{a.title}</span>
                    <strong className="award-name">{a.name}</strong>
                    <span className="award-detail">{a.detail}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="panel">
            <h3>👑 Most picked</h3>
            <p className="sub">How often each person was chosen as the answer</p>
            <Bars data={s.leaderboard.slice(0, gameId ? 30 : 12)} total={s.rounds} color="var(--accent)" />
          </section>

          <section className="panel">
            <h3>🎭 Category leaders</h3>
            <div className="cat-leaders">
              {s.byCategory
                .filter((c) => c.total > 0)
                .map((c) => {
                  const cat = categoryOf(c.category);
                  return (
                    <div className="cat-leader" key={c.category} style={{ background: cat.gradient }}>
                      <span>
                        {cat.emoji} {cat.name}
                      </span>
                      <strong>{c.top?.name}</strong>
                      <span className="small">
                        {c.top?.count} of {c.total} picks
                      </span>
                    </div>
                  );
                })}
            </div>
          </section>

          {s.fans.length > 0 && (
            <section className="panel">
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
            <section className="panel">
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
            <section className="panel">
              <h3>⏱️ Thinking time</h3>
              <p className="sub">Average seconds to make a pick (slowest first)</p>
              <Bars
                data={s.avgDecide.map((d) => ({ name: d.name, count: d.ms }))}
                color="var(--accent-2)"
                fmt={(v) => secs(v)}
              />
            </section>
          )}

          {s.selfPicks.length > 0 && (
            <section className="panel">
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

          <section className="panel">
            <h3>📜 Exposed answers</h3>
            <p className="sub">Rounds where the coin landed heads</p>
            <ul className="list log">
              {scopedPicks.filter((p) => p.revealed).length === 0 && <li className="muted">Every secret is still safe… for now.</li>}
              {scopedPicks
                .filter((p) => p.revealed)
                .slice(0, 15)
                .map((p) => (
                  <li key={p.game_id + p.round}>
                    <span>
                      <span className="small muted">{categoryOf(p.category).emoji} {p.question}</span>
                      <br />
                      <b>{p.asker}</b> picked <b>{p.picked}</b>
                    </span>
                  </li>
                ))}
            </ul>
          </section>

          {!gameId && (
            <section className="panel">
              <h3>🗂️ Questions by vibe</h3>
              <Bars
                data={CATEGORIES.map((c) => ({
                  name: `${c.emoji} ${c.name}`,
                  count: s.byCategory.find((b) => b.category === c.id)?.total ?? 0,
                })).sort((a, b) => b.count - a.count)}
                total={s.rounds}
                color="var(--accent-3)"
              />
            </section>
          )}
        </>
      )}

      <div className="stack bottom-actions">
        {onReplay && (
          <button className="btn primary big" onClick={onReplay}>
            🔁 Play again, same group
          </button>
        )}
        <button className="btn ghost" onClick={onHome}>
          Home
        </button>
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

/** Ranked horizontal bars: one series, one color, value labelled at the bar end. */
function Bars({ data, total, color, fmt }: { data: Count[]; total?: number; color: string; fmt?: (v: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="bars" role="table">
      {data.map((d) => {
        const label = fmt ? fmt(d.count) : String(d.count);
        const tip = `${d.name}: ${label}${total ? ` (${pct(d.count, total)})` : ''}`;
        return (
          <div className="bar-row" key={d.name} role="row" title={tip}>
            <span className="bar-name" role="cell">
              {d.name}
            </span>
            <span className="bar-track" role="cell">
              <span className="bar-fill" style={{ width: `${(d.count / max) * 100}%`, background: color }} />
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

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
