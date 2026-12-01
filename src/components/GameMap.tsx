"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import maplibregl, {
  type GeoJSONSource,
  type Map as MapLibreMap,
  type MapMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import * as turf from "@turf/turf";
import {
  HILLSHADE_LAYER_ID,
  HILLSHADE_PAINT,
  LIGHT_STYLE_URL,
  TERRAIN_SOURCE,
  TERRAIN_SOURCE_ID,
} from "@/lib/mapStyles";
import type { LonLat, QuizQuestion } from "@/lib/types";

interface GameMapProps {
  question: QuizQuestion | null;
  guessStart: LonLat | null;
  guessEnd: LonLat | null;
  onPick: (coord: LonLat) => void;
  revealed: boolean;
  directionHint?: {
    from: LonLat;
    bearingDeg: number;
    bearingLabel: string;
  } | null;
  interactive?: boolean;
  useTopoStyle?: boolean;
  onTopoStyleChange?: (on: boolean) => void;
  showTopoToggle?: boolean;
  topoToggleLabel?: string;
  showLineDistance?: boolean;
  onRegisterCapture?: (fn: (() => string | null) | null) => void;
  mapControls?: ReactNode;
  labels?: {
    clickStart: string;
    clickEnd: string;
    reclick: string;
  };
}

function lineFeature(a: LonLat, b: LonLat) {
  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "LineString" as const, coordinates: [a, b] },
  };
}

function pointFeature(c: LonLat, role: string, label?: string) {
  return {
    type: "Feature" as const,
    properties: { role, label: label ?? "" },
    geometry: { type: "Point" as const, coordinates: c },
  };
}

function arrowLine(from: LonLat, bearingDeg: number, lengthKm = 400) {
  const rad = (bearingDeg * Math.PI) / 180;
  const lat1 = (from[1] * Math.PI) / 180;
  const lon1 = (from[0] * Math.PI) / 180;
  const angDist = lengthKm / 6371;
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angDist) +
      Math.cos(lat1) * Math.sin(angDist) * Math.cos(rad)
  );
  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(rad) * Math.sin(angDist) * Math.cos(lat1),
      Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2)
    );
  const to: LonLat = [
    (((lon2 * 180) / Math.PI + 540) % 360) - 180,
    (lat2 * 180) / Math.PI,
  ];
  return lineFeature(from, to);
}

function emptyCollection() {
  return { type: "FeatureCollection" as const, features: [] };
}

function addGameLayers(map: MapLibreMap) {
  const ensureSource = (id: string) => {
    if (!map.getSource(id)) {
      map.addSource(id, {
        type: "geojson",
        data: emptyCollection(),
      });
    }
  };

  ensureSource("guess-line");
  ensureSource("guess-points");
  ensureSource("guess-label");
  ensureSource("answer-line");
  ensureSource("hint-arrow");

  const addIfMissing = (id: string, layer: maplibregl.AddLayerObject) => {
    if (!map.getLayer(id)) map.addLayer(layer);
  };

  // Previous look: orange guess / deep-green answer & hint
  addIfMissing("guess-line-layer", {
    id: "guess-line-layer",
    type: "line",
    source: "guess-line",
    paint: {
      "line-color": "#c2410c",
      "line-width": 3.5,
      "line-opacity": 0.95,
    },
  });

  addIfMissing("answer-line-layer", {
    id: "answer-line-layer",
    type: "line",
    source: "answer-line",
    paint: {
      "line-color": "#0b6b4f",
      "line-width": 4,
      "line-opacity": 0.95,
    },
  });

  addIfMissing("hint-arrow-layer", {
    id: "hint-arrow-layer",
    type: "line",
    source: "hint-arrow",
    paint: {
      "line-color": "#0b6b4f",
      "line-width": 3,
      "line-opacity": 0.8,
      "line-dasharray": [2, 1.5],
    },
  });

  addIfMissing("guess-points-layer", {
    id: "guess-points-layer",
    type: "circle",
    source: "guess-points",
    paint: {
      "circle-radius": 7,
      "circle-color": "#c2410c",
      "circle-stroke-width": 2,
      "circle-stroke-color": "#ffffff",
    },
  });

  addIfMissing("guess-label-layer", {
    id: "guess-label-layer",
    type: "symbol",
    source: "guess-label",
    layout: {
      "text-field": ["get", "label"],
      "text-size": 13,
      "text-offset": [1.1, 0],
      "text-anchor": "left",
      "text-allow-overlap": true,
      "text-ignore-placement": true,
    },
    paint: {
      "text-color": "#9a3412",
      "text-halo-color": "#ffffff",
      "text-halo-width": 2,
    },
  });
}

