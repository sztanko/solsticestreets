// Build-time facts for Concept D, combining concept A's ranked street groups
// (with the 100 km ranking floor) and concept B's headline counts.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { loadCities, loadStats, type City } from "../lib/cities";
import { alignmentIndex, cityDetail as streetGroups, sunBearings, MIN_TOTAL_M } from "../concept-a/metrics";
import { cityDetail as headlineDetail } from "../concept-b/data";
import { SITES, type Site } from "./data/sites";
import { TRADITIONS, type Tradition } from "./data/traditions";
import { haversineKm } from "./sun";
import { TOLERANCE as TOL } from "../concept-b/data";

export { compass, fmtKm } from "../concept-a/metrics";
export { fmtInt, fmtDiff, TOLERANCE } from "../concept-b/data";
export { MIN_TOTAL_M };
/** Shortest street segment the pipeline keeps (python/run.py DEFAULT_MIN_LENGTH). */
export const MIN_SEGMENT_M = 100;
/** Contact for corrections and stories. */
export const CONTACT = "sztanko+solsticestreets@gmail.com";

export type DCity = City & {
  lat: number;
  lon: number;
  hasData: boolean;
  totalKm: number;
  index: number | null; // null below the 100 km floor or without data
  sunrise: number | null;
  sunset: number | null; // real (unfolded) sunset bearing, 180..360
};

let all: DCity[] | undefined;
export function cities(): DCity[] {
  all ??= loadCities().map((c) => {
    const s = loadStats(c.key);
    const sun = sunBearings(s);
    const totalM = s.street_histogram.reduce((a, b) => a + b, 0);
    return {
      ...c,
      lat: (c.bb[0][1] + c.bb[1][1]) / 2,
      lon: (c.bb[0][0] + c.bb[1][0]) / 2,
      hasData: s.sun_azimuths.length === 2 && totalM > 0,
      totalKm: totalM / 1000,
      index: alignmentIndex(s),
      sunrise: sun?.sunrise ?? null,
      sunset: sun?.sunset ?? null,
    };
  });
  return all;
}

/** Cities that can be ranked (enough street data), best first. */
export function ranked(): DCity[] {
  return cities()
    .filter((c) => c.index != null)
    .sort((a, b) => b.index! - a.index!);
}

export function cityFacts(key: string) {
  return { groups: streetGroups(key), head: headlineDetail(key) };
}

// ---- old & sacred places (computed by python/sacred.py; mockup: London, Valletta) ----
export type SacredPlace = {
  name: string | null;
  kind: string;
  religion: string | null;
  denomination: string | null;
  lon: number;
  lat: number;
  bearing: number;
  length: number;
  solstice: boolean;
  which: "winter" | "summer" | null;
  equinox: boolean;
  sunrise_days: string[];
  wikipedia: string | null;
  wikidata: string | null;
  built: string | null;
  heritage: string | null;
  outline: { type: "Polygon"; coordinates: number[][][] };
};
export type SacredSite = { name: string; kind: string; lon: number; lat: number; wikipedia: string | null; period: string | null };
export type SacredCemetery = {
  name?: string; religion?: string; denomination?: string; lon: number; lat: number;
  length: number; area_m2?: number; bearing: number; solstice: boolean; which?: "winter" | "summer";
  equinox: boolean; sunrise_days: string[]; wikipedia?: string; wikidata?: string; heritage?: string;
  start_date?: string; axis_meaningful?: boolean;
  graves?: { n: number; mean_bearing: number; solstice_share: number; east_share: number };
  outline?: { type: "Polygon"; coordinates: number[][][] };
};
/** One mapped grave: its axis, and the index of the cemetery it lies in. */
export type SacredGrave = { lon: number; lat: number; length: number; bearing: number; cemetery?: number };
export type Sacred = {
  summary: { buildings: number; named: number; solstice: number; equinox: number; in_solar_arc: number; winter_sunrise: number; summer_sunrise: number };
  places: SacredPlace[];
  sites: SacredSite[];
  cemeteries?: SacredCemetery[];
  graves?: SacredGrave[];
};

