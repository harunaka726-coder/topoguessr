import {
  bearingDeg,
  computeRoughness,
  destination,
  distanceKm,
  hemisphereHint,
  latitudeBand,
  lineBearingLabel,
  sampleLinePoints,
} from "./geo";
import { LAND_BBOXES, PRESET_LINES } from "./presets";
import type {
  ElevationProfile,
  ElevationSample,
  LonLat,
  QuizLine,
  QuizQuestion,
} from "./types";

/** AWS Open Data Terrain Tiles (Terrarium) via same-origin rewrite */
const TILE_URL = (z: number, x: number, y: number) =>
  `/api/terrain/${z}/${x}/${y}`;

const SAMPLE_SEGMENTS = 40;
const MIN_RELIEF_M = 300;
const MIN_LAND_RATIO = 0.5;
const MAX_RANDOM_ATTEMPTS = 18;
const TILE_CONCURRENCY = 24;

type TileKey = `${number}/${number}/${number}`;

interface DecodedTile {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

const tileCache = new Map<TileKey, Promise<DecodedTile>>();

export type ProgressCallback = (done: number, total: number) => void;

function lon2tileX(lon: number, zoom: number): number {
  return ((lon + 180) / 360) * 2 ** zoom;
}

function lat2tileY(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    2 ** zoom
  );
}

function wrapTileX(x: number, zoom: number): number {
  const n = 2 ** zoom;
  return ((Math.floor(x) % n) + n) % n;
}

function terrariumToElevation(r: number, g: number, b: number): number {
  return r * 256 + g + b / 256 - 32768;
}

/** Prefer coarser tiles for speed (fewer unique tile fetches). */
function zoomForLength(lengthKm: number): number {
  if (lengthKm < 120) return 9;
  if (lengthKm < 400) return 8;
  return 7;
}

async function loadTile(
  z: number,
  x: number,
  y: number
): Promise<DecodedTile> {
  const key: TileKey = `${z}/${x}/${y}`;
  const cached = tileCache.get(key);
  if (cached) return cached;

  const promise = (async () => {
    const res = await fetch(TILE_URL(z, x, y));
    if (!res.ok) {
      throw new Error(`Terrain tile fetch failed: ${z}/${x}/${y} (${res.status})`);
    }
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return {
      width: imageData.width,
      height: imageData.height,
      data: imageData.data,
    };
  })();

  tileCache.set(key, promise);
  try {
    return await promise;
  } catch (err) {
    tileCache.delete(key);
    throw err;
  }
}

function tileCoordsForPoint(
  lon: number,
  lat: number,
  zoom: number
): { key: TileKey; fx: number; fy: number; tileX: number; tileY: number } {
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const fx = lon2tileX(lon, zoom);
  const fy = lat2tileY(clampedLat, zoom);
  const tileX = wrapTileX(fx, zoom);
  const tileY = Math.min(2 ** zoom - 1, Math.max(0, Math.floor(fy)));
  return { key: `${zoom}/${tileX}/${tileY}`, fx, fy, tileX, tileY };
}

async function prefetchTiles(
  keys: { z: number; x: number; y: number }[],
  onProgress?: ProgressCallback
): Promise<void> {
  let done = 0;
  const total = keys.length;
  onProgress?.(0, Math.max(total, 1));

  for (let i = 0; i < keys.length; i += TILE_CONCURRENCY) {
    const batch = keys.slice(i, i + TILE_CONCURRENCY);
    await Promise.all(
      batch.map(async ({ z, x, y }) => {
        await loadTile(z, x, y);
        done += 1;
        onProgress?.(done, total);
      })
    );
  }
}

function elevationFromTile(
  tile: DecodedTile,
  fx: number,
  fy: number
): number {
  const px = Math.min(
    tile.width - 1,
    Math.max(0, Math.floor((fx - Math.floor(fx)) * tile.width))
  );
  const py = Math.min(
    tile.height - 1,
    Math.max(0, Math.floor((fy - Math.floor(fy)) * tile.height))
  );
  const idx = (py * tile.width + px) * 4;
  return terrariumToElevation(
    tile.data[idx],
    tile.data[idx + 1],
    tile.data[idx + 2]
  );
}

/** Sample elevation (meters) at a lon/lat using Terrarium tiles */
export async function getElevationAt(
  lon: number,
  lat: number,
  zoom = 10
): Promise<number> {
  const { key, fx, fy, tileX, tileY } = tileCoordsForPoint(lon, lat, zoom);
  const z = Number(key.split("/")[0]);
  const tile = await loadTile(z, tileX, tileY);
  return elevationFromTile(tile, fx, fy);
}

