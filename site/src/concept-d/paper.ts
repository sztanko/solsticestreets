import type * as maplibregl from "maplibre-gl";

// Warm the neutral Positron basemap towards the page's paper tone (concept B's palette).
const PAPER: Record<string, string> = {
  background: "#f3eee3",
  landuse_residential: "#eee8dc",
  park: "#e7e5d6",
  landcover_wood: "#e1e0d0",
  building: "#e8e1d3",
  water: "#cfd6d5",
};

export function tintPaper(map: maplibregl.Map) {
  for (const [id, color] of Object.entries(PAPER)) {
    const layer = map.getLayer(id);
    if (!layer) continue;
    map.setPaintProperty(id, layer.type === "background" ? "background-color" : "fill-color", color);
  }
}
