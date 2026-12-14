import { loadStats } from "../../../lib/cities";
import { ranked } from "../../../concept-d/metrics";
import { roseSvg } from "../../../concept-d/rose";

// Street-bearing roses as standalone SVGs for the press kit (top cities only, to keep the build small).
export function getStaticPaths() {
  const keys = new Set([...ranked().slice(0, 20).map((c) => c.key), "london__united_kingdom", "new_york_city_city__united_states", "montreal__canada"]);
  return [...keys].map((key) => ({ params: { key } }));
}

export function GET({ params }: { params: { key: string } }) {
  return new Response(roseSvg(loadStats(params.key), 600), { headers: { "Content-Type": "image/svg+xml" } });
}
