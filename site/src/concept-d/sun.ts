// Sun geometry for the Concept D graphics. Flat horizon, refraction and the
// sun's semi-diameter included (sun centre at -0.833°), obliquity 23.44° —
// the same assumptions as the research brief's tables.
const RAD = Math.PI / 180;
const H0 = -0.833 * RAD;
export const OBLIQUITY = 23.44;

/** Solar declination (degrees) for a day of a non-leap year, good to ~0.5°. */
export const declination = (doy: number) => OBLIQUITY * Math.sin(((2 * Math.PI) / 365) * (doy - 81));

/** Sunrise azimuth in degrees from north (east = 90), or null if the sun doesn't rise/set. */
export function sunriseAzimuth(decl: number, lat: number): number | null {
  const c = (Math.sin(decl * RAD) - Math.sin(lat * RAD) * Math.sin(H0)) / (Math.cos(lat * RAD) * Math.cos(H0));
  return Math.abs(c) > 1 ? null : Math.acos(c) / RAD;
}

/** Hours between sunrise and sunset (24 or 0 under midnight sun / polar night). */
export function dayLength(lat: number, decl: number): number {
  const c = (Math.sin(H0) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) / (Math.cos(lat * RAD) * Math.cos(decl * RAD));
  if (c <= -1) return 24;
  if (c >= 1) return 0;
  return (2 * Math.acos(c)) / RAD / 15;
}

