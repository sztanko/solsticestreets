import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, escapeHtml } from "../scripts/common";
import { tintPaper } from "./paper";

type MapSite = {
  id: string; name: string; country: string; lat: number; lon: number; eventLabel: string; what: string; date: string;
  effect: string; conf: "established" | "debated" | "weak"; note?: string; src: string[];
};
const CONF = { established: "Well established", debated: "Debated", weak: "Popular claim" };

export function initSitesMap(el: HTMLElement, sites: MapSite[]) {
  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    center: [20, 28],
    zoom: 1.15,
    cooperativeGestures: true,
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  map.addControl(new maplibregl.FullscreenControl(), "top-right");
  map.on("load", () => {
    tintPaper(map);
    map.addSource("sites", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: sites.map((s, i) => ({ type: "Feature", properties: { i, conf: s.conf, name: s.name }, geometry: { type: "Point", coordinates: [s.lon, s.lat] } })),
      },
    });
    map.addLayer(
      {
        id: "sites",
        type: "circle",
        source: "sites",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 5.5, 6, 9],
          "circle-color": ["match", ["get", "conf"], "established", "#c2610f", "debated", "#f7f2e8", "#d8cfc0"],
          "circle-stroke-color": ["match", ["get", "conf"], "weak", "#9a8f80", "#a4520c"],
          "circle-stroke-width": ["match", ["get", "conf"], "debated", 2.2, 1.4],
        },
      },
      firstLabelLayer(map),
    );
    const popup = new maplibregl.Popup({ maxWidth: "320px", offset: 10 });
    const openSite = (i: number) => {
      const s = sites[i];
      popup
        .setLngLat([s.lon, s.lat])
        .setHTML(
          `<div class="cd-pop"><span class="cd-conf cd-conf-${s.conf}">${CONF[s.conf]}</span>
           <h4>${escapeHtml(s.name)}</h4><p class="cd-pop-meta">${escapeHtml(s.country)} · ${escapeHtml(s.date)}</p>
           <p class="cd-pop-ev">${escapeHtml(s.eventLabel)} — ${escapeHtml(s.what)}</p>
           <p>${escapeHtml(s.effect)}</p>${s.note ? `<p class="cd-pop-note">${escapeHtml(s.note)}</p>` : ""}
           <p>${s.src.map((u, n) => `<a href="${encodeURI(u)}" target="_blank" rel="noopener">Source${s.src.length > 1 ? ` ${n + 1}` : ""}</a>`).join(" · ")}</p></div>`,
        )
        .addTo(map);
    };
    map.on("click", "sites", (e) => openSite(e.features![0].properties.i));
    map.on("mouseenter", "sites", () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", "sites", () => (map.getCanvas().style.cursor = ""));
    // A shared link (or screenshot) can open a site's card: ?site=newgrange
    const want = new URLSearchParams(location.search).get("site");
    const i = sites.findIndex((s) => s.id === want);
    if (i >= 0) openSite(i);
  });
}
