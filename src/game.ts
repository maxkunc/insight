import type { PickRow } from './db';
import { buildDeck, type CategoryId, type Question } from './questions';

export interface Game {
  id: string;
  players: string[];
  categories: CategoryId[];
  deck: Question[];
  deckIndex: number;
  round: number; // 1-based, the round being played
  turn: number; // index into players
  picks: PickRow[];
  startedAt: string;
}

export type Phase = 'pass' | 'pick' | 'reveal';

const KEY = 'insight.game';

export function newGame(players: string[], categories: CategoryId[]): Game {
  return {
    id: crypto.randomUUID(),
    players,
    categories,
    deck: buildDeck(categories),
    deckIndex: 0,
    round: 1,
    turn: Math.floor(Math.random() * players.length),
    picks: [],
    startedAt: new Date().toISOString(),
  };
}

export function currentQuestion(g: Game): Question {
  return g.deck[g.deckIndex % g.deck.length];
}

/** Move to the next question; reshuffle once the deck runs out. */
export function nextQuestion(g: Game): Game {
  const deckIndex = g.deckIndex + 1;
  if (deckIndex >= g.deck.length) return { ...g, deck: buildDeck(g.categories), deckIndex: 0 };
  return { ...g, deckIndex };
}

export function saveLocal(g: Game | null, phase: Phase) {
  if (g) localStorage.setItem(KEY, JSON.stringify({ g, phase }));
  else localStorage.removeItem(KEY);
}

export function loadLocal(): { g: Game; phase: Phase } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v?.g?.id ? v : null;
  } catch {
    return null;
  }
}

const LAST_PLAYERS = 'insight.players';
export const loadPlayers = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(LAST_PLAYERS) || '[]');
  } catch {
    return [];
  }
};
export const savePlayers = (p: string[]) => localStorage.setItem(LAST_PLAYERS, JSON.stringify(p));
