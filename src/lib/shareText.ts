import type { GuessResult } from "./types";

const TURN_NUMBERS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"] as const;
const ARROWS = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"] as const;

/** Convert bearing degrees (0–360) to one of 8 direction arrows. */
export function bearingToArrow(bearingDeg: number): string {
  const normalized = ((bearingDeg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return ARROWS[index];
}

/** Color tile from average endpoint error (km). */
export function errorToColorEmoji(avgErrorKm: number): string {
  if (avgErrorKm < 50) return "🟩";
  if (avgErrorKm < 300) return "🟨";
  if (avgErrorKm < 1000) return "🟧";
  return "🟥";
}

export function averageErrorKm(guess: GuessResult): number {
  return (guess.startErrorKm + guess.endErrorKm) / 2;
}

export function buildShareText(opts: {
  puzzleLabel: string;
  score: number;
  maxScore?: number;
  maxTurns?: number;
  guesses: GuessResult[];
  solved: boolean;
  playUrl: string;
}): string {
  const maxScore = opts.maxScore ?? 5000;
  const maxTurns = opts.maxTurns ?? 5;
  const turnsUsed = Math.max(1, opts.guesses.length);

  const lines: string[] = [
    `TopoGuessr #${opts.puzzleLabel} 🏔️`,
    `Score: ${opts.score.toLocaleString("en-US")} / ${maxScore.toLocaleString("en-US")} (${turnsUsed}/${maxTurns})`,
    "",
  ];

  opts.guesses.forEach((g, i) => {
    const avg = averageErrorKm(g);
    const color = errorToColorEmoji(avg);
    const arrow = bearingToArrow(g.directionToCenter.bearingDeg);
    const num = TURN_NUMBERS[i] ?? `${i + 1}.`;
    const solvedMark =
      opts.solved && i === opts.guesses.length - 1 ? " 🎯" : "";
    lines.push(
      `${num} ${color} ${Math.round(avg)}km ${arrow}${solvedMark}`
    );
  });

  if (opts.guesses.length === 0) {
    lines.push("🏳️ Gave up");
  }

  lines.push("", `Play: ${opts.playUrl}`);
  return lines.join("\n");
}

/** Spoiler-free short puzzle id from question id. */
export function puzzleLabelFromId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return String((hash % 9000) + 1000);
}
