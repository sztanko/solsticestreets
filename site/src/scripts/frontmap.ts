import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, hoverPopup, escapeHtml } from "./common";

type MapCity = { k: string; n: string; bb: [[number, number], [number, number]] };

function toGeoJSON(cities: MapCity[]) {
  return {
    type: "FeatureCollection" as const,
    features: cities.map(({ k, n, bb: [[w, s], [e, nn]] }) => ({
      type: "Feature" as const,
      properties: { k, n },
      geometry: {
        type: "Polygon" as const,
        coordinates: [[[w, s], [e, s], [e, nn], [w, nn], [w, s]]],
      },
    })),
  };
}

function centres(cities: MapCity[]) {
  return {
    type: "FeatureCollection" as const,
    features: cities.map(({ k, n, bb: [[w, s], [e, nn]] }) => ({
      type: "Feature" as const,
      properties: { k, n },
      geometry: { type: "Point" as const, coordinates: [(w + e) / 2, (s + nn) / 2] },
    })),
  };
}

const COLOR = "#e0570f";

export function initFrontMap(el: HTMLElement, cities: MapCity[]) {
  const base = el.dataset.base!;
  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    center: [10, 30],
    zoom: 1.2,
    // The map sits in a scrolling page: don't hijack the scroll wheel.
    cooperativeGestures: true,
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  map.on("load", () => {
    const before = firstLabelLayer(map);
    map.addSource("boxes", { type: "geojson", data: toGeoJSON(cities) });
    map.addSource("dots", { type: "geojson", data: centres(cities) });
    map.addLayer(
      {
        id: "boxes",
        type: "fill",
        source: "boxes",
        minzoom: 5,
        paint: { "fill-color": COLOR, "fill-opacity": 0.12, "fill-outline-color": COLOR },
      },
      before,
    );
    map.addLayer({
      id: "dots",
      type: "circle",
      source: "dots",
      maxzoom: 5,
      paint: {
        "circle-color": COLOR,
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 2.5, 5, 6],
        "circle-stroke-color": "#fff",
        "circle-stroke-width": 1,
        "circle-opacity": 0.85,
      },
    });

    for (const layer of ["boxes", "dots"]) {
      hoverPopup(map, layer, (p) => escapeHtml(p.n));
      map.on("click", layer, (e) => {
        const k = e.features?.[0]?.properties.k;
        if (k) window.location.href = `${base}cities/${k}/`;
      });
    }
  });
}
