// Build-time facts for the Concept B pages. Everything here runs in Node
// during `astro build`; nothing is shipped to the browser.
import { readFileSync } from "node:fs";
import path from "node:path";
import { loadCities, loadStats, type City, type CityStats } from "../lib/cities";

export const TOLERANCE = 3; // degrees either side of a sun axis
const CHANCE_SHARE = (4 * TOLERANCE) / 180; // two axes, ±3° each

// Shortest distance between two bearings on the 0..180 (undirected) circle.
const axisDist = (a: number, b: number) => {
  const d = Math.abs(a - b) % 180;
  return Math.min(d, 180 - d);
};

/**
 * Alignment index: share of all street length whose bearing (1° bins) lies
 * within ±3° of either solstice sun axis, divided by the share chance alone
 * would give (12/180). 1.0 = what a random street grid would score.
 */
export function alignmentIndex(stats: CityStats): number {
  const axes = stats.sun_azimuths.map((a) => ((a % 180) + 180) % 180);
  let total = 0;
  let aligned = 0;
  stats.street_histogram.forEach((len, i) => {
    total += len;
    if (axes.some((ax) => axisDist(i + 0.5, ax) <= TOLERANCE)) aligned += len;
  });
  return total > 0 ? aligned / total / CHANCE_SHARE : 0;
}

// The pipeline stores the sunset bearing folded into 0..180 (a street has no
// direction), so 231.7° arrives as 51.7°. Unfold it: on the December solstice
// the sun always sets in the western half of the sky.
export const sunsetAzimuth = (stats: CityStats) => {
  const a = stats.sun_azimuths[1];
  return a < 180 ? a + 180 : a;
};

// Degrees off the sun, for display: avoid printing a misleading "0.0°".
export const fmtDiff = (d: number, digits = 1) =>
  d < 0.5 * 10 ** -digits ? `<${(10 ** -digits).toFixed(digits)}°` : `${d.toFixed(digits)}°`;

export type CitySummary = City & {
  hasData: boolean; // a handful of cities have no processed streets yet
  index: number;
  sunrise: number; // azimuth of the December-solstice sunrise, degrees
  sunset: number;
  lat: number;
  lon: number;
};

let summaries: CitySummary[] | undefined;
export function citySummaries(): CitySummary[] {
  summaries ??= loadCities().map((c) => {
    const stats = loadStats(c.key);
    return {
      ...c,
      hasData: stats.sun_azimuths.length === 2 && stats.street_histogram.some((v) => v > 0),
      index: alignmentIndex(stats),
      sunrise: stats.sun_azimuths[0],
      sunset: sunsetAzimuth(stats),
      lat: (c.bb[0][1] + c.bb[1][1]) / 2,
      lon: (c.bb[0][0] + c.bb[1][0]) / 2,
    };
  });
  return summaries;
}

export type NotableStreet = {
  name: string;
  kind: "sunrise" | "sunset";
  length: number; // metres, summed over its aligned segments
  bestDiff: number; // closest segment, degrees off the sun
  segments: number;
  center: [number, number];
  bounds: [number, number, number, number];
};

export type CityDetail = {
  segments: number;
  namedStreets: number;
  sunriseStreets: number;
  sunsetStreets: number;
  alignedKm: number;
  bestDiff: number;
  top: NotableStreet[];
};

type Feature = {
  geometry: { coordinates: [number, number][] };
  properties: { name?: string; slope: number; sun_diff: number; length: number };
};

type Acc = NotableStreet & { w: number; cx: number; cy: number };

export function cityDetail(key: string): CityDetail {
  const gj = JSON.parse(readFileSync(path.resolve(`cities/${key}.geojson`), "utf8"));
  const feats: Feature[] = gj.features ?? [];
  const byName = new Map<string, Acc>();
  let alignedM = 0;
  let bestDiff = Infinity;
  for (const f of feats) {
    const p = f.properties;
    alignedM += p.length;
    bestDiff = Math.min(bestDiff, p.sun_diff);
    if (!p.name) continue;
    const kind = p.slope < 90 ? "sunset" : "sunrise";
    const id = `${p.name}|${kind}`;
    const cs = f.geometry.coordinates;
    let s = byName.get(id);
    if (!s) {
      s = {
        name: p.name, kind, length: 0, bestDiff: Infinity, segments: 0, center: [0, 0],
        bounds: [Infinity, Infinity, -Infinity, -Infinity], w: 0, cx: 0, cy: 0,
      };
      byName.set(id, s);
    }
    s.length += p.length;
    s.segments++;
    s.bestDiff = Math.min(s.bestDiff, p.sun_diff);
    for (const [x, y] of cs) {
      s.bounds = [Math.min(s.bounds[0], x), Math.min(s.bounds[1], y), Math.max(s.bounds[2], x), Math.max(s.bounds[3], y)];
    }
    s.cx += ((cs[0][0] + cs[cs.length - 1][0]) / 2) * p.length;
    s.cy += ((cs[0][1] + cs[cs.length - 1][1]) / 2) * p.length;
    s.w += p.length;
  }
  const streets: NotableStreet[] = [...byName.values()].map(({ w, cx, cy, ...s }) => ({
    ...s,
    center: [cx / w, cy / w],
  }));
  // "Worth a visit": long and well aligned. Length matters most, but a street
  // that is nearly perfect gets a boost over a long one at the 3° limit.
  const score = (s: NotableStreet) => s.length * (1.5 - s.bestDiff / TOLERANCE / 2);
  const top = [...streets].sort((a, b) => score(b) - score(a)).slice(0, 5);
  const names = (kind?: string) => new Set(streets.filter((s) => !kind || s.kind === kind).map((s) => s.name)).size;
  return {
    segments: feats.length,
    namedStreets: names(),
    sunriseStreets: names("sunrise"),
    sunsetStreets: names("sunset"),
    alignedKm: alignedM / 1000,
    bestDiff: Number.isFinite(bestDiff) ? bestDiff : 0,
    top,
  };
}

export const fmtKm = (km: number) => (km >= 100 ? fmtInt(km) : km.toFixed(1));
export const fmtInt =(n: number) => Math.round(n).toLocaleString("en-GB");
export const compass = (az: number) =>
  ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][
    Math.round((((az % 360) + 360) % 360) / 22.5) % 16
  ];
