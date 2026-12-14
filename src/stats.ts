import type { PickRow } from './db';
import { CATEGORIES, type CategoryId } from './questions';

const key = (n: string) => n.trim().toLowerCase();

export interface Count {
  name: string;
  count: number;
}

export interface Award {
  emoji: string;
  title: string;
  name: string;
  detail: string;
}

export interface Stats {
  rounds: number;
  players: number;
  leaderboard: Count[]; // most picked
  pickers: Count[]; // turns taken
  fans: { from: string; to: string; count: number }[];
  mutuals: { a: string; b: string; count: number }[];
  selfPicks: Count[];
  reveals: number;
  byCategory: { category: CategoryId; top: Count | null; total: number }[];
  avgDecide: { name: string; ms: number }[]; // slowest first
  variety: { name: string; distinct: number; turns: number }[];
  awards: Award[];
}

function tally(items: string[], display: Map<string, string>): Count[] {
  const m = new Map<string, number>();
  for (const it of items) m.set(key(it), (m.get(key(it)) ?? 0) + 1);
  return [...m.entries()]
    .map(([k, count]) => ({ name: display.get(k) ?? k, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function computeStats(picks: PickRow[], roster: string[] = []): Stats {
  // Keep the most recent spelling of each name for display.
  const display = new Map<string, string>();
  for (const n of roster) display.set(key(n), n.trim());
  for (const p of [...picks].reverse()) {
    if (!display.has(key(p.asker))) display.set(key(p.asker), p.asker.trim());
    if (!display.has(key(p.picked))) display.set(key(p.picked), p.picked.trim());
  }
  const d = (n: string) => display.get(key(n)) ?? n;

  const leaderboard = tally(picks.map((p) => p.picked), display);
  // Players from the roster who were never picked still belong on the board.
  for (const n of roster) if (!leaderboard.some((c) => key(c.name) === key(n))) leaderboard.push({ name: n, count: 0 });

  const pickers = tally(picks.map((p) => p.asker), display);

  const pair = new Map<string, number>();
  for (const p of picks) if (key(p.asker) !== key(p.picked)) {
    const k = `${key(p.asker)}→${key(p.picked)}`;
    pair.set(k, (pair.get(k) ?? 0) + 1);
  }
  const fans = [...pair.entries()]
    .map(([k, count]) => {
      const [from, to] = k.split('→');
      return { from: d(from), to: d(to), count };
    })
    .sort((a, b) => b.count - a.count);

  const mutuals: Stats['mutuals'] = [];
  const seen = new Set<string>();
  for (const [k, c] of pair) {
    const [a, b] = k.split('→');
    const back = pair.get(`${b}→${a}`);
    const id = [a, b].sort().join('|');
    if (back && !seen.has(id)) {
      seen.add(id);
      mutuals.push({ a: d(a), b: d(b), count: Math.min(c, back) });
    }
  }
  mutuals.sort((x, y) => y.count - x.count);

  const selfPicks = tally(picks.filter((p) => key(p.asker) === key(p.picked)).map((p) => p.asker), display);

  const byCategory = CATEGORIES.map((c) => {
    const inCat = picks.filter((p) => p.category === c.id);
    return { category: c.id, top: tally(inCat.map((p) => p.picked), display)[0] ?? null, total: inCat.length };
  });

  const times = new Map<string, number[]>();
  for (const p of picks) if (p.decide_ms != null) {
    const arr = times.get(key(p.asker)) ?? [];
    arr.push(p.decide_ms);
    times.set(key(p.asker), arr);
  }
  const avgDecide = [...times.entries()]
    .map(([k, arr]) => ({ name: d(k), ms: arr.reduce((s, x) => s + x, 0) / arr.length }))
    .sort((a, b) => b.ms - a.ms);

  const variety = pickers
    .map((pk) => {
      const mine = picks.filter((p) => key(p.asker) === key(pk.name));
      return { name: pk.name, distinct: new Set(mine.map((p) => key(p.picked))).size, turns: mine.length };
    })
    .sort((a, b) => b.distinct / b.turns - a.distinct / a.turns);

  const awards: Award[] = [];
  const top = leaderboard[0];
  if (top && top.count > 0)
    awards.push({ emoji: '👑', title: 'Most Wanted', name: top.name, detail: `picked ${top.count}× (${pct(top.count, picks.length)})` });
  const low = [...leaderboard].reverse()[0];
  if (low && leaderboard.length > 2 && low.count < (top?.count ?? 0))
    awards.push({ emoji: '🫥', title: 'Under the Radar', name: low.name, detail: low.count === 0 ? 'never picked once' : `only picked ${low.count}×` });
  if (fans[0] && fans[0].count > 1)
    awards.push({ emoji: '😍', title: 'Biggest Fan', name: fans[0].from, detail: `picked ${fans[0].to} ${fans[0].count}×` });
  if (mutuals[0])
    awards.push({ emoji: '💞', title: 'Soulmates', name: `${mutuals[0].a} & ${mutuals[0].b}`, detail: 'they keep picking each other' });
  if (selfPicks[0])
    awards.push({ emoji: '🪞', title: 'Main Character', name: selfPicks[0].name, detail: `picked themselves ${selfPicks[0].count}×` });
  if (avgDecide.length > 1) {
    const slow = avgDecide[0];
    const fast = avgDecide[avgDecide.length - 1];
    awards.push({ emoji: '🐢', title: 'Overthinker', name: slow.name, detail: `${secs(slow.ms)} per pick on average` });
    awards.push({ emoji: '⚡', title: 'No Hesitation', name: fast.name, detail: `${secs(fast.ms)} per pick on average` });
  }
  const titles: Record<CategoryId, [string, string]> = {
    funny: ['🤡', 'Class Clown'],
    squad: ['🛡️', 'The Rock'],
    chaos: ['😈', 'Agent of Chaos'],
    spicy: ['🌶️', 'Spice Lord'],
    deep: ['🕯️', 'Old Soul'],
  };
  for (const c of byCategory)
    if (c.top && c.top.count > 1)
      awards.push({ emoji: titles[c.category][0], title: titles[c.category][1], name: c.top.name, detail: `top pick in ${c.category} (${c.top.count}×)` });
  const loyal = variety.length > 1 ? variety[variety.length - 1] : null;
  if (loyal && loyal.turns >= 3 && loyal.distinct <= Math.ceil(loyal.turns / 2))
    awards.push({ emoji: '🎯', title: 'One-Track Mind', name: loyal.name, detail: `only ${loyal.distinct} different people in ${loyal.turns} picks` });

  return {
    rounds: picks.length,
    players: new Set([...picks.flatMap((p) => [key(p.asker), key(p.picked)]), ...roster.map(key)]).size,
    leaderboard,
    pickers,
    fans,
    mutuals,
    selfPicks,
    reveals: picks.filter((p) => p.revealed).length,
    byCategory,
    avgDecide,
    variety,
    awards,
  };
}

export const pct = (n: number, total: number) => (total ? `${Math.round((n / total) * 100)}%` : '0%');
export const secs = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
