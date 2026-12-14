import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, hoverPopup, escapeHtml } from "../scripts/common";
import { SUNRISE, SUNSET } from "./theme";

type Filter = "both" | "sunrise" | "sunset";

const colorBy = (c: { strong: string; pale: string }) =>
  ["interpolate", ["linear"], ["get", "sun_diff"], 0, c.strong, 3, c.pale] as any;

// slope is the bearing folded into 0..180°; the sunrise axis is the one > 90°.
const KIND_FILTER: Record<Filter, any> = {
  both: null,
  sunrise: [">=", ["get", "slope"], 90],
  sunset: ["<", ["get", "slope"], 90],
};

export function initCityMap(el: HTMLElement) {
  const mobile = window.matchMedia("(max-width: 720px)").matches;
  const sheet = document.querySelector<HTMLElement>(".sheet")!;
  // Keep the city clear of the sidebar (desktop) or bottom sheet (mobile).
  const padding = mobile
    ? { top: 70, bottom: Math.round(window.innerHeight * 0.42), left: 16, right: 16 }
    : { top: 80, bottom: 30, left: 30, right: sheet.offsetWidth + 40 };

  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    bounds: JSON.parse(el.dataset.bounds!),
    fitBoundsOptions: { padding },
    attributionControl: false,
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), mobile ? "top-right" : "bottom-left");
  // Attribution goes where the sidebar/sheet can't cover it.
  map.addControl(new maplibregl.AttributionControl({ compact: true }), mobile ? "top-right" : "bottom-left");

  const streets = fetch(el.dataset.streets!).then((r) => {
    if (!r.ok) throw new Error(`${r.status}`);
    return r.json();
  });

  let filter: Filter = "both";
  let selected: string | null = null;

  const applyFilters = () => {
    const kind = KIND_FILTER[filter];
    map.setFilter("streets", kind);
    map.setFilter("streets-casing", kind);
    const sel = ["==", ["get", "name"], selected ?? "\u0000"];
    map.setFilter("selected-halo", sel as any);
    map.setFilter("selected", sel as any);
    // Dim everything else while a street is selected.
    map.setPaintProperty("streets", "line-opacity", selected ? 0.35 : 1);
  };

  // Compact attribution starts expanded; fold it so it doesn't cover the map.
  map.once("load", () => el.querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show"));

  map.on("load", async () => {
    let data;
    try {
      data = await streets;
    } catch (err) {
      sheet.querySelector(".streets h2")?.insertAdjacentHTML("afterend", `<p class="error">Could not load streets (${err}).</p>`);
      return;
    }
    const before = firstLabelLayer(map);
    map.addSource("streets", { type: "geojson", data });
    const width = ["interpolate", ["linear"], ["zoom"], 9, 1.4, 13, 2.8, 17, 7] as any;
    map.addLayer(
      {
        id: "streets-casing",
        type: "line",
        source: "streets",
        minzoom: 12,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#ffffff", "line-width": ["interpolate", ["linear"], ["zoom"], 12, 4, 17, 10] },
      },
      before,
    );
    map.addLayer(
      {
        id: "streets",
        type: "line",
        source: "streets",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["<", ["get", "slope"], 90], colorBy(SUNSET), colorBy(SUNRISE)],
          "line-width": width,
        },
      },
      before,
    );
    map.addLayer({
      id: "selected-halo",
      type: "line",
      source: "streets",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#1d1b19", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 6, 17, 16], "line-opacity": 0.85 },
    });
    map.addLayer({
      id: "selected",
      type: "line",
      source: "streets",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": ["case", ["<", ["get", "slope"], 90], SUNSET.strong, SUNRISE.strong],
        "line-width": ["interpolate", ["linear"], ["zoom"], 10, 3, 17, 9],
      },
    });
    applyFilters();

    hoverPopup(map, "streets", (p) => {
      const kind = p.slope < 90 ? "sunset" : "sunrise";
      const name = p.name ? `<strong>${escapeHtml(p.name)}</strong>` : `<strong>Unnamed ${escapeHtml(p.type ?? "street")}</strong>`;
      return `${name}<span class="pop-row"><span class="dot ${kind}"></span>${kind === "sunrise" ? "Sunrise" : "Sunset"} · ${Number(p.sun_diff).toFixed(1)}° off · ${Math.round(p.length)} m</span>`;
    });
    map.on("click", "streets", (e) => {
      const name = e.features?.[0]?.properties.name;
      if (name) select(name, false);
    });

    const preset = new URLSearchParams(location.search);
    const f = preset.get("filter") as Filter | null;
    if (f && f in KIND_FILTER) setFilter(f);
    const st = preset.get("street");
    if (st) select(st, true, false);
  });

  // ---- sidebar wiring ----
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(".street-list button")];
  const select = (name: string, fly: boolean, animate = true) => {
    selected = selected === name && animate ? null : name;
    buttons.forEach((b) => b.setAttribute("aria-current", String(b.dataset.name === selected)));
    if (map.getLayer("streets")) applyFilters();
    const btn = buttons.find((b) => b.dataset.name === selected);
    if (btn && fly) {
      const [x0, y0, x1, y1] = JSON.parse(btn.dataset.bbox!);
      map.fitBounds([x0, y0, x1, y1], { padding, maxZoom: 16.5, duration: animate ? 1200 : 0 });
    }
    if (btn && !fly) btn.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  buttons.forEach((b) => b.addEventListener("click", () => select(b.dataset.name!, true)));

  const seg = [...document.querySelectorAll<HTMLButtonElement>(".segmented button")];
  const setFilter = (f: Filter) => {
    filter = f;
    seg.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.filter === f)));
    if (map.getLayer("streets")) applyFilters();
  };
  seg.forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter as Filter)));

  // Mobile bottom sheet: the handle toggles between peek and expanded.
  document.querySelector(".sheet-handle")?.addEventListener("click", () => sheet.classList.toggle("expanded"));
}