/** Share of randomly oriented axes expected within TOLERANCE of the two solstice lines, and of due east. */
export const chance = () => ({ solstice: (4 * TOL) / 180, east: (2 * TOL) / 180 });

/** Places of worship that face a solstice sunrise / due east, against chance. */
export function worshipShares(s: Sacred) {
  const w = s.places.filter((p) => p.kind === "worship");
  const n = w.length || 1;
  return { n: w.length, solstice: w.filter((p) => p.solstice).length / n, east: w.filter((p) => p.equinox).length / n, ...{ chance: chance() } };
}

/**
 * Dominant frame of a set of grave axes, folded modulo 90° (graves are laid in rows and
 * columns), weighted by grave length. Returns the frame's two directions, 0..180.
 */
export function graveFrame(graves: SacredGrave[]): [number, number] | null {
  let sx = 0, sy = 0;
  for (const g of graves) {
    const a = (4 * g.bearing * Math.PI) / 180;
    sx += g.length * Math.cos(a);
    sy += g.length * Math.sin(a);
  }
  if (!sx && !sy) return null;
  const f = ((((Math.atan2(sy, sx) * 180) / Math.PI) / 4) % 90 + 90) % 90;
  return [f, f + 90];
}

/** Smallest angle between two axes (undirected lines), 0..90. */
export const axisGap = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 180) + 180) % 180);
  return Math.min(d, 180 - d);
};

