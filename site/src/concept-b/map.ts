import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, hoverPopup, escapeHtml } from "../scripts/common";

// Same encoding as the rose: sunrise = amber, sunset = brick. Paler = further
// from perfect alignment (up to the 3° cut-off).
const SUNRISE = ["#c2610f", "#efc48f"];
const SUNSET = ["#9e2a24", "#e3a39b"];
const colorBy = ([aligned, off]: string[]) =>
  ["interpolate", ["linear"], ["get", "sun_diff"], 0, aligned, 3, off] as any;

// Warm the neutral Positron basemap towards the page's paper tone.
const PAPER: Record<string, string> = {
  background: "#f3eee3",
  landuse_residential: "#eee8dc",
  park: "#e7e5d6",
  landcover_wood: "#e1e0d0",
  building: "#e8e1d3",
  water: "#cfd6d5",
};

export function initCityMap(el: HTMLElement) {
  const loading = document.getElementById("cb-loading");
  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    bounds: JSON.parse(el.dataset.bounds!),
    fitBoundsOptions: { padding: 24 },
    cooperativeGestures: true,
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  const streets = fetch(el.dataset.streets!).then((r) => {
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  });

  map.on("load", async () => {
    for (const [id, color] of Object.entries(PAPER)) {
      const layer = map.getLayer(id);
      if (!layer) continue;
      map.setPaintProperty(id, layer.type === "background" ? "background-color" : "fill-color", color);
    }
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
          "line-width": ["interpolate", ["linear"], ["zoom"], 9, 1.8, 13, 3.2, 17, 7],
        },
      },
      firstLabelLayer(map),
    );
    loading?.remove();
    hoverPopup(map, "streets", (p) => {
      const kind = p.slope < 90 ? "Faces the midwinter sunset" : "Faces the midwinter sunrise";
      const name = p.name ? `<strong>${escapeHtml(p.name)}</strong><br>` : "";
      return `${name}${kind}<br>${Number(p.sun_diff).toFixed(1)}° off · ${Math.round(p.length)} m`;
    });
  });

  for (const btn of document.querySelectorAll<HTMLButtonElement>(".cb-fly")) {
    btn.addEventListener("click", () => {
      const [x0, y0, x1, y1] = JSON.parse(btn.dataset.bounds!);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      map.fitBounds([x0, y0, x1, y1], { padding: 80, maxZoom: 17, duration: 1600 });
    });
  }
}
