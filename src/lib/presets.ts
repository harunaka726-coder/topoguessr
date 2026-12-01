import type { QuizLine } from "./types";

/** Kept for reference / future curated packs. Random mode is default. */
export const PRESET_LINES: QuizLine[] = [
  {
    id: "fuji",
    name: "Mount Fuji",
    description: "Across Mt. Fuji",
    start: [138.55, 35.05],
    end: [138.85, 35.55],
    regionHint: "region.random",
    hemisphereHint: "hemi.north",
    latitudeBand: "band.mid",
    isPreset: true,
  },
];

/** Major land bounding boxes [minLon, minLat, maxLon, maxLat] */
export const LAND_BBOXES: [number, number, number, number][] = [
  [-10, 35, 60, 70],
  [60, 10, 145, 55],
  [-18, -35, 50, 35],
  [-130, 25, -60, 60],
  [-80, -55, -35, 12],
  [112, -44, 154, -12],
  [125, 24, 146, 46],
  [95, -10, 140, 20],
];
