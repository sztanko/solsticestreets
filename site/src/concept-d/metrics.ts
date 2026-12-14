// Build-time facts for Concept D, combining concept A's ranked street groups
// (with the 100 km ranking floor) and concept B's headline counts.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { loadCities, loadStats, type City } from "../lib/cities";
import { alignmentIndex, cityDetail as streetGroups, sunBearings, MIN_TOTAL_M } from "../concept-a/metrics";
import { cityDetail as headlineDetail } from "../concept-b/data";
import { SITES, type Site } from "./data/sites";
import { TRADITIONS, type Tradition } from "./data/traditions";
import { haversineKm } from "./sun";

export { compass, fmtKm } from "../concept-a/metrics";
export { fmtInt, fmtDiff } from "../concept-b/data";
export { MIN_TOTAL_M };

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
export type Sacred = {
  summary: { buildings: number; named: number; solstice: number; equinox: number; in_solar_arc: number; winter_sunrise: number; summer_sunrise: number };
  places: SacredPlace[];
  sites: SacredSite[];
};

export function loadSacred(key: string): Sacred | null {
  const p = path.resolve(`sacred/${key}.sacred.json`);
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
}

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
  const solstice = named.filter((p) => p.solstice).sort((a, b) => score(b) - score(a));
  const arc = named
    .filter((p) => !p.solstice && p.sunrise_days.length)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
  const sites = s.sites.filter((x, i, arr) => arr.findIndex((y) => y.name === x.name) === i);
  return { solstice, arc, sites };
}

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
