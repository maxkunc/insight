import { useEffect, useMemo, useState } from 'react';
import { fetchAllTime, type GameRow, type PickRow } from './db';
import type { Game } from './game';
import { CATEGORIES, QUESTIONS, categoryOf } from './questions';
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
        <button className="round-btn" onClick={onHome} aria-label="Domů">
          <Icon name="back" />
        </button>
        <span className="pill">{gameId ? 'Tato hra' : 'Celkově'}</span>
      </header>
      <h1 className="display">
        Koho
        <br />
        vybíráte?
      </h1>

      <div className="filters">
        <button className={`pill ${!gameId ? 'pill-on' : ''}`} onClick={() => setGameId(null)}>
          Celkově
        </button>
        <select className={`pill ${gameId ? 'pill-on' : ''}`} value={gameId ?? ''} onChange={(e) => setGameId(e.target.value || null)} aria-label="Vyber hru">
          <option value="">Vyber hru…</option>
          {localGame && !playedGames.some((g) => g.id === localGame.id) && (
            <option value={localGame.id}>Právě teď · {localGame.players.join(', ')}</option>
          )}
          {playedGames.map((g) => (
            <option key={g.id} value={g.id}>
              {fmtDate(g.created_at)} · {g.players.join(', ')}
            </option>
          ))}
        </select>
      </div>

      {state === 'loading' && !gameId && <p className="muted center">Načítám žebříček…</p>}
      {state === 'offline' && <p className="error center">Nepodařilo se spojit se serverem — zobrazuji data z tohoto telefonu.</p>}

      {s.rounds === 0 ? (
        state !== 'loading' && (
          <div className="empty">
            <Mascot shape="ghost" color="#FF8FC1" size={140} mood="worried" />
            <p>Zatím žádná odehraná kola. Vyber balíček a začni hrát!</p>
          </div>
        )
      ) : (
        <>
          <section className="podium" aria-label="První tři">
            <Podium entry={second} place={2} color="#C9A7FF" height={62} />
            <Podium entry={first} place={1} color="#FF4D8D" height={82} />
            <Podium entry={third} place={3} color="#FFB38A" height={48} />
          </section>

          {rest.length > 0 && (
            <section className="other-rank">
              <h2 className="display small-display">Další pořadí</h2>
              {rest.map((c, i) => (
                <div className="rank-row" key={c.name}>
                  <PlayerMascot name={c.name} size={40} />
                  <span className="rank-txt">
                    <span className="small muted">{i + 4}. místo</span>
                    <b>{c.name}</b>
                  </span>
                  <span className="rank-pts">{vyberu(c.count)}</span>
                </div>
              ))}
            </section>
          )}

          <div className="tiles">
            <Tile value={s.rounds} label="zodpovězených otázek" />
            <Tile value={s.players} label="hráčů" />
            {!gameId && <Tile value={playedGames.length} label="odehraných her" />}
            <Tile value={avgAll(scopedPicks)} label="průměrná doba výběru" />
          </div>

          {s.awards.length > 0 && (
            <section className="card">
              <h3>🏆 Ocenění</h3>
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
            <h3>👑 Nejčastěji vybíraní</h3>
            <p className="sub">Kolikrát byl kdo vybrán jako odpověď</p>
            <Bars data={s.leaderboard.slice(0, gameId ? 30 : 12)} total={s.rounds} />
          </section>

          {s.byCategory.some((c) => c.total > 0) && (
            <section className="card">
              <h3>🔥 Vítězové balíčků</h3>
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
                          {c.top?.count} z {vyberu(c.total)}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </section>
          )}

          {s.fans.length > 0 && (
            <section className="card">
              <h3>😍 Největší fanoušci</h3>
              <p className="sub">Kdo koho pořád vybírá</p>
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
              <h3>💞 Vzájemné výběry</h3>
              <p className="sub">Dvojice, které vybraly jedna druhou</p>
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
              <h3>⏱️ Doba přemýšlení</h3>
              <p className="sub">Průměrná doba výběru (od nejpomalejších)</p>
              <Bars data={s.avgDecide.map((d) => ({ name: d.name, count: d.ms }))} fmt={secs} />
            </section>
          )}

          {s.selfPicks.length > 0 && (
            <section className="card">
              <h3>🪞 Vybrali sami sebe</h3>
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
            <h3>📜 Historie odpovědí</h3>
            <p className="sub">Poslední odehraná kola</p>
            <ul className="list">
              {scopedPicks.length === 0 && <li className="muted">Zatím žádné odpovědi.</li>}
              {[...scopedPicks]
                .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '') || b.round - a.round)
                .slice(0, 15)
                .map((p) => (
                  <li key={p.game_id + p.round}>
                    <span>
                      <span className="small muted">
                        {categoryOf(p.category).emoji} {questionText(p)}
                      </span>
                      <br />
                      <b>{p.asker}</b> vybral/a <b>{p.picked}</b>
                    </span>
                  </li>
                ))}
            </ul>
          </section>

          {!gameId && (
            <section className="card">
              <h3>🗂️ Otázky podle balíčků</h3>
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
            Hrát znovu se stejnou partou <Icon name="play" />
          </button>
        )}
        <button className="btn-pink wide" onClick={onHome}>
          Zpět na úvod <Icon name="game" />
        </button>
      </div>
    </div>
  );
}

function Podium({ entry, place, color, height }: { entry?: Count; place: number; color: string; height: number }) {
  if (!entry) return <div className="podium-col" />;
  return (
    <div className="podium-col">
      <span className="podium-place">{place}. místo</span>
      <span className="podium-name">{entry.name}</span>
      <span className="podium-av">
        <PlayerMascot name={entry.name} size={place === 1 ? 64 : 52} mood={place === 1 ? 'happy' : 'smirk'} />
      </span>
      <div className="podium-block" style={{ background: color, height: `${height * 2.2}px` }}>
        {place === 1 && <Sparkle size={16} style={{ position: 'absolute', right: 10, top: 10 }} />}
        <span className="pts">{vyberu(entry.count).toUpperCase()}</span>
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

const vyberu = (n: number) => `${n} ${n === 1 ? 'výběr' : n >= 2 && n <= 4 ? 'výběry' : 'výběrů'}`;

/** Show the Czech wording of a question, even for rounds saved before the translation. */
const questionText = (p: PickRow) => QUESTIONS.find((q) => q.id === p.question_id)?.text ?? p.question;

function avgAll(picks: PickRow[]) {
  const t = picks.map((p) => p.decide_ms).filter((x): x is number => x != null);
  return t.length ? secs(t.reduce((a, b) => a + b, 0) / t.length) : '–';
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
}
