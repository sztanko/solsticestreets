import { ancientPlanSvg } from "../../concept-d/plan";

// Downloadable, self-contained version of the home-page illustration.
export function GET() {
  return new Response(ancientPlanSvg({ lat: 51.5, id: "dl" }), { headers: { "Content-Type": "image/svg+xml" } });
}