/** Build elevation profile for a line (start → end) */
export async function buildElevationProfile(
  start: LonLat,
  end: LonLat,
  segments = SAMPLE_SEGMENTS,
  onProgress?: ProgressCallback
): Promise<ElevationProfile> {
  const lengthKm = distanceKm(start, end);
  const bearing = bearingDeg(start, end);
  const zoom = zoomForLength(lengthKm);
  const points = sampleLinePoints(start, end, segments);

  const unique = new Map<TileKey, { z: number; x: number; y: number }>();
  const pointMeta = points.map(([lon, lat]) => {
    const meta = tileCoordsForPoint(lon, lat, zoom);
    unique.set(meta.key, { z: zoom, x: meta.tileX, y: meta.tileY });
    return meta;
  });

  await prefetchTiles([...unique.values()], onProgress);

  const elevations = await Promise.all(
    pointMeta.map(async (meta) => {
      const tile = await loadTile(zoom, meta.tileX, meta.tileY);
      return elevationFromTile(tile, meta.fx, meta.fy);
    })
  );

  const samples: ElevationSample[] = points.map((coordinate, i) => ({
    distanceKm: (lengthKm * i) / segments,
    elevationM: elevations[i],
    coordinate,
  }));

  const maxElevationM = Math.max(...elevations);
  const minElevationM = Math.min(...elevations);
  const landCount = elevations.filter((e) => e > 0).length;
  const waterCount = elevations.filter((e) => e <= 0).length;

  return {
    samples,
    lengthKm,
    bearingDeg: bearing,
    bearingLabel: lineBearingLabel(start, end),
    maxElevationM,
    minElevationM,
    landRatio: landCount / elevations.length,
    waterRatio: waterCount / elevations.length,
    reliefM: maxElevationM - minElevationM,
    roughness: computeRoughness(elevations),
  };
}

function passesQualityFilter(profile: ElevationProfile): boolean {
  return profile.reliefM >= MIN_RELIEF_M && profile.landRatio >= MIN_LAND_RATIO;
}

async function enrichLine(
  line: QuizLine,
  onProgress?: ProgressCallback
): Promise<QuizQuestion> {
  const profile = await buildElevationProfile(line.start, line.end, SAMPLE_SEGMENTS, onProgress);
  return { ...line, profile };
}

export async function loadPresetQuestions(): Promise<QuizQuestion[]> {
  const results: QuizQuestion[] = [];
  for (const line of PRESET_LINES) {
    results.push(await enrichLine(line));
  }
  return results;
}

export async function loadPresetById(
  id: string,
  onProgress?: ProgressCallback
): Promise<QuizQuestion> {
  const line = PRESET_LINES.find((p) => p.id === id);
  if (!line) throw new Error(`Unknown preset: ${id}`);
  return enrichLine(line, onProgress);
}

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickRandomBBox(): [number, number, number, number] {
  return LAND_BBOXES[Math.floor(Math.random() * LAND_BBOXES.length)];
}

export async function generateRandomQuestion(
  onAttempt?: (attempt: number, max: number) => void,
  onProgress?: ProgressCallback
): Promise<QuizQuestion> {
  for (let attempt = 1; attempt <= MAX_RANDOM_ATTEMPTS; attempt++) {
    onAttempt?.(attempt, MAX_RANDOM_ATTEMPTS);
    const [minLon, minLat, maxLon, maxLat] = pickRandomBBox();
    const start: LonLat = [
      randomInRange(minLon, maxLon),
      randomInRange(minLat, maxLat),
    ];
    // Prefer shorter lines → fewer tiles → faster loads
    const distance = randomInRange(120, 900);
    const bearing = randomInRange(0, 360);
    const end = destination(start, distance, bearing);

    if (Math.abs(end[1]) > 72) continue;

    try {
      const profile = await buildElevationProfile(
        start,
        end,
        SAMPLE_SEGMENTS,
        onProgress
      );
      if (!passesQualityFilter(profile)) continue;

      const midLat = (start[1] + end[1]) / 2;
      const line: QuizLine = {
        id: `random-${Date.now()}-${attempt}`,
        name: "ランダム地形",
        description: "世界の陸地から自動生成された断面",
        start,
        end,
        regionHint: "region.random",
        hemisphereHint: hemisphereHint(midLat),
        latitudeBand: latitudeBand(midLat),
        isPreset: false,
      };
      return { ...line, profile };
    } catch {
      continue;
    }
  }

  throw new Error(
    `品質条件を満たすランダム問題を ${MAX_RANDOM_ATTEMPTS} 回以内に生成できませんでした。再試行してください。`
  );
}

export { PRESET_LINES, MIN_RELIEF_M, MIN_LAND_RATIO };