/** The two solstice sunrise azimuths [June, December] at a latitude (clamped near the poles). */
export function solsticeSunrises(lat: number): [number, number] {
  const l = Math.max(-64, Math.min(64, lat));
  return [sunriseAzimuth(OBLIQUITY, l)!, sunriseAzimuth(-OBLIQUITY, l)!];
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const a =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

const MONTH_STARTS = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
const f = (n: number) => n.toFixed(1);
const fmtLat = (lat: number) => `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * "The walking sunrise": a horizon on which the sunrise point travels through
 * the year and lingers at the two solstices, with a street in one-point
 * perspective aimed at the midwinter standstill. All positions come from real
 * sunrise azimuths for `lat`; the animation is SMIL so it also plays when the
 * SVG is opened on its own (the press download).
 */
export function walkingSunriseSvg(opts: { lat: number; place?: string; animated?: boolean; id?: string }): string {
  const { lat, place, animated = true, id = "ws" } = opts;
  const W = 1200;
  const Hh = 560;
  const HY = 318; // horizon
  const AZ0 = 22;
  const AZ1 = 158; // visible azimuth window
  const x = (az: number) => ((az - AZ0) / (AZ1 - AZ0)) * W;
  const days = Array.from({ length: 365 }, (_, i) => sunriseAzimuth(declination(i + 1), lat) ?? 90);
  const [june, dec] = solsticeSunrises(lat);
  const vx = x(dec);
  const DUR = 16;

  // ---- street in one-point perspective, vanishing at the midwinter sunrise ----
  const P = (ax: number, ay: number, t: number) => [vx + (ax - vx) * t, HY + (ay - HY) * t];
  const poly = (pts: number[][], fill: string, extra = "") =>
    `<polygon points="${pts.map(([a, b]) => `${f(a)},${f(b)}`).join(" ")}" fill="${fill}"${extra}/>`;
  // A facade between depths t0..t1, with a darker cornice strip along its top.
  const wall = (ax: number, h: number, t0: number, t1: number, fill: string) =>
    poly([P(ax, Hh, t0), P(ax, Hh, t1), P(ax, Hh - h, t1), P(ax, Hh - h, t0)], fill) +
    poly([P(ax, Hh - h, t0), P(ax, Hh - h, t1), P(ax, Hh - h + 26, t1), P(ax, Hh - h + 26, t0)], "#8f7a66", ' opacity="0.35"') +
    `<line x1="${f(P(ax, Hh, t0)[0])}" y1="${f(P(ax, Hh, t0)[1])}" x2="${f(P(ax, Hh - h, t0)[0])}" y2="${f(P(ax, Hh - h, t0)[1])}" stroke="#7d6a57" stroke-opacity=".25"/>`;
  // Buildings: [t0, t1, height-at-front] per side; heights in px at the image bottom.
  // Left: a low terrace that leaves the summer sky open. Right: taller blocks.
  const left: [number, number, number][] = [
    [0.04, 0.13, 430], [0.13, 0.24, 470], [0.24, 0.36, 450], [0.36, 0.5, 490], [0.5, 0.66, 460], [0.66, 0.86, 480],
  ];
  const right: [number, number, number][] = [
    [0.05, 0.16, 820], [0.16, 0.3, 1000], [0.3, 0.46, 860], [0.46, 0.66, 1100], [0.66, 1.2, 940],
  ];
  const shadeL = ["#cdbba4", "#c4b098", "#d3c3ad", "#bfa98f", "#cbb8a0", "#c2ad94", "#cfbea8"];
  const shadeR = ["#b39c82", "#a99178", "#b8a38a", "#a48c73", "#b09a80"];
  const LX = 680; // left building line at the image bottom
  const RX = 1150; // right building line
  // The terrace's near end, facing the viewer: a rectangle parallel to the picture plane.
  const [ex, ey] = P(LX, Hh, 0.86);
  const [, ety] = P(LX, Hh - 480, 0.86);
  const EW = 86; // end-face width: narrow, so the equinox sunrise stays in view
  const endFace = poly([[ex, ey], [ex - EW, ey], [ex - EW, ety], [ex, ety]], "#b9a387") +
    poly([[ex, ety], [ex - EW, ety], [ex - EW, ety + 22], [ex, ety + 22]], "#8f7a66", ' opacity="0.35"') +
    [0.22, 0.5].map((r) => poly([[ex - EW + 22, ey - (ey - ety) * r - 60], [ex - 22, ey - (ey - ety) * r - 60], [ex - 22, ey - (ey - ety) * r], [ex - EW + 22, ey - (ey - ety) * r]], "#7d6a57", ' opacity="0.28"')).join("");
  const buildings =
    endFace +
    left.map(([a, b, h], i) => wall(LX, h, a, b, shadeL[i % shadeL.length])).join("") +
    right.map(([a, b, h], i) => wall(RX, h, a, b, shadeR[i % shadeR.length])).join("");
  // Rows of windows on the nearer facades: little quads that follow the perspective.
  let windows = "";
  for (const [ax, rows, segs] of [[LX, [0.55, 0.42, 0.29], left], [RX, [0.55, 0.42, 0.29], right]] as const) {
    for (const [t0, t1, h] of segs) {
      if (t1 > 1.05 || t0 < 0.2 || h < 600) continue;
      for (const r of rows) {
        const y = Hh - h * r;
        for (let k = 0; k < 3; k++) {
          const a = t0 + ((t1 - t0) * (k + 0.25)) / 3;
          const b = t0 + ((t1 - t0) * (k + 0.65)) / 3;
          const q = [P(ax, y, a), P(ax, y, b), P(ax, y - 34, b), P(ax, y - 34, a)];
          windows += `<polygon points="${q.map(([u, v]) => `${f(u)},${f(v)}`).join(" ")}" fill="#7d6a57" opacity="0.28"/>`;
        }
      }
    }
  }
  const paving = [-900, -500, -150, 180, 420]
    .map((bx) => `<line x1="${f(vx)}" y1="${HY}" x2="${bx}" y2="${Hh}" stroke="#b9a68d" stroke-opacity=".45"/>`)
    .join("") +
    [0.35, 0.5, 0.68, 0.9]
      .map((t) => `<line x1="0" x2="${f(P(LX, Hh, t)[0])}" y1="${f(P(LX, Hh, t)[1])}" y2="${f(P(LX, Hh, t)[1])}" stroke="#b9a68d" stroke-opacity=".35"/>`)
      .join("");
  const road = [P(LX + 40, Hh, 1.4), P(RX - 30, Hh, 1.4), [vx, HY]].map(([a, b]) => `${f(a)},${f(b)}`).join(" ");
  const lane = [P((LX + RX) / 2 + 5, Hh, 1.4), [vx, HY]].map(([a, b]) => `${f(a)},${f(b)}`);

  // ---- the year's track along the horizon ----
  const ticks = MONTH_STARTS.map((d) => {
    const tx = x(days[d - 1]);
    return `<line x1="${f(tx)}" x2="${f(tx)}" y1="${HY - 9}" y2="${HY - 1}" class="ws-tick"/>`;
  }).join("");
  const eq = x(sunriseAzimuth(0, lat)!);

  // ---- animation: real day-by-day positions, so it slows where the sun does ----
  const cx = days.map((a) => f(x(a))).join(";");
  const beam = days.map((a) => Math.max(0, 1 - Math.abs(a - dec) / 2.2).toFixed(2)).join(";");
  const solDay = 355; // 21 December
  const begin = animated ? `-${((solDay - 1) / 365) * DUR - 2}s` : "0s";
  const anim = (attr: string, values: string) =>
    animated
      ? `<animate attributeName="${attr}" values="${values}" dur="${DUR}s" begin="${begin}" repeatCount="indefinite" calcMode="linear"/>`
      : "";
  const staticX = f(vx);

  const label = place ? `${esc(place)} · ${fmtLat(lat)}` : fmtLat(lat);
  return `<svg class="ws" viewBox="0 0 ${W} ${Hh}" role="img" aria-labelledby="${id}-t ${id}-d" data-dur="${DUR}" xmlns="http://www.w3.org/2000/svg">
<title id="${id}-t">The walking sunrise at ${label}</title>
<desc id="${id}-d">Through the year the sunrise point moves along the horizon from ${june.toFixed(0)}° in June to ${dec.toFixed(0)}° in December, slowing and pausing at each end: the solstices. A street points at the midwinter sunrise.</desc>
<defs>
  <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2c3550"/><stop offset="0.55" stop-color="#8c6f7a"/><stop offset="0.85" stop-color="#e9a77a"/><stop offset="1" stop-color="#f6d2a1"/>
  </linearGradient>
  <radialGradient id="${id}-glow"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffc98a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id}-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c8" stop-opacity="0.95"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0.15"/></linearGradient>
  <clipPath id="${id}-above"><rect x="0" y="0" width="${W}" height="${HY}"/></clipPath>
