import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './config';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
});

export interface GameRow {
  id: string;
  created_at: string;
  finished_at: string | null;
  players: string[];
  categories: string[];
}

export interface PickRow {
  game_id: string;
  round: number;
  question_id: string;
  question: string;
  category: string;
  asker: string;
  picked: string;
  revealed: boolean;
  decide_ms: number | null;
  created_at?: string;
}

// Writes go through a small queue in localStorage so a flaky connection at a party never loses a round.
type Job =
  | { kind: 'game'; row: Omit<GameRow, 'created_at' | 'finished_at'> }
  | { kind: 'pick'; row: PickRow }
  | { kind: 'reveal'; game_id: string; round: number }
  | { kind: 'finish'; game_id: string; at: string };

const QUEUE_KEY = 'insight.queue';
let flushing = false;

function readQueue(): Job[] {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}
function writeQueue(q: Job[]) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
}

/** true = sent (or permanently rejected and dropped); false = network trouble, retry later */
async function run(job: Job): Promise<boolean> {
  let error: { code?: string; message: string } | null = null;
  if (job.kind === 'game') ({ error } = await supabase.from('games').insert(job.row));
  if (job.kind === 'pick') ({ error } = await supabase.from('picks').insert(job.row));
  if (job.kind === 'reveal')
    ({ error } = await supabase.from('picks').update({ revealed: true }).eq('game_id', job.game_id).eq('round', job.round));
  if (job.kind === 'finish')
    ({ error } = await supabase.from('games').update({ finished_at: job.at }).eq('id', job.game_id).is('finished_at', null));
  if (!error) return true;
  // A database/API error code means the server answered: retrying won't help, so drop the job
  // (23505 = already stored after a retried timeout). No code means the request never got through.
  if (error.code) {
    if (error.code !== '23505') console.warn('Supabase rejected', job.kind, error);
    return true;
  }
  return false;
}

export async function flush(): Promise<void> {
  if (flushing) return;
  flushing = true;
  try {
    let q = readQueue();
    while (q.length) {
      if (!(await run(q[0]))) break;
      q = readQueue().slice(1);
      writeQueue(q);
    }
  } catch (e) {
    console.warn('Supabase sync pending:', e);
  } finally {
    flushing = false;
  }
}

function enqueue(job: Job) {
  writeQueue([...readQueue(), job]);
  void flush();
}

export const pendingCount = () => readQueue().length;

export const recordGame = (row: Omit<GameRow, 'created_at' | 'finished_at'>) => enqueue({ kind: 'game', row });
export const recordPick = (row: PickRow) => enqueue({ kind: 'pick', row });
export const recordReveal = (game_id: string, round: number) => enqueue({ kind: 'reveal', game_id, round });
export const recordFinish = (game_id: string) => enqueue({ kind: 'finish', game_id, at: new Date().toISOString() });

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => void flush());
  setInterval(() => void flush(), 15000);
}

export async function fetchAllTime(): Promise<{ games: GameRow[]; picks: PickRow[] }> {
  await flush();
  const [g, p] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: false }).limit(1000),
    supabase.from('picks').select('*').order('created_at', { ascending: false }).limit(10000),
  ]);
  if (g.error) throw g.error;
  if (p.error) throw p.error;
  return { games: g.data as GameRow[], picks: p.data as PickRow[] };
}
