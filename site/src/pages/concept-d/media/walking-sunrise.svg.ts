import { walkingSunriseSvg } from "../../../concept-d/sun";

// Downloadable, self-contained (animated) version of the home-page hero.
export function GET() {
  return new Response(walkingSunriseSvg({ lat: 51.5, place: "London", id: "dl" }), { headers: { "Content-Type": "image/svg+xml" } });
}
