import { readFileSync } from "node:fs";
import path from "node:path";

export type City = {
  name: string;
  country: string;
  bb: [[number, number], [number, number]]; // [[minLon, minLat], [maxLon, maxLat]]
  key: string;
  area: number;
};

export type CityStats = {
  sun_azimuths: number[];
  last_update_ts: number;
  street_histogram: number[]; // street length per 1° of bearing, 0..179
};

// Build-time only. Paths are relative to site/, where astro runs.
export function loadCities(): City[] {
  return JSON.parse(readFileSync(path.resolve("../config/cities.json"), "utf8"));
}

export function loadStats(key: string): CityStats {
  return JSON.parse(readFileSync(path.resolve(`cities/${key}.stats.json`), "utf8"));
}

// OpenFreeMap: free, no API key, no usage limits. Positron is a light grey
// basemap that stays out of the way of the street lines drawn on top.
export const BASEMAP_STYLE = "https://tiles.openfreemap.org/styles/positron";
