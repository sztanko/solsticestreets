import { readFileSync } from "node:fs";
import path from "node:path";
import { loadCities, loadStats, type City, type CityStats } from "../lib/cities";

/** Cities with less street length than this have too little data to rank. */
export const MIN_TOTAL_M = 100_000;

const circDist180 = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 180) + 180) % 180);
  return Math.min(d, 180 - d);
};

/**
 * Alignment index: share of all street length (from the 1° bearing histogram)
 * within ±3° of either sun axis, divided by the share expected by chance
 * (12/180). 1 = chance, 2 = twice as aligned as chance.
 */
export function alignmentIndex(stats: CityStats): number | null {
  const h = stats.street_histogram;
  const total = h.reduce((a, b) => a + b, 0);
  if (stats.sun_azimuths.length < 2 || total < MIN_TOTAL_M) return null;
  let aligned = 0;
  h.forEach((len, i) => {
    if (stats.sun_azimuths.some((az) => circDist180(i + 0.5, az % 180) <= 3)) aligned += len;
  });
  return aligned / total / (12 / 180);
}

export type CitySummary = City & { index: number | null; totalKm: number };

export function citySummaries(): CitySummary[] {
  return loadCities().map((c) => {
    const s = loadStats(c.key);
    return {
      ...c,
      index: alignmentIndex(s),
      totalKm: s.street_histogram.reduce((a, b) => a + b, 0) / 1000,
    };
  });
}

type Feature = {
  geometry: { coordinates: [number, number][] };
  properties: { name?: string; slope: number; sun_diff: number; length: number; type?: string };
};

export type StreetGroup = {
  name: string;
  kind: "sunrise" | "sunset";
  lengthM: number;
  minDiff: number;
  segments: number;
  score: number;
  bbox: [number, number, number, number];
};

export type CityDetail = {
  count: number;
  alignedKm: number;
  sunriseKm: number;
  sunsetKm: number;
  streets: StreetGroup[];
};

/** Reads the city's aligned-street GeoJSON at build time and ranks named streets. */
export function cityDetail(key: string): CityDetail {
  const gj = JSON.parse(readFileSync(path.resolve(`cities/${key}.geojson`), "utf8"));
  const feats: Feature[] = gj.features ?? [];
  const groups = new Map<string, StreetGroup & { sunriseLen: number }>();
  let alignedM = 0;
  let sunriseM = 0;
  for (const f of feats) {
    const p = f.properties;
    alignedM += p.length;
    // slope is the bearing folded into 0..180; the sunrise axis is the one > 90°.
    const isSunrise = p.slope >= 90;
    if (isSunrise) sunriseM += p.length;
    const name = (p.name ?? "").trim();
    if (!name) continue;
    let g = groups.get(name);
    if (!g) {
      g = {
        name,
        kind: "sunrise",
        lengthM: 0,
        minDiff: 99,
        segments: 0,
        score: 0,
        sunriseLen: 0,
        bbox: [180, 90, -180, -90],
      };
      groups.set(name, g);
    }
    g.lengthM += p.length;
    g.minDiff = Math.min(g.minDiff, p.sun_diff);
    g.segments++;
    // Length weighted by closeness to perfect alignment (0° -> 1, 3° -> 0).
    g.score += p.length * Math.max(0, 1 - p.sun_diff / 3);
    if (isSunrise) g.sunriseLen += p.length;
    for (const [x, y] of f.geometry.coordinates) {
      g.bbox[0] = Math.min(g.bbox[0], x);
      g.bbox[1] = Math.min(g.bbox[1], y);
      g.bbox[2] = Math.max(g.bbox[2], x);
      g.bbox[3] = Math.max(g.bbox[3], y);
    }
  }
  const streets = [...groups.values()]
    .map(({ sunriseLen, ...g }): StreetGroup => ({ ...g, kind: sunriseLen * 2 >= g.lengthM ? "sunrise" : "sunset" }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 40);
  return {
    count: feats.length,
    alignedKm: alignedM / 1000,
    sunriseKm: sunriseM / 1000,
    sunsetKm: (alignedM - sunriseM) / 1000,
    streets,
  };
}

const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
export const compass = (deg: number) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];

/** Stored azimuths are [sunrise, sunset folded into 0..180]; unfold sunset to its real bearing. */
export function sunBearings(stats: CityStats): { sunrise: number; sunset: number } | null {
  if (stats.sun_azimuths.length < 2) return null;
  const [rise, set] = stats.sun_azimuths;
  return { sunrise: rise, sunset: set < 180 ? set + 180 : set };
}

export const fmtKm = (km: number) => (km >= 100 ? km.toFixed(0) : km >= 10 ? km.toFixed(1) : km.toFixed(2));
export const fmtIndex = (i: number | null) => (i == null ? "–" : `${i.toFixed(2)}×`);
