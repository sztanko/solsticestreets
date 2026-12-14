import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, hoverPopup, escapeHtml } from "./common";

// slope is the street's bearing folded into 0..180°. The December-solstice
// sunrise axis runs SE-NW (> 90°), the sunset axis NE-SW (< 90°).
const SUNRISE = ["#f28e00", "#fbd59c"]; // aligned, 3° off
const SUNSET = ["#d62728", "#f3b3b3"];

const colorBy = ([aligned, off]: string[]) =>
  ["interpolate", ["linear"], ["get", "sun_diff"], 0, aligned, 3, off] as any;

export function initCityMap(el: HTMLElement) {
  const loading = document.getElementById("loading");
  // On a phone the open panel would cover half the map; start it collapsed.
  const panel = document.querySelector<HTMLDetailsElement>("details.panel");
  if (panel && window.matchMedia("(max-width: 600px)").matches) panel.open = false;
  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    bounds: JSON.parse(el.dataset.bounds!),
    fitBoundsOptions: { padding: 20 },
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  const streets = fetch(el.dataset.streets!).then((r) => {
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  });

  map.on("load", async () => {
    try {
      map.addSource("streets", { type: "geojson", data: await streets });
    } catch (err) {
      if (loading) loading.textContent = `Could not load streets: ${err}`;
      return;
    }
    map.addLayer(
      {
        id: "streets",
        type: "line",
        source: "streets",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["<", ["get", "slope"], 90], colorBy(SUNSET), colorBy(SUNRISE)],
          "line-width": ["interpolate", ["linear"], ["zoom"], 9, 1.2, 13, 2.5, 17, 6],
        },
      },
      firstLabelLayer(map),
    );
    loading?.remove();

    hoverPopup(map, "streets", (p) => {
      const diff = `${Number(p.sun_diff).toFixed(1)}° from perfect alignment`;
      const kind = p.slope < 90 ? "sunset" : "sunrise";
      const name = p.name ? `<strong>${escapeHtml(p.name)}</strong><br>` : "";
      return `${name}${kind}, ${diff}<br><span class="muted">${Math.round(p.length)} m</span>`;
    });
  });
}
