"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { generateRandomQuestion } from "@/lib/elevation";
import {
  getCompletedGames,
  incrementCompletedGames,
  saveHistoryEntry,
} from "@/lib/history";
import { evaluateGuess, MAX_TURNS } from "@/lib/scoring";
import { midpoint } from "@/lib/geo";
import type {
  GamePhase,
  GuessResult,
  LonLat,
  QuizQuestion,
} from "@/lib/types";

type GameContextValue = ReturnType<typeof useGameState>;

const GameContext = createContext<GameContextValue | null>(null);

function useGameState() {
  const [phase, setPhase] = useState<GamePhase>("loading");
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [turn, setTurn] = useState(1);
  const [unlockedHints, setUnlockedHints] = useState(0);
  const [guessStart, setGuessStart] = useState<LonLat | null>(null);
  const [guessEnd, setGuessEnd] = useState<LonLat | null>(null);
  /** Line that was actually submitted — direction hint only for this. */
  const [confirmedLine, setConfirmedLine] = useState<{
    start: LonLat;
    end: LonLat;
  } | null>(null);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [lastGuess, setLastGuess] = useState<GuessResult | null>(null);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("…");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [pendingNext, setPendingNext] = useState(false);
  const startedRef = useRef(false);
  const mapCaptureRef = useRef<(() => string | null) | null>(null);

  const resetGuessLine = () => {
    setGuessStart(null);
    setGuessEnd(null);
    setConfirmedLine(null);
  };

  const onProgress = useCallback((done: number, total: number) => {
    setProgress(total > 0 ? done / total : 0);
  }, []);

  const startWithQuestion = useCallback((q: QuizQuestion) => {
    setQuestion(q);
    setPhase("playing");
    setTurn(1);
    setUnlockedHints(0);
    setGuesses([]);
    setLastGuess(null);
    setFinalScore(null);
    resetGuessLine();
    setError(null);
    setProgress(1);
  }, []);

  const loadRandom = useCallback(async () => {
    setBusy(true);
    setPhase("loading");
    setError(null);
    setProgress(0);
    setBusyLabel("…");
    try {
      const q = await generateRandomQuestion((attempt, max) => {
        setBusyLabel(`${attempt}/${max}`);
        setProgress(0);
      }, onProgress);
      startWithQuestion(q);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
      setPhase("playing");
    } finally {
      setBusy(false);
    }
  }, [startWithQuestion, onProgress]);

  /** Start once for the whole app session (survives route changes). */
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void loadRandom();
  }, [loadRandom]);

  const requestNextGame = useCallback(() => {
    if (getCompletedGames() >= 1) {
      setPendingNext(true);
      setShowInterstitial(true);
      return;
    }
    void loadRandom();
  }, [loadRandom]);

  const continueAfterAd = useCallback(() => {
    setShowInterstitial(false);
    if (pendingNext) {
      setPendingNext(false);
      void loadRandom();
    }
  }, [pendingNext, loadRandom]);

  const pickOnMap = useCallback(
    (coord: LonLat) => {
      if (phase !== "playing" || busy) return;
      if (!guessStart || (guessStart && guessEnd)) {
        setGuessStart(coord);
        setGuessEnd(null);
        setConfirmedLine(null);
        return;
      }
      setGuessEnd(coord);
      setConfirmedLine(null);
    },
    [phase, busy, guessStart, guessEnd]
  );

  const clearLine = useCallback(() => {
    if (phase !== "playing") return;
    resetGuessLine();
  }, [phase]);

  const persistResult = useCallback(
    (score: number, q: QuizQuestion, gStart: LonLat, gEnd: LonLat) => {
      saveHistoryEntry({
        id: `${Date.now()}`,
        timestamp: Date.now(),
        score,
        start: q.start,
        end: q.end,
        guessStart: gStart,
        guessEnd: gEnd,
        lengthKm: q.profile.lengthKm,
        bearingLabel: q.profile.bearingLabel,
      });
      incrementCompletedGames();
    },
    []
  );

  const reveal = useCallback(
    (score: number) => {
      setPhase("revealed");
      setFinalScore(score);
      setUnlockedHints(3);
      if (question && guessStart && guessEnd) {
        persistResult(score, question, guessStart, guessEnd);
      }
    },
    [question, guessStart, guessEnd, persistResult]
  );

  const submitGuess = useCallback(async () => {
    if (!question || !guessStart || !guessEnd || phase !== "playing" || busy) {
      return;
    }
    setBusy(true);
    setProgress(0);
    try {
      const result = await evaluateGuess(
        question,
        guessStart,
        guessEnd,
        onProgress
      );
      setGuesses((g) => [...g, result]);
      setLastGuess(result);
      setConfirmedLine({ start: guessStart, end: guessEnd });
      setUnlockedHints((h) => Math.min(3, h + 1));

      if (result.withinTolerance || turn >= MAX_TURNS) {
        reveal(result.score);
        return;
      }
      setTurn((t) => t + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }, [
    question,
    guessStart,
    guessEnd,
    phase,
    busy,
    turn,
    reveal,
    onProgress,
  ]);

  const giveUp = useCallback(() => {
    if (!question || phase !== "playing") return;
    const score = lastGuess?.score ?? 0;
    setPhase("revealed");
    setFinalScore(score);
    setUnlockedHints(3);
    if (guessStart && guessEnd) {
      persistResult(score, question, guessStart, guessEnd);
    } else {
      incrementCompletedGames();
    }
  }, [question, phase, lastGuess, guessStart, guessEnd, persistResult]);

  const registerMapCapture = useCallback((fn: (() => string | null) | null) => {
    mapCaptureRef.current = fn;
  }, []);

  const captureMapImage = useCallback(() => mapCaptureRef.current?.() ?? null, []);

  // Only after a submitted guess, and only while that confirmed line is still shown
  const directionHint =
    lastGuess && phase === "playing" && confirmedLine
      ? {
          from: midpoint(confirmedLine.start, confirmedLine.end),
          bearingDeg: lastGuess.directionToCenter.bearingDeg,
          bearingLabel: lastGuess.directionToCenter.bearingLabel,
        }
      : null;

  return useMemo(
    () => ({
      phase,
      question,
      turn,
      maxTurns: MAX_TURNS,
      unlockedHints,
      guessStart,
      guessEnd,
      guesses,
      lastGuess,
      finalScore,
      busy,
      busyLabel,
      progress,
      error,
      directionHint,
      showInterstitial,
      loadRandom,
      requestNextGame,
      continueAfterAd,
      pickOnMap,
      clearLine,
      submitGuess,
      giveUp,
      registerMapCapture,
      captureMapImage,
    }),
    [
      phase,
      question,
      turn,
      unlockedHints,
      guessStart,
      guessEnd,
      guesses,
      lastGuess,
      finalScore,
      busy,
      busyLabel,
      progress,
      error,
      directionHint,
      showInterstitial,
      loadRandom,
      requestNextGame,
      continueAfterAd,
      pickOnMap,
      clearLine,
      submitGuess,
      giveUp,
      registerMapCapture,
      captureMapImage,
    ]
  );
}

export function GameProvider({ children }: { children: ReactNode }) {
  const value = useGameState();
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