function setTopoOverlay(map: MapLibreMap, on: boolean) {
  if (on) {
    if (!map.getSource(TERRAIN_SOURCE_ID)) {
      map.addSource(TERRAIN_SOURCE_ID, TERRAIN_SOURCE);
    }
    if (!map.getLayer(HILLSHADE_LAYER_ID)) {
      const before = map.getLayer("guess-line-layer")
        ? "guess-line-layer"
        : undefined;
      map.addLayer(
        {
          id: HILLSHADE_LAYER_ID,
          type: "hillshade",
          source: TERRAIN_SOURCE_ID,
          paint: HILLSHADE_PAINT,
        },
        before
      );
    }
  } else if (map.getLayer(HILLSHADE_LAYER_ID)) {
    map.removeLayer(HILLSHADE_LAYER_ID);
  }
}

function setGuessGraphics(
  map: MapLibreMap,
  guessStart: LonLat | null,
  guessEnd: LonLat | null,
  cursor: LonLat | null,
  showLineDistance: boolean
) {
  const lineSrc = map.getSource("guess-line") as GeoJSONSource | undefined;
  const ptsSrc = map.getSource("guess-points") as GeoJSONSource | undefined;
  const labelSrc = map.getSource("guess-label") as GeoJSONSource | undefined;
  if (!lineSrc || !ptsSrc || !labelSrc) return;

  const points = [];
  if (guessStart) points.push(pointFeature(guessStart, "start"));
  if (guessEnd) points.push(pointFeature(guessEnd, "end"));
  ptsSrc.setData({ type: "FeatureCollection", features: points });

  const end = guessEnd ?? (guessStart ? cursor : null);

  if (guessStart && end) {
    lineSrc.setData(lineFeature(guessStart, end));
    if (showLineDistance) {
      const km = turf.distance(turf.point(guessStart), turf.point(end), {
        units: "kilometers",
      });
      // Label beside the moving end (or midpoint if both ends fixed)
      const labelAt = guessEnd
        ? (turf.midpoint(turf.point(guessStart), turf.point(end)).geometry
            .coordinates as LonLat)
        : end;
      labelSrc.setData({
        type: "FeatureCollection",
        features: [pointFeature(labelAt, "label", `${km.toFixed(0)} km`)],
      });
    } else {
      labelSrc.setData(emptyCollection());
    }
  } else {
    lineSrc.setData(emptyCollection());
    labelSrc.setData(emptyCollection());
  }
}

