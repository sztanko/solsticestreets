// Why the most-aligned cities align. Source: research brief 04
// (thread storage research/04-why-top-cities-align.json/.md, 2026-12-14).
import raw from "./why-top-cities.json";

export type Why = {
  key_city_name: string;
  country: string;
  finding: string | null;
  cause: string;
  confidence: string;
  sources: string[];
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const BY_NAME = new Map((raw as Why[]).map((w) => [norm(w.key_city_name), w]));

/** The research finding for a city, matched on its name (accents and punctuation ignored). */
export const whyFor = (name: string): Why | null => BY_NAME.get(norm(name)) ?? null;

export const CAUSE_LABEL: Record<string, string> = {
  coastline: "Follows the coastline",
  river: "Follows the river",
  "land-division": "Old land division",
  planner: "A planner's choice",
  "founding-ritual": "Founding ritual",
  other: "Roads and railways",
  unknown: "Unknown",
};

/** Map the brief's confidence wording onto the site's three labels. */
export function whyConfidence(c: string): { cls: "established" | "debated" | "weak"; label: string } | null {
  const t = c.toLowerCase();
  if (t.startsWith("documented")) return { cls: "established", label: "Documented" };
  if (t === "high") return { cls: "established", label: "Well sourced" };
  if (t === "medium") return { cls: "debated", label: "Likely" };
  if (t === "low") return { cls: "weak", label: "Tentative" };
  return null;
}

export const isUnknown = (w: Why) => !w.finding || /couldn't find out why/i.test(w.finding);