/** Cemeteries worth listing: ones with mapped graves first, then named ones with a usable outline. */
export function cemeteryList(s: Sacred, limit = 8) {
  const cems = s.cemeteries ?? [];
  const byCem = new Map<number, SacredGrave[]>();
  for (const g of s.graves ?? []) if (g.cemetery != null) (byCem.get(g.cemetery) ?? byCem.set(g.cemetery, []).get(g.cemetery)!).push(g);
  const rows = cems.map((c, idx) => {
    const graves = byCem.get(idx) ?? [];
    const frame = graves.length >= 20 ? graveFrame(graves) : null;
    const q = c.religion === "muslim" ? qibla(c.lat, c.lon) : null;
    return { c, idx, graves: graves.length, frame, qibla: q, qiblaGap: frame && q != null ? Math.min(axisGap(frame[0], q), axisGap(frame[1], q)) : null };
  });
  const seen = new Set<string>();
  return rows
    .filter((r) => r.c.name || r.graves)
    .sort((a, b) => b.graves - a.graves || (b.c.area_m2 ?? 0) - (a.c.area_m2 ?? 0))
    .filter((r) => {
      const k = r.c.name ?? `${r.idx}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, limit);
}

/** Fewest measurable places of worship for a city to appear in the cross-city comparison. */
export const MIN_SACRED_BUILDINGS = 30;

/** Per-city comparison across every city with sacred data: east-facing vs solstice-facing worship. */
/**
 * Cities whose traditional halls are broad buildings entered on a long south side
 * (imperial Chinese planning): their footprint axis runs east-west although they
 * face south, so an "east" share there would be a misreading. Left out of the
 * cross-city comparison; each has a Local note explaining why.
 */
export const SOUTH_FACING_HALLS = new Set(["beijing__china"]);

export function sacredComparison() {
  return sacredCities()
    .map((key) => {
      const s = loadSacred(key)!;
      const c = cities().find((x) => x.key === key);
      return { key, name: c?.name ?? key, country: c?.country ?? "", ...worshipShares(s) };
    })
    .filter((r) => r.n >= MIN_SACRED_BUILDINGS && !SOUTH_FACING_HALLS.has(r.key))
    .sort((a, b) => b.east - a.east);
}

const KAABA = { lat: 21.4225, lon: 39.8262 };
/** Initial great-circle bearing (degrees from north) from a point to the Kaʿba: the qibla. */
export function qibla(lat: number, lon: number): number {
  const r = Math.PI / 180;
  const [p1, p2, dl] = [lat * r, KAABA.lat * r, (KAABA.lon - lon) * r];
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}

/** Riyadh-style check: the city's commonest street bearing vs. the qibla and the midwinter sunset. */
export function meccaCheck(key: string) {
  const c = cities().find((x) => x.key === key);
  if (!c || !c.hasData || c.sunset == null) return null;
  const h = loadStats(key).street_histogram;
  const peak = h.indexOf(Math.max(...h)) + 0.5; // 1° bins over 0..180
  const q = qibla(c.lat, c.lon);
  const fold = (a: number) => ((a % 180) + 180) % 180;
  return { city: c, qibla: q, sunset: c.sunset, peak, peakFull: peak + 180, gap: Math.abs(fold(q) - fold(c.sunset)) };
}

/** Keys of the cities that have sacred-orientation data. */
export function sacredCities(): string[] {
  return readdirSync(path.resolve("sacred"))
    .filter((f) => f.endsWith(".sacred.json"))
    .map((f) => f.replace(".sacred.json", ""))
    .sort();
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const numWord = (n: number) => WORDS[n] ?? String(n);

export function loadSacred(key: string): Sacred | null {
  const p = path.resolve(`sacred/${key}.sacred.json`);
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
}

/** Stable id for a building in deep links: its centroid to ~1 m, e.g. "-10793_5149782". */
export const placeId = (p: { lon: number; lat: number }) => `${Math.round(p.lon * 1e5)}_${Math.round(p.lat * 1e5)}`;

export const wikiUrl = (tag: string | null) => {
  if (!tag) return null;
  const i = tag.indexOf(":");
  if (i < 0) return null;
  return `https://${tag.slice(0, i)}.wikipedia.org/wiki/${encodeURIComponent(tag.slice(i + 1).replace(/ /g, "_"))}`;
};

/** Places to list: solstice-facing first, then notable ones whose axis meets some sunrise. */
export function sacredLists(s: Sacred, limit = 24) {
  const named = s.places.filter((p) => p.name && p.kind === "worship");
  const score = (p: SacredPlace) => (p.wikipedia ? 4 : 0) + (p.heritage ? 2 : 0) + (p.built ? 1 : 0) + Math.min(p.length / 60, 1);
  const solsticeAll = named.filter((p) => p.solstice).sort((a, b) => score(b) - score(a));
  const solstice = solsticeAll.slice(0, SACRED_LIST_MAX);
  const solsticeMore = solsticeAll.length - solstice.length;
  const arc = named
    .filter((p) => !p.solstice && p.sunrise_days.length)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
  // Named archaeological sites, documented ones first; the full set is on the map.
  const sites = s.sites
    .filter((x, i, arr) => arr.findIndex((y) => y.name === x.name) === i)
    .sort((a, b) => Number(!!b.wikipedia) - Number(!!a.wikipedia) || Number(!!b.period) - Number(!!a.period))
    .slice(0, SACRED_LIST_MAX);
  return { solstice, solsticeMore, arc, sites };
}

/** Most solstice-facing buildings listed in a city's sidebar; the rest are on the map. */
export const SACRED_LIST_MAX = 30;

// ---- research data, matched to a city ----
export function nearestSites(lat: number, lon: number, n = 3): (Site & { km: number })[] {
  return SITES.map((s) => ({ ...s, km: haversineKm(lat, lon, s.lat, s.lon) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

export function traditionsFor(country: string, lat: number): { list: Tradition[]; exact: boolean } {
  const exact = TRADITIONS.filter((t) => t.countries.includes(country));
  if (exact.length) return { list: exact.slice(0, 4), exact: true };
  const near = TRADITIONS.filter((t) => Math.sign(t.lat) === Math.sign(lat) || Math.abs(lat) < 10)
    .map((t) => ({ t, d: Math.abs(t.lat - lat) }))
    .filter(({ d }) => d <= 12)
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map(({ t }) => t);
  return { list: near, exact: false };
}