export default function GameMap({
  question,
  guessStart,
  guessEnd,
  onPick,
  revealed,
  directionHint,
  interactive = true,
  useTopoStyle = false,
  onTopoStyleChange,
  showTopoToggle = false,
  topoToggleLabel = "Topo",
  showLineDistance = false,
  onRegisterCapture,
  mapControls,
  labels = {
    clickStart: "Click start",
    clickEnd: "Click end",
    reclick: "Revise",
  },
}: GameMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const onPickRef = useRef(onPick);
  const interactiveRef = useRef(interactive);
  const guessStartRef = useRef(guessStart);
  const guessEndRef = useRef(guessEnd);
  const showLineDistanceRef = useRef(showLineDistance);
  const cursorRef = useRef<LonLat | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [layersEpoch, setLayersEpoch] = useState(0);

  onPickRef.current = onPick;
  interactiveRef.current = interactive;
  guessStartRef.current = guessStart;
  guessEndRef.current = guessEnd;
  showLineDistanceRef.current = showLineDistance;

  useEffect(() => {
    if (!onRegisterCapture) return;
    onRegisterCapture(() => {
      const map = mapRef.current;
      if (!map) return null;
      try {
        return map.getCanvas().toDataURL("image/png");
      } catch {
        return null;
      }
    });
    return () => onRegisterCapture(null);
  }, [onRegisterCapture, layersEpoch]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: LIGHT_STYLE_URL,
      center: [20, 20],
      zoom: 1.4,
      attributionControl: { compact: true },
      preserveDrawingBuffer: true,
    });

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: false,
        showZoom: true,
        visualizePitch: false,
      }),
      "top-right"
    );

    map.on("load", () => {
      addGameLayers(map);
      setMapLoaded(true);
      setLayersEpoch((n) => n + 1);
    });

    map.on("click", (e: MapMouseEvent) => {
      if (!interactiveRef.current) return;
      onPickRef.current([e.lngLat.lng, e.lngLat.lat]);
    });

    map.on("mousemove", (e: MapMouseEvent) => {
      const start = guessStartRef.current;
      const end = guessEndRef.current;
      if (!interactiveRef.current || !start || end) {
        cursorRef.current = null;
        return;
      }
      const cursor: LonLat = [e.lngLat.lng, e.lngLat.lat];
      cursorRef.current = cursor;
      setGuessGraphics(
        map,
        start,
        null,
        cursor,
        showLineDistanceRef.current
      );
    });

    map.getCanvas().style.cursor = interactive ? "crosshair" : "grab";
    mapRef.current = map;

    return () => {
      setMapLoaded(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Toggle hillshade overlay only — never setStyle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    try {
      setTopoOverlay(map, useTopoStyle);
    } catch {
      // ignore transient style-not-ready races
    }
  }, [useTopoStyle, mapLoaded, layersEpoch]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = interactive ? "crosshair" : "grab";
  }, [interactive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || layersEpoch === 0) return;
    setGuessGraphics(
      map,
      guessStart,
      guessEnd,
      cursorRef.current,
      showLineDistance
    );
  }, [guessStart, guessEnd, showLineDistance, layersEpoch]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || layersEpoch === 0) return;
    const src = map.getSource("answer-line") as GeoJSONSource | undefined;
    if (!src) return;

    if (revealed && question) {
      src.setData(lineFeature(question.start, question.end));
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend(question.start);
      bounds.extend(question.end);
      if (guessStart) bounds.extend(guessStart);
      if (guessEnd) bounds.extend(guessEnd);
      map.fitBounds(bounds, { padding: 80, maxZoom: 6, duration: 900 });
    } else {
      src.setData(emptyCollection());
    }
  }, [revealed, question, guessStart, guessEnd, layersEpoch]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || layersEpoch === 0) return;
    const src = map.getSource("hint-arrow") as GeoJSONSource | undefined;
    if (!src) return;

    if (directionHint && !revealed) {
      src.setData(arrowLine(directionHint.from, directionHint.bearingDeg));
    } else {
      src.setData(emptyCollection());
    }
  }, [directionHint, revealed, layersEpoch]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[28px] border border-outline-variant bg-surface">
      <div ref={containerRef} className="h-full w-full" />

      <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-on-surface-variant shadow-sm">
        {guessStart && guessEnd
          ? labels.reclick
          : guessStart
            ? labels.clickEnd
            : labels.clickStart}
      </div>

      {/* Below +/- zoom on the top-right */}
      {showTopoToggle && (
        <button
          type="button"
          role="switch"
          aria-checked={useTopoStyle}
          onClick={() => onTopoStyleChange?.(!useTopoStyle)}
          className="absolute right-3 top-[4.75rem] z-20 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-md"
        >
          <span
            className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
              useTopoStyle ? "bg-primary" : "bg-outline"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                useTopoStyle ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </span>
          {topoToggleLabel}
        </button>
      )}

      {mapControls && (
        <div className="absolute bottom-3 left-3 z-10 flex flex-wrap gap-2">
          {mapControls}
        </div>
      )}
    </div>
  );
}