</defs>
<style>
  .ws-tick{stroke:#fbe6c8;stroke-width:1.5;opacity:.75}
  .ws-lab,.ws-lab-s,.ws-big{paint-order:stroke;stroke:rgba(38,40,62,.55);stroke-width:4px;stroke-linejoin:round}
  .ws-lab{font:600 15px/1 "Inter Variable",system-ui,sans-serif;fill:#fff3e2}
  .ws-lab-s{font:400 13px/1 "Inter Variable",system-ui,sans-serif;fill:#fbe3c6}
  .ws-big{font:italic 400 20px/1 "Fraunces Variable",Georgia,serif;fill:#fff6e8}
</style>
<rect width="${W}" height="${HY}" fill="url(#${id}-sky)"/>
<path d="M0 ${HY} L0 ${HY - 14} Q 160 ${HY - 30} 320 ${HY - 16} T 640 ${HY - 12} T 900 ${HY - 20} T ${W} ${HY - 10} L ${W} ${HY} Z" fill="#6f5a5c" opacity="0.55"/>
<g clip-path="url(#${id}-above)">
  <circle r="170" cy="${HY}" cx="${animated ? f(x(days[0])) : staticX}" fill="url(#${id}-glow)">${anim("cx", cx)}</circle>
  <circle r="24" cy="${HY + 4}" cx="${animated ? f(x(days[0])) : staticX}" fill="#fff4dc">${anim("cx", cx)}</circle>
</g>
<line x1="${f(x(june))}" x2="${f(x(dec))}" y1="${HY - 4}" y2="${HY - 4}" stroke="#fbe6c8" stroke-width="1.2" stroke-dasharray="2 5" opacity=".7"/>
${ticks}
<rect y="${HY}" width="${W}" height="${Hh - HY}" fill="#d8c6ad"/>
${paving}
<polygon points="${road}" fill="#9a8774"/>
<polygon points="${f(vx - 2)},${HY} ${f(vx + 2)},${HY} ${f(P(RX - 60, Hh, 1.15)[0])},${Hh} ${f(P(LX + 70, Hh, 1.15)[0])},${Hh}" fill="url(#${id}-beam)" opacity="${animated ? 0 : 0.8}">${anim("opacity", beam)}</polygon>
<line x1="${lane[0].split(",")[0]}" y1="${lane[0].split(",")[1]}" x2="${lane[1].split(",")[0]}" y2="${lane[1].split(",")[1]}" stroke="#efe4d2" stroke-width="3" stroke-dasharray="26 22" opacity=".55"/>
${buildings}${windows}
<g>
  <text class="ws-lab" x="${f(x(june))}" y="${HY - 64}" text-anchor="middle">21 June</text>
  <text class="ws-lab-s" x="${f(x(june))}" y="${HY - 44}" text-anchor="middle">${june.toFixed(0)}° · sunrise stands still</text>
  <line x1="${f(x(june))}" x2="${f(x(june))}" y1="${HY - 36}" y2="${HY - 14}" stroke="#fbe6c8" stroke-width="1"/>
  <text class="ws-lab" x="${f(eq)}" y="${HY - 64}" text-anchor="middle">Equinoxes</text>
  <text class="ws-lab-s" x="${f(eq)}" y="${HY - 44}" text-anchor="middle">due east · moves fastest</text>
  <line x1="${f(eq)}" x2="${f(eq)}" y1="${HY - 36}" y2="${HY - 14}" stroke="#fbe6c8" stroke-width="1"/>
  <text class="ws-lab" x="${f(vx)}" y="${HY - 64}" text-anchor="middle">21 December</text>
  <text class="ws-lab-s" x="${f(vx)}" y="${HY - 44}" text-anchor="middle">${dec.toFixed(0)}° · stands still again</text>
  <line x1="${f(vx)}" x2="${f(vx)}" y1="${HY - 36}" y2="${HY - 14}" stroke="#fbe6c8" stroke-width="1"/>
  <text class="ws-big" x="28" y="40">sol + sistere — “the sun stands still”</text>
  <text class="ws-lab-s" x="28" y="64">Ticks mark the 1st of each month: they bunch up where the sunrise slows down.</text>
  <text class="ws-lab-s" x="${W - 28}" y="40" text-anchor="end">Sunrise through one year · ${label}</text>
  <text class="ws-lab ws-date" x="${W - 28}" y="64" text-anchor="end"></text>
</g>
</svg>`;
}

/** A compact, static horizon for one city: the sunrise arc and its two standstills. */
export function miniHorizonSvg(lat: number, id = "mh"): string {
  const W = 360;
  const H = 150;
  const HY = 104;
  const [june, dec] = solsticeSunrises(lat);
  const lo = Math.min(june, 90) - 14;
  const hi = Math.max(dec, 90) + 14;
  const x = (az: number) => 16 + ((az - lo) / (hi - lo)) * (W - 32);
  const days = Array.from({ length: 365 }, (_, i) => sunriseAzimuth(declination(i + 1), lat) ?? 90);
  const ticks = MONTH_STARTS.map((d) => `<line x1="${f(x(days[d - 1]))}" x2="${f(x(days[d - 1]))}" y1="${HY - 7}" y2="${HY}" stroke="#a4520c" stroke-width="1.2"/>`).join("");
  const south = lat < 0;
  return `<svg class="mh" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t" xmlns="http://www.w3.org/2000/svg">
<title id="${id}-t">Sunrise moves between ${june.toFixed(0)}° in June and ${dec.toFixed(0)}° in December here</title>
<defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f2e8" stop-opacity="0"/><stop offset="1" stop-color="#f3c38f" stop-opacity=".55"/></linearGradient></defs>
<rect x="0" y="0" width="${W}" height="${HY}" fill="url(#${id}-g)"/>
<line x1="0" x2="${W}" y1="${HY}" y2="${HY}" stroke="#5d5447" stroke-width="1.2"/>
<line x1="${f(x(june))}" x2="${f(x(dec))}" y1="${HY - 3}" y2="${HY - 3}" stroke="#a4520c" stroke-dasharray="2 4"/>
${ticks}
<circle cx="${f(x(dec))}" cy="${HY}" r="11" fill="#d9731a"/>
<circle cx="${f(x(june))}" cy="${HY}" r="8" fill="none" stroke="#d9731a" stroke-width="2"/>
<text x="${f(x(june))}" y="${HY - 34}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#2a241c">21 Jun${south ? " (winter)" : ""}</text>
<text x="${f(x(june))}" y="${HY - 19}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">${june.toFixed(0)}°</text>
<text x="${f(x(dec))}" y="${HY - 34}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#2a241c">21 Dec${south ? " (summer)" : ""}</text>
<text x="${f(x(dec))}" y="${HY - 19}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">${dec.toFixed(0)}°</text>
<text x="${f(x(90))}" y="${HY + 20}" text-anchor="middle" font-size="11" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">E</text>
<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="11" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">Sunrise swings ${(dec - june).toFixed(0)}° along the horizon each year</text>
</svg>`;
}
