import {
  bearingDeg,
  bearingDelta,
  bearingToCompass,
  distanceKm,
  midpoint,
} from "./geo";
import {
  buildElevationProfile,
  type ProgressCallback,
} from "./elevation";
import type { GuessResult, LonLat, QuizQuestion } from "./types";

const MAX_SCORE = 5000;
const MAX_TURNS = 5;

/**
 * Tolerance: each endpoint must be within max(25 km, 8% of line length).
 */
export function endpointToleranceKm(lengthKm: number): number {
  return Math.max(25, lengthKm * 0.08);
}

/**
 * Score 0–5000 from endpoint errors and bearing error.
 * Exponential decay so close guesses score high.
 */
export function computeScore(
  startErrorKm: number,
  endErrorKm: number,
  bearingErrorDeg: number,
  lengthKm: number
): number {
  const scale = Math.max(50, lengthKm * 0.25);
  const startFactor = Math.exp(-startErrorKm / scale);
  const endFactor = Math.exp(-endErrorKm / scale);
  const bearingFactor = Math.exp(-bearingErrorDeg / 45);
  const raw = MAX_SCORE * startFactor * endFactor * bearingFactor;
  return Math.round(Math.max(0, Math.min(MAX_SCORE, raw)));
}

export async function evaluateGuess(
  question: QuizQuestion,
  guessStart: LonLat,
  guessEnd: LonLat,
  onProgress?: ProgressCallback
): Promise<GuessResult> {
  const startErrorKm = distanceKm(guessStart, question.start);
  const endErrorKm = distanceKm(guessEnd, question.end);
  // Also consider reversed orientation (user may swap ends)
  const startErrorSwapped = distanceKm(guessStart, question.end);
  const endErrorSwapped = distanceKm(guessEnd, question.start);
  const useSwapped =
    startErrorSwapped + endErrorSwapped < startErrorKm + endErrorKm;

  const effectiveStartError = useSwapped ? startErrorSwapped : startErrorKm;
  const effectiveEndError = useSwapped ? endErrorSwapped : endErrorKm;

  const trueBearing = question.profile.bearingDeg;
  const guessBearing = bearingDeg(guessStart, guessEnd);
  const bearingError = bearingDelta(trueBearing, guessBearing);

  const score = computeScore(
    effectiveStartError,
    effectiveEndError,
    bearingError,
    question.profile.lengthKm
  );

  const tol = endpointToleranceKm(question.profile.lengthKm);
  const withinTolerance =
    effectiveStartError <= tol && effectiveEndError <= tol;

  const guessProfile = await buildElevationProfile(
    guessStart,
    guessEnd,
    undefined,
    onProgress
  );

  const trueMid = midpoint(question.start, question.end);
  const guessMid = midpoint(guessStart, guessEnd);
  const dirBearing = bearingDeg(guessMid, trueMid);

  return {
    startErrorKm: effectiveStartError,
    endErrorKm: effectiveEndError,
    bearingErrorDeg: bearingError,
    score,
    withinTolerance,
    guessProfile,
    directionToCenter: {
      bearingDeg: dirBearing,
      bearingLabel: bearingToCompass(dirBearing),
      distanceKm: distanceKm(guessMid, trueMid),
    },
  };
}

export { MAX_SCORE, MAX_TURNS };
