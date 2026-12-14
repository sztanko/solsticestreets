import * as maplibregl from "maplibre-gl";
import { firstLabelLayer, hoverPopup, escapeHtml } from "../scripts/common";
import { tintPaper } from "./paper";

type Filter = "both" | "sunrise" | "sunset";
type Tab = "streets" | "sacred" | "lore";

const SUNRISE = { strong: "#c2610f", pale: "#efc48f" };
const SUNSET = { strong: "#9e2a24", pale: "#e3a39b" };
const colorBy = (c: { strong: string; pale: string }) => ["interpolate", ["linear"], ["get", "sun_diff"], 0, c.strong, 3, c.pale] as any;
// slope is the bearing folded into 0..180°; the sunrise axis is the one > 90°.
const KIND_FILTER: Record<Filter, any> = { both: null, sunrise: [">=", ["get", "slope"], 90], sunset: ["<", ["get", "slope"], 90] };

export function initCityTool(el: HTMLElement) {
  const mobile = matchMedia("(max-width: 760px)").matches;
  const panel = document.querySelector<HTMLElement>(".cd-panel")!;
  const params = new URLSearchParams(location.search);
  const padding = mobile
    ? { top: 20, bottom: Math.round(el.clientHeight * 0.45), left: 12, right: 12 }
    : { top: 30, bottom: 30, left: 30, right: 30 };

  const map = new maplibregl.Map({
    container: el,
    style: el.dataset.style!,
    bounds: JSON.parse(el.dataset.bounds!),
    fitBoundsOptions: { padding },
    cooperativeGestures: true,
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
  map.addControl(new maplibregl.FullscreenControl(), "top-left");
  map.once("load", () => el.querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show"));

  const fetchJson = (url: string) => (url ? fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(r.status))) : Promise.resolve(null));
  const streets = fetchJson(el.dataset.streets!);
  const sacred = fetchJson(el.dataset.sacred || "");

  let filter: Filter = "both";
  let selected: string | null = null;
  let tab: Tab = "streets";
  let selectedPlace = -1;

  const has = (id: string) => !!map.getLayer(id);
  const applyStreets = () => {
    if (!has("streets")) return;
    const kind = KIND_FILTER[filter];
    map.setFilter("streets", kind);
    const sel = ["==", ["get", "name"], selected ?? "\u0000"];
    map.setFilter("street-halo", sel as any);
    map.setFilter("street-sel", sel as any);
    const dim = tab === "sacred" ? 0.22 : selected ? 0.35 : 1;
    map.setPaintProperty("streets", "line-opacity", dim);
  };
  const applySacred = () => {
    if (!has("sacred-fill")) return;
    const show = tab === "sacred" ? "visible" : "none";
    for (const id of ["sacred-cem", "sacred-cem-line", "sacred-grave", "sacred-dot", "sacred-fill", "sacred-line", "sacred-ray", "sacred-site", "sacred-sel"]) map.setLayoutProperty(id, "visibility", show);
    map.setFilter("sacred-sel", ["==", ["get", "i"], selectedPlace] as any);
  };

  map.on("load", async () => {
    tintPaper(map);
    const before = firstLabelLayer(map);
    try {
      const data = await streets;
      map.addSource("streets", { type: "geojson", data });
      const width = ["interpolate", ["linear"], ["zoom"], 9, 1.6, 13, 3, 17, 7] as any;
      map.addLayer({ id: "streets", type: "line", source: "streets", layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["case", ["<", ["get", "slope"], 90], colorBy(SUNSET), colorBy(SUNRISE)], "line-width": width } }, before);
      map.addLayer({ id: "street-halo", type: "line", source: "streets", layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2a241c", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 6, 17, 16], "line-opacity": 0.8 } });
      map.addLayer({ id: "street-sel", type: "line", source: "streets", layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["case", ["<", ["get", "slope"], 90], SUNSET.strong, SUNRISE.strong], "line-width": ["interpolate", ["linear"], ["zoom"], 10, 3, 17, 9] } });
      hoverPopup(map, "streets", (p) => {
        const kind = p.slope < 90 ? "Faces the midwinter sunset" : "Faces the midwinter sunrise";
        const name = p.name ? `<strong>${escapeHtml(p.name)}</strong><br>` : "";
        return `${name}${kind}<br>${Number(p.sun_diff).toFixed(1)}° off · ${Math.round(p.length)} m`;
      });
      map.on("click", "streets", (e) => {
        const name = e.features?.[0]?.properties.name;
        if (name && tab === "streets") selectStreet(name, false);
      });
    } catch (err) {
      panel.querySelector('[data-panel="streets"]')?.insertAdjacentHTML("afterbegin", `<p class="cd-error">Could not load streets (${err}).</p>`);
    }

    const sac = await sacred.catch(() => null);
    if (sac) {
      map.addSource("sacred", { type: "geojson", data: sac });
      const isRole = (r: string) => ["==", ["get", "role"], r] as any;
      const tone = ["case", ["get", "sol"], ["match", ["get", "which"], "winter", SUNRISE.strong, SUNSET.strong], ["get", "arc"], "#6d5f4f", "#a99c8a"] as any;
      // Overview: one dot per building (solstice-facing ones larger, drawn on top); outlines from street zoom.
      map.addLayer({ id: "sacred-dot", type: "circle", source: "sacred", filter: isRole("point"), maxzoom: 15,
        layout: { "circle-sort-key": ["case", ["get", "sol"], 2, ["get", "arc"], 1, 0] },
        paint: {
          "circle-color": tone,
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, ["case", ["get", "sol"], 4.5, 2], 14, ["case", ["get", "sol"], 8, 4]],
          "circle-stroke-color": "#fffdf8",
          "circle-stroke-width": ["case", ["get", "sol"], 1.5, 0.5],
          "circle-opacity": ["case", ["get", "sol"], 1, 0.6],
        } });
      map.addLayer({ id: "sacred-fill", type: "fill", source: "sacred", filter: isRole("outline"), minzoom: 14, paint: { "fill-color": tone, "fill-opacity": 0.55 } });
      map.addLayer({ id: "sacred-line", type: "line", source: "sacred", filter: isRole("outline"), paint: { "line-color": tone, "line-width": 1 } });
      map.addLayer({ id: "sacred-ray", type: "line", source: "sacred", filter: isRole("ray"), minzoom: 12,
        paint: { "line-color": tone, "line-width": ["case", ["get", "sol"], 2.4, 1.2], "line-dasharray": [2, 1.5], "line-opacity": ["case", ["get", "sol"], 0.95, 0.6] } });
      // Cemeteries: pale hatched plots; mapped graves as short strokes along each grave's axis.
      map.addLayer({ id: "sacred-cem", type: "fill", source: "sacred", filter: isRole("cem-outline"),
        paint: { "fill-color": "#8a9a7b", "fill-opacity": 0.18, "fill-outline-color": "#6f7f61" } }, "sacred-dot");
      map.addLayer({ id: "sacred-cem-line", type: "line", source: "sacred", filter: isRole("cem-outline"),
        paint: { "line-color": "#6f7f61", "line-width": 1, "line-dasharray": [3, 2] } });
      map.addLayer({ id: "sacred-grave", type: "line", source: "sacred", filter: isRole("grave"), minzoom: 15,
        paint: { "line-color": "#4f5a45", "line-width": ["interpolate", ["linear"], ["zoom"], 15, 0.8, 18, 2.5] } });
      // Archaeological sites crowd the city-wide view (Rome has hundreds): show them from street zoom.
      map.addLayer({ id: "sacred-site", type: "circle", source: "sacred", filter: isRole("site"), minzoom: 12.5,
        paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 2.5, 15, 6], "circle-color": "#f7f2e8", "circle-stroke-color": "#5d5447", "circle-stroke-width": 1.5 } });
      map.addLayer({ id: "sacred-sel", type: "line", source: "sacred", filter: ["==", ["get", "i"], -1] as any,
        paint: { "line-color": "#2a241c", "line-width": 3 } });
      hoverPopup(map, "sacred-fill", (p) => {
        const what = p.sol ? `Faces the ${p.which === "winter" ? "midwinter" : "midsummer"} sunrise` : p.arc ? `Sunrise lines up on ${escapeHtml(p.days)}` : "Faces outside the sun's range";
        return `<strong>${escapeHtml(p.name ?? "Unnamed place of worship")}</strong><br>${what}<br>axis ${Number(p.bearing).toFixed(0)}°`;
      });
      hoverPopup(map, "sacred-dot", (p) => `<strong>${escapeHtml(p.name ?? "Unnamed place of worship")}</strong><br>${p.sol ? `Faces the ${p.which === "winter" ? "midwinter" : "midsummer"} sunrise` : p.arc ? `Sunrise lines up on ${escapeHtml(p.days)}` : "Faces outside the sun's range"}`);
      hoverPopup(map, "sacred-cem", (p) => `<strong>${escapeHtml(p.name ?? "Cemetery")}</strong><br>plot outline ${Number(p.bearing).toFixed(0)}° <span class="cd-muted">(weak evidence)</span>`);
      hoverPopup(map, "sacred-site", (p) => `<strong>${escapeHtml(p.name)}</strong>${p.period ? `<br>${escapeHtml(p.period)}` : ""}`);
    }
    applyStreets();
    applySacred();

    const f = params.get("filter") as Filter | null;
    if (f && f in KIND_FILTER) setFilter(f);
    const st = params.get("street");
    if (st) selectStreet(st, true, false);
    // ?place=<id> opens the sacred tab on one building (stable id: centroid to ~1 m, see placeId()).
    const place = params.get("place");
    if (place && tabs.some((b) => b.dataset.tab === "sacred")) {
      setTab("sacred");
      const pb = panel.querySelector<HTMLButtonElement>(`[data-panel="sacred"] button[data-pid="${CSS.escape(place)}"]`);
      if (pb) {
        selectPlace(pb, false);
        pb.scrollIntoView({ block: "nearest" });
      } else {
        // Not in the shortlist: find it in the full data and zoom there.
        const data = (await sacred) as { features: { properties: { pid?: string; i: number; role: string }; geometry: { coordinates: [number, number] } }[] } | null;
        const ft = data?.features.find((x) => (x.properties.role === "point" || x.properties.role === "cem-point") && x.properties.pid === place);
        if (ft) {
          selectedPlace = ft.properties.i;
          applySacred();
          map.jumpTo({ center: ft.geometry.coordinates, zoom: 17, padding });
        }
      }
    }
  });

  // ---- tabs ----
  const tabs = [...panel.querySelectorAll<HTMLButtonElement>("[role=tab]")];
  const panes = [...panel.querySelectorAll<HTMLElement>("[data-panel]")];
  const setTab = (t: Tab) => {
    tab = t;
    tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
    panes.forEach((p) => (p.hidden = p.dataset.panel !== t));
    applyStreets();
    applySacred();
    const u = new URL(location.href);
    t === "streets" ? u.searchParams.delete("tab") : u.searchParams.set("tab", t);
    history.replaceState(null, "", u);
  };
  tabs.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab as Tab)));
  const want = params.get("tab") as Tab | null;
  if ((want === "sacred" || want === "lore") && tabs.some((b) => b.dataset.tab === want)) setTab(want);

  // ---- streets list + filter ----
  const streetBtns = [...panel.querySelectorAll<HTMLButtonElement>('[data-list="streets"] button')];
  const selectStreet = (name: string, fly: boolean, animate = true) => {
    selected = selected === name && animate ? null : name;
    streetBtns.forEach((b) => b.setAttribute("aria-current", String(b.dataset.name === selected)));
    applyStreets();
    const btn = streetBtns.find((b) => b.dataset.name === selected);
    if (btn && fly) {
      const [x0, y0, x1, y1] = JSON.parse(btn.dataset.bbox!);
      map.fitBounds([x0, y0, x1, y1], { padding, maxZoom: 16.5, duration: animate ? 1200 : 0 });
    }
  };
  streetBtns.forEach((b) => b.addEventListener("click", () => selectStreet(b.dataset.name!, true)));
  const seg = [...panel.querySelectorAll<HTMLButtonElement>(".cd-seg button")];
  const setFilter = (f: Filter) => {
    filter = f;
    seg.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.filter === f)));
    applyStreets();
  };
  seg.forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter as Filter)));

  // ---- sacred list: fly to the building ----
  const selectPlace = (b: HTMLButtonElement, animate = true) => {
    selectedPlace = b.dataset.i ? Number(b.dataset.i) : -1;
    panel.querySelectorAll('[data-panel="sacred"] button').forEach((x) => x.setAttribute("aria-current", String(x === b)));
    applySacred();
    const opts = { center: JSON.parse(b.dataset.lnglat!), zoom: b.dataset.zoom ? Number(b.dataset.zoom) : 17, padding };
    animate ? map.flyTo({ ...opts, duration: 1300 }) : map.jumpTo(opts);
  };
  panel.querySelectorAll<HTMLButtonElement>('[data-panel="sacred"] button[data-lnglat]').forEach((b) => b.addEventListener("click", () => selectPlace(b)));

  // Mobile: the handle toggles the sheet between peek and expanded.
  panel.querySelector(".cd-handle")?.addEventListener("click", () => panel.classList.toggle("expanded"));
}
