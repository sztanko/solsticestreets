import { citySummaries } from "../../concept-a/metrics";

// Static search index for the city autocomplete on concept-A city pages.
export function GET() {
  const body = citySummaries().map((c) => ({
    k: c.key,
    n: c.name,
    c: c.country,
    i: c.index == null ? null : Math.round(c.index * 100) / 100,
  }));
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
}
