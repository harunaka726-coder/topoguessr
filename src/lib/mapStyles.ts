/**
 * Label-free light basemap (Carto Positron).
 * Topo mode overlays Terrarium DEM hillshade — no country names,
 * no full style swap (lines stay, toggle always works).
 */
export const LIGHT_STYLE_URL =
  "https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json";

export const TERRAIN_SOURCE_ID = "topo-terrain";
export const HILLSHADE_LAYER_ID = "topo-hillshade";

export const TERRAIN_SOURCE = {
  type: "raster-dem" as const,
  tiles: ["/api/terrain/{z}/{x}/{y}"],
  encoding: "terrarium" as const,
  tileSize: 256,
  maxzoom: 15,
  attribution: "Terrain © AWS Open Data / Mapzen",
};

/** Yellow/green-tinted hillshade (classic topo feel without landcover tiles). */
export const HILLSHADE_PAINT = {
  "hillshade-exaggeration": 0.95,
  "hillshade-shadow-color": "#2e5a3c",
  "hillshade-highlight-color": "#ffe082",
  "hillshade-accent-color": "#66bb6a",
  "hillshade-illumination-direction": 315,
  "hillshade-illumination-anchor": "viewport" as const,
};
