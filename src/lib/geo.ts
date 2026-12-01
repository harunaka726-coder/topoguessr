import * as turf from "@turf/turf";
import type { LonLat } from "./types";

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

/** Normalize bearing to 0–360 */
export function normalizeBearing(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Convert bearing degrees to compass label (e.g. SW) */
export function bearingToCompass(deg: number): string {
  const normalized = normalizeBearing(deg);
  const index = Math.round(normalized / 45) % 8;
  return CARDINALS[index];
}

/** Direction label for a line: start compass → end compass */
export function lineBearingLabel(start: LonLat, end: LonLat): string {
  const bearing = turf.bearing(turf.point(start), turf.point(end));
  const forward = bearingToCompass(bearing);
  const reverse = bearingToCompass(bearing + 180);
  return `${reverse} → ${forward}`;
}

export function distanceKm(a: LonLat, b: LonLat): number {
  return turf.distance(turf.point(a), turf.point(b), { units: "kilometers" });
}

export function bearingDeg(a: LonLat, b: LonLat): number {
  return normalizeBearing(turf.bearing(turf.point(a), turf.point(b)));
}

/** Absolute angular difference in degrees (0–180) */
export function bearingDelta(a: number, b: number): number {
  const diff = Math.abs(normalizeBearing(a) - normalizeBearing(b));
  return Math.min(diff, 360 - diff);
}

export function midpoint(a: LonLat, b: LonLat): LonLat {
  const mid = turf.midpoint(turf.point(a), turf.point(b));
  return mid.geometry.coordinates as LonLat;
}

/** Sample N points along great-circle (geodesic) line from start to end */
export function sampleLinePoints(
  start: LonLat,
  end: LonLat,
  segments = 100
): LonLat[] {
  const line = turf.lineString([start, end]);
  const length = turf.length(line, { units: "kilometers" });
  const points: LonLat[] = [];

  for (let i = 0; i <= segments; i++) {
    const dist = (length * i) / segments;
    const pt = turf.along(line, dist, { units: "kilometers" });
    points.push(pt.geometry.coordinates as LonLat);
  }

  return points;
}

/** Destination point given start, distance (km), and bearing */
export function destination(
  start: LonLat,
  distanceKilometers: number,
  bearing: number
): LonLat {
  const pt = turf.destination(turf.point(start), distanceKilometers, bearing, {
    units: "kilometers",
  });
  return pt.geometry.coordinates as LonLat;
}

/** i18n keys: band.tropical | band.subtropical | band.mid | band.high | band.polar */
export function latitudeBand(lat: number): string {
  const abs = Math.abs(lat);
  if (abs < 23.5) return "band.tropical";
  if (abs < 35) return "band.subtropical";
  if (abs < 55) return "band.mid";
  if (abs < 66.5) return "band.high";
  return "band.polar";
}

/** i18n keys: hemi.equator | hemi.north | hemi.south */
export function hemisphereHint(lat: number): string {
  if (Math.abs(lat) < 5) return "hemi.equator";
  return lat >= 0 ? "hemi.north" : "hemi.south";
}

/** Roughness: mean absolute elevation change per sample step */
export function computeRoughness(elevations: number[]): number {
  if (elevations.length < 2) return 0;
  let sum = 0;
  for (let i = 1; i < elevations.length; i++) {
    sum += Math.abs(elevations[i] - elevations[i - 1]);
  }
  return sum / (elevations.length - 1);
}
