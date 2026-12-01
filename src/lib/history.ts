import type { LonLat } from "./types";

const STORAGE_KEY = "topoguessr_history_v1";
const GAMES_KEY = "topoguessr_games_completed";

export interface HistoryEntry {
  id: string;
  timestamp: number;
  score: number;
  start: LonLat;
  end: LonLat;
  guessStart: LonLat;
  guessEnd: LonLat;
  lengthKm: number;
  bearingLabel: string;
}

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry: HistoryEntry): void {
  const list = loadHistory();
  list.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 100)));
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getHistoryById(id: string): HistoryEntry | null {
  return loadHistory().find((e) => e.id === id) ?? null;
}

export function historyStats(entries: HistoryEntry[]) {
  if (entries.length === 0) {
    return { count: 0, average: 0, best: 0 };
  }
  const sum = entries.reduce((a, e) => a + e.score, 0);
  return {
    count: entries.length,
    average: Math.round(sum / entries.length),
    best: Math.max(...entries.map((e) => e.score)),
  };
}

export function getCompletedGames(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(GAMES_KEY) || "0");
}

export function incrementCompletedGames(): number {
  const next = getCompletedGames() + 1;
  localStorage.setItem(GAMES_KEY, String(next));
  return next;
}
