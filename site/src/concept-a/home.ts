import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, hoverPopup, escapeHtml } from "../scripts/common";
import { INDEX_RAMP } from "./theme";

type HomeCity = { k: string; n: string; c: string; i: number | null; x: number; y: number };

export function initHomeMap(el: HTMLElement, cities: HomeCity[]) {
  const base = el.dataset.base!;
  const mobile = window.matchMedia("(max-width: 720px)").matches;
  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    // Frame the inhabited world in whatever space the floating panels leave free.
    bounds: [
      [-125, -40],
      [150, 62],
    ],
    fitBoundsOptions: {
      padding: mobile ? { top: 290, bottom: 110, left: 6, right: 6 } : { top: 290, bottom: 30, left: 370, right: 30 },
    },
    attributionControl: { compact: true },
    renderWorldCopies: false,
  });
  // Phones pinch-zoom; the buttons would only crowd the bottom sheet.
  if (!mobile) map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

  // Compact attribution starts expanded; fold it so it doesn't cover the map.
  map.once("load", () => el.querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show"));

  map.on("load", () => {
    map.addSource("cities", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: cities.map((c) => ({
          type: "Feature",
          properties: { k: c.k, n: c.n, c: c.c, i: c.i ?? -1 },
          geometry: { type: "Point", coordinates: [c.x, c.y] },
        })),
      },
    });
    const index = ["get", "i"] as any;
    map.addLayer(
      {
        id: "cities",
        type: "circle",
        source: "cities",
        // Bigger, warmer dots are better aligned; draw them last so they sit on top.
        layout: { "circle-sort-key": index },
        paint: {
          "circle-color": ["case", ["<", index, 0], "#c9c5bf", ["interpolate", ["linear"], index, ...INDEX_RAMP]],
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            ["case", ["<", index, 0], 2, ["interpolate", ["linear"], index, 0.5, 2.5, 1, 3.5, 2, 7]],
            6,
            ["case", ["<", index, 0], 4, ["interpolate", ["linear"], index, 0.5, 5, 1, 7, 2, 13]],
          ],
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 1.2,
          "circle-opacity": 0.92,
        },
      },
      firstLabelLayer(map),
    );

    hoverPopup(map, "cities", (p) => {
      const idx = p.i >= 0 ? `<span class="pop-index">${Number(p.i).toFixed(2)}× chance</span>` : "";
      return `<strong>${escapeHtml(p.n)}</strong> <span class="pop-muted">${escapeHtml(p.c)}</span>${idx}`;
    });
    map.on("click", "cities", (e) => {
      const k = e.features?.[0]?.properties.k;
      if (k) window.location.href = `${base}concept-a/cities/${k}/`;
    });

    // Hovering a ranked city in the panel pulses it on the map.
    const ring = new maplibregl.Marker({ element: Object.assign(document.createElement("div"), { className: "pulse" }) });
    document.querySelectorAll<HTMLAnchorElement>(".rank-list a").forEach((a) => {
      const c = cities.find((x) => x.k === a.dataset.key);
      if (!c) return;
      a.addEventListener("mouseenter", () => ring.setLngLat([c.x, c.y]).addTo(map));
      a.addEventListener("mouseleave", () => ring.remove());
    });
  });

  document.querySelector("[data-open-about]")?.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelector<HTMLDetailsElement>(".explainer")!.open = true;
  });

  // On phones the ranking starts collapsed so the map is visible.
  const panel = document.querySelector<HTMLDetailsElement>(".rank-panel");
  if (panel && mobile) panel.open = false;
}
