export type LonLat = [number, number]; // [longitude, latitude]

export interface ElevationSample {
  distanceKm: number;
  elevationM: number;
  coordinate: LonLat;
}

export interface ElevationProfile {
  samples: ElevationSample[];
  lengthKm: number;
  bearingDeg: number;
  bearingLabel: string;
  maxElevationM: number;
  minElevationM: number;
  landRatio: number;
  waterRatio: number;
  reliefM: number;
  roughness: number;
}

export interface QuizLine {
  id: string;
  name: string;
  description: string;
  start: LonLat;
  end: LonLat;
  regionHint: string;
  hemisphereHint: string;
  latitudeBand: string;
  isPreset: boolean;
}

export interface QuizQuestion extends QuizLine {
  profile: ElevationProfile;
}

export interface GuessResult {
  startErrorKm: number;
  endErrorKm: number;
  bearingErrorDeg: number;
  score: number;
  withinTolerance: boolean;
  guessProfile: ElevationProfile;
  directionToCenter: {
    bearingDeg: number;
    bearingLabel: string;
    distanceKm: number;
  };
}

export type GamePhase = "loading" | "playing" | "revealed";

export interface GameState {
  phase: GamePhase;
  question: QuizQuestion | null;
  turn: number;
  maxTurns: number;
  guesses: GuessResult[];
  unlockedHints: number;
  error: string | null;
}
