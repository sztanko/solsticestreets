// "Fanum Solis": an imagined sanctuary drawn as an antiquarian ground plan,
// with the four solstice sightlines ruled out to the edge of the sheet. The
// monument is invented; the sightline angles are real, computed for `lat`.
import { solsticeSunrises } from "./sun";

const RAD = Math.PI / 180;
const f = (n: number) => n.toFixed(1);

// Deterministic jitter, so the "hand-drawn" stones are the same on every build.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// Bearing (degrees from north, clockwise) to an SVG unit vector, north up.
const dir = (az: number): [number, number] => [Math.sin(az * RAD), -Math.cos(az * RAD)];

const fmtLat = (lat: number) => {
  const a = Math.abs(lat);
  const d = Math.floor(a);
  const m = Math.round((a - d) * 60);
  return `${d}° ${String(m).padStart(2, "0")}′ ${lat >= 0 ? "Bor." : "Austr."}`;
};

/** An irregular stone outline around (cx, cy), roughly r across, long axis at `rot` degrees. */
function stone(rand: () => number, cx: number, cy: number, r: number, rot = 0, stretch = 1.35) {
  const n = 7 + Math.floor(rand() * 3);
  const pts: string[] = [];
  const c = Math.cos(rot * RAD);
  const s = Math.sin(rot * RAD);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + rand() * 0.35;
    const rr = r * (0.78 + rand() * 0.34);
    const x = Math.cos(a) * rr * stretch;
    const y = Math.sin(a) * rr;
    pts.push(`${f(cx + x * c - y * s)},${f(cy + x * s + y * c)}`);
  }
  return `<polygon points="${pts.join(" ")}"/>`;
}

/** Where a ray from (cx, cy) along `az` leaves the rectangle [x0, y0, x1, y1]. */
function rayToFrame(cx: number, cy: number, az: number, [x0, y0, x1, y1]: number[]) {
  const [dx, dy] = dir(az);
  const ts = [
    dx > 0 ? (x1 - cx) / dx : dx < 0 ? (x0 - cx) / dx : Infinity,
    dy > 0 ? (y1 - cy) / dy : dy < 0 ? (y0 - cy) / dy : Infinity,
  ];
  const t = Math.min(...ts);
  return [cx + dx * t, cy + dy * t, t] as const;
}

/** Text rotated to run along a sightline, kept the right way up. */
function alongLine(cx: number, cy: number, az: number, dist: number, offset: number, text: string, cls: string) {
  const [dx, dy] = dir(az);
  let ang = Math.atan2(dy, dx) / RAD;
  let off = offset;
  if (ang > 90 || ang < -90) {
    ang += 180;
    off = -offset;
  }
  const px = cx + dx * dist - dy * off;
  const py = cy + dy * dist + dx * off;
  return `<text class="${cls}" x="${f(px)}" y="${f(py)}" text-anchor="middle" transform="rotate(${f(ang)} ${f(px)} ${f(py)})">${text}</text>`;
}

/**
 * `paper`: URL of the pre-baked parchment tile (scripts/make-parchment.mjs). When given,
 * the plan uses no SVG filters at all — live feTurbulence/displacement over the whole
 * hero made scrolling lag on phones. Without it (the downloadable SVG) the texture and
 * ink wobble are drawn with filters, so the file stands alone.
 */
export function ancientPlanSvg(opts: { lat?: number; id?: string; compact?: boolean; paper?: string } = {}): string {
  const { lat = 51.5, id = "plan", compact = false, paper } = opts;
  const W = compact ? 820 : 1200;
  const H = compact ? 980 : 780;
  const M = compact ? 22 : 30; // outer margin
  const frame = [M + 14, M + 14, W - M - 14, H - M - 14];
  const cx = W / 2;
  const cy = compact ? 540 : 410;
  const k = compact ? 0.92 : 1; // scale of the monument
  const rand = rng(21122026);

  const [juneRise, decRise] = solsticeSunrises(lat);
  const lines = [
    { az: decRise, la: "Ortus solis brumalis", en: "midwinter sunrise", cls: "winter" },
    { az: 360 - decRise, la: "Occasus solis brumalis", en: "midwinter sunset", cls: "winter" },
    { az: juneRise, la: "Ortus solis solstitialis", en: "midsummer sunrise", cls: "summer" },
    { az: 360 - juneRise, la: "Occasus solis solstitialis", en: "midsummer sunset", cls: "summer" },
  ];
  const P = (az: number, r: number): [number, number] => {
    const [dx, dy] = dir(az);
    return [cx + dx * r * k, cy + dy * r * k];
  };

  // --- the later street grid: a faint town laid over the old ground, one
  // family of streets running along the midwinter sunrise line.
  const gridAng = decRise - 90; // rotate so "vertical" streets run along decRise
  const gridLines: string[] = [];
  const span = 1400;
  for (let i = -16; i <= 16; i++) {
    const o = i * 46;
    gridLines.push(`<line x1="${o}" y1="${-span}" x2="${o}" y2="${span}"/>`);
    gridLines.push(`<line x1="${-span}" y1="${o * 1.32}" x2="${span}" y2="${o * 1.32}"/>`);
  }
  const townClip = compact
    ? `M ${M + 14} ${H * 0.72} C ${W * 0.2} ${H * 0.66}, ${W * 0.34} ${H * 0.8}, ${W * 0.36} ${H - M - 14} L ${M + 14} ${H - M - 14} Z`
    : `M ${M + 14} ${H * 0.42} C ${W * 0.16} ${H * 0.4}, ${W * 0.26} ${H * 0.6}, ${W * 0.27} ${H - M - 14} L ${M + 14} ${H - M - 14} Z`;

  // --- the monument
  const ringR = 128;
  const ring: string[] = [];
  const nStones = 30;
  for (let i = 0; i < nStones; i++) {
    const a = (i / nStones) * 360 + rand() * 3;
    // a gap where the avenue enters, on the midwinter sunrise side
    if (Math.abs(((a - decRise + 540) % 360) - 180) < 7) continue;
    const [x, y] = P(a, ringR + (rand() - 0.5) * 6);
    ring.push(stone(rand, x, y, 7.5 * k, a + 90, 1.5));
  }
  // inner horseshoe of five great stones, open towards midwinter sunrise
  const inner: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = decRise + 180 + (i - 2) * 42;
    const [x, y] = P(a, 62);
    inner.push(stone(rand, x, y, 13 * k, a + 90, 1.7));
  }
  // altar stone across the axis, and the avenue
  const [ax, ay] = P(decRise, 0);
  const altar = `<rect x="${f(ax - 20 * k)}" y="${f(ay - 6 * k)}" width="${f(40 * k)}" height="${f(12 * k)}" transform="rotate(${f(decRise - 90)} ${f(ax)} ${f(ay)})"/>`;
  const avenue: string[] = [];
  const [ux, uy] = dir(decRise);
  for (let r = ringR + 30; r <= (compact ? 262 : 272); r += 22) {
    for (const side of [-1, 1]) {
      const [x, y] = P(decRise, r);
      avenue.push(stone(rand, x - uy * side * 22 * k, y + ux * side * 22 * k, 5.5 * k, decRise - 90, 1.3));
    }
  }
  // a lone marker stone on the midwinter sunset line
  const [mx, my] = P(360 - decRise, 250);
  const marker = stone(rand, mx, my, 10 * k, 0, 1.2);

  // bank and ditch: two circles with hachures between them
  const bankIn = 172 * k;
  const bankOut = 186 * k;
  const hach: string[] = [];
  for (let a = 0; a < 360; a += 2.4) {
    if (Math.abs(((a - decRise + 540) % 360) - 180) < 6) continue; // entrance
    const [dx, dy] = dir(a);
    hach.push(`<line x1="${f(cx + dx * bankIn)}" y1="${f(cy + dy * bankIn)}" x2="${f(cx + dx * (bankOut + (a % 4.8 < 2.4 ? 3 : 0)))}" y2="${f(cy + dy * (bankOut + (a % 4.8 < 2.4 ? 3 : 0)))}"/>`);
  }

  // a small temple on the midsummer sunrise line, its door facing the sun
  const [tx, ty] = P(juneRise, compact ? 236 : 240);
  const trot = juneRise - 90;
  const temple = `<g transform="rotate(${f(trot)} ${f(tx)} ${f(ty)})">
    <rect class="wall" x="${f(tx - 46 * k)}" y="${f(ty - 22 * k)}" width="${f(92 * k)}" height="${f(44 * k)}"/>
    <rect class="cella" x="${f(tx - 40 * k)}" y="${f(ty - 16 * k)}" width="${f(54 * k)}" height="${f(32 * k)}"/>
    ${[-14, -5, 5, 14].map((o) => `<circle cx="${f(tx + 32 * k)}" cy="${f(ty + o * k)}" r="${f(2.6 * k)}"/>`).join("")}
  </g>`;

  // --- sightlines, ruled to the frame
  const sight = lines
    .map((l) => {
      const [ex, ey] = rayToFrame(cx, cy, l.az, frame);
      return `<line class="sl ${l.cls}" x1="${f(cx)}" y1="${f(cy)}" x2="${f(ex)}" y2="${f(ey)}" pathLength="1"/>`;
    })
    .join("");
  const eqW = rayToFrame(cx, cy, 270, frame);
  const eqE = rayToFrame(cx, cy, 90, frame);
  const labels = lines
    .map((l) => {
      const deg = `${Math.round(l.az)}°`;
      const len = rayToFrame(cx, cy, l.az, frame)[2];
      const labelDist = compact ? len - 132 : Math.min(len - 140, 420);
      return compact
        ? alongLine(cx, cy, l.az, labelDist, -8, `${l.en[0].toUpperCase() + l.en.slice(1)} ${deg}`, "lab la")
        : alongLine(cx, cy, l.az, labelDist, -9, l.la, "lab la") +
            alongLine(cx, cy, l.az, labelDist, 19, `${l.en} · ${deg}`, "lab en");
    })
    .join("");
  // little engraved suns where the sightlines leave the sheet
  const suns = lines
    .map((l) => {
      const [ex, ey, t] = rayToFrame(cx, cy, l.az, frame);
      const [dx, dy] = dir(l.az);
      const sx = cx + dx * (t - 34);
      const sy = cy + dy * (t - 34);
      const rays = Array.from({ length: 12 }, (_, i) => {
        const a = i * 30 * RAD;
        return `<line x1="${f(sx + Math.cos(a) * 9)}" y1="${f(sy + Math.sin(a) * 9)}" x2="${f(sx + Math.cos(a) * (i % 2 ? 13 : 16))}" y2="${f(sy + Math.sin(a) * (i % 2 ? 13 : 16))}"/>`;
      }).join("");
      void ex;
      void ey;
      return `<g class="sun"><circle cx="${f(sx)}" cy="${f(sy)}" r="6.5"/>${rays}</g>`;
    })
    .join("");

  // --- compass rose
  const crx = compact ? W - M - 92 : W - M - 104;
  const cry = compact ? M + 104 : M + 110;
  const cr = compact ? 50 : 56;
  const rosePts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5;
    const long = i % 4 === 0 ? cr : i % 2 === 0 ? cr * 0.62 : cr * 0.42;
    const [dx, dy] = dir(a);
    const [lx, ly] = dir(a - 11.25);
    const [rx, ry] = dir(a + 11.25);
    const w = i % 4 === 0 ? 8 : 5;
    const tip = `${f(crx + dx * long)},${f(cry + dy * long)}`;
    const l = `${f(crx + lx * w)},${f(cry + ly * w)}`;
    const r = `${f(crx + rx * w)},${f(cry + ry * w)}`;
    // half of each point is hatched, as on old charts
    rosePts.push(`<polygon class="rp-d" points="${f(crx)},${f(cry)} ${l} ${tip}"/><polygon class="rp-l" points="${f(crx)},${f(cry)} ${r} ${tip}"/>`);
  }
  const rose = `<g class="rose">
    <circle cx="${crx}" cy="${cry}" r="${cr + 8}" class="thin"/><circle cx="${crx}" cy="${cry}" r="${cr + 3}" class="thin"/>
    ${rosePts.join("")}
    <circle cx="${crx}" cy="${cry}" r="3" class="ink-fill"/>
    <text class="cap" x="${crx}" y="${cry - cr - 14}" text-anchor="middle">Septentrio</text>
  </g>`;

  // --- cartouche
  const cw = compact ? 470 : 430;
  const ch = compact ? 118 : 118;
  const ctx = compact ? M + 30 : W / 2 - cw / 2;
  const cty = compact ? M + 34 : M + 34;
  const cartouche = `<g class="cart">
    <path class="cart-frame" d="M ${ctx + 18} ${cty} H ${ctx + cw - 18} q 18 0 18 18 v ${ch - 36} q 0 18 -18 18 H ${ctx + 18} q -18 0 -18 -18 v ${-(ch - 36)} q 0 -18 18 -18 Z"/>
    <path class="thin" d="M ${ctx + 26} ${cty + 7} H ${ctx + cw - 26} q 12 0 12 12 v ${ch - 38} q 0 12 -12 12 H ${ctx + 26} q -12 0 -12 -12 v ${-(ch - 38)} q 0 -12 12 -12 Z"/>
    <path class="curl" d="M ${ctx - 4} ${cty + ch / 2} c -16 -10 -16 -30 2 -32 c 12 -1 14 14 4 16 M ${ctx + cw + 4} ${cty + ch / 2} c 16 -10 16 -30 -2 -32 c -12 -1 -14 14 -4 16"/>
    <text class="title" x="${ctx + cw / 2}" y="${cty + (compact ? 44 : 44)}" text-anchor="middle">Ichnographia Fani Solis</text>
    <text class="sub" x="${ctx + cw / 2}" y="${cty + (compact ? 72 : 70)}" text-anchor="middle">${compact ? "Plan of an imagined sanctuary, with the lines of the solstices" : "An imagined sanctuary and its solstice lines"}</text>
    <text class="sub2" x="${ctx + cw / 2}" y="${cty + (compact ? 96 : 92)}" text-anchor="middle">ad lat. ${fmtLat(lat)} · London's latitude</text>
  </g>`;

  // --- scale bar ("scala pedum")
  const sbx = compact ? W / 2 + 60 : W / 2 + 50;
  const sby = H - M - 70;
  const seg = 44;
  const scale = `<g class="scale">
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${sbx + i * seg}" y="${sby}" width="${seg}" height="7" class="${i % 2 ? "sb-l" : "sb-d"}"/>`).join("")}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<text class="tiny" x="${sbx + i * seg}" y="${sby + 22}" text-anchor="middle">${i * 50}</text>`).join("")}
    <text class="cap" x="${sbx + seg * 2.5}" y="${sby - 8}" text-anchor="middle">Scala pedum</text>
  </g>`;

  // cardinal names on the frame
  const [fx0, fy0, fx1, fy1] = frame;
  const cardinals = `
    <text class="cap" x="${fx1 - 10}" y="${cy - 8}" text-anchor="end">Oriens</text>
    <text class="cap" x="${fx0 + 10}" y="${cy - 8}">Occidens</text>
    <text class="cap" x="${cx}" y="${fy1 - 10}" text-anchor="middle">Meridies</text>`;

  const notes = compact
    ? `<text class="note" x="${M + 30}" y="${cy + 70}">Vici posteriores</text><text class="note en" x="${M + 30}" y="${cy + 88}">the later town</text>`
    : `<text class="note" x="${fx0 + 16}" y="${cy + 62}">Vici posteriores</text><text class="note en" x="${fx0 + 16}" y="${cy + 80}">the later town, its streets</text><text class="note en" x="${fx0 + 16}" y="${cy + 96}">laid along the same line</text>
       <text class="note" x="${fx1 - 12}" y="${cy + 62}" text-anchor="end">Lineae ad horizontem planum ductae</text><text class="note en" x="${fx1 - 12}" y="${cy + 80}" text-anchor="end">lines drawn to a flat horizon</text>`;

  // Monument labels
  const [tlx, tly] = P(juneRise, compact ? 236 : 240);
  const [vx, vy] = P(decRise, 262);
  const monLabels = compact
    ? ""
    : `<text class="note" x="${f(tlx + 52)}" y="${f(tly + 40)}">Aedes</text>
       <text class="note" x="${f(vx + uy * 46)}" y="${f(vy - ux * 46)}" text-anchor="start">Via sacra</text>`;

  return `<svg id="${id}" class="plan${compact ? " plan-compact" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg">
<title id="${id}-t">An imagined sanctuary with its solstice sightlines</title>
<desc id="${id}-d">An antiquarian-style ground plan of an invented stone ring, avenue and temple. Lines run out to midwinter sunrise (${Math.round(decRise)}°), midwinter sunset (${Math.round(360 - decRise)}°), midsummer sunrise (${Math.round(juneRise)}°) and midsummer sunset (${Math.round(360 - juneRise)}°), computed for ${fmtLat(lat)}.</desc>
<defs>
  <radialGradient id="${id}-vig" cx="50%" cy="48%" r="70%"><stop offset="0.55" stop-color="#ead9b3" stop-opacity="0"/><stop offset="1" stop-color="#b88f55" stop-opacity=".55"/></radialGradient>
  ${paper ? `<pattern id="${id}-paper" width="600" height="600" patternUnits="userSpaceOnUse"><image href="${paper}" width="600" height="600"/></pattern>` : `<filter id="${id}-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .16  0 0 0 -1.1 .62"/>
  </filter>
  <filter id="${id}-blot" x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="3"/>
    <feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .18  0 0 0 1.6 -.9"/>
  </filter>
  <filter id="${id}-ink" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="11" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`}
  <pattern id="${id}-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="4" stroke="#3b2a17" stroke-width="1.1"/></pattern>
  <pattern id="${id}-hatch2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><line x1="0" y1="0" x2="0" y2="5" stroke="#3b2a17" stroke-width=".8"/></pattern>
  <clipPath id="${id}-town"><path d="${townClip}"/></clipPath>
  <clipPath id="${id}-sheet"><rect x="${fx0}" y="${fy0}" width="${fx1 - fx0}" height="${fy1 - fy0}"/></clipPath>
</defs>
<style>
  #${id} text { font-family: "Fraunces Variable", Georgia, "Times New Roman", serif; fill: #3b2a17; }
  #${id} .ink { fill: none; stroke: #3b2a17; stroke-linecap: round; stroke-linejoin: round; }
  #${id} .stones polygon, #${id} .altar rect { fill: url(#${id}-hatch); stroke: #3b2a17; stroke-width: 1.3; }
  #${id} .stones-big polygon { fill: url(#${id}-hatch); stroke: #3b2a17; stroke-width: 1.6; }
  #${id} .bank { stroke: #3b2a17; stroke-width: .9; fill: none; }
  #${id} .town line { stroke: #7a5a33; stroke-width: 1; opacity: .38; }
  #${id} .sl { stroke-width: 1.5; fill: none; stroke-dasharray: 1; stroke-dashoffset: 0; }
  #${id} .sl.winter { stroke: #7a2914; }
  #${id} .sl.summer { stroke: #8a5a12; stroke-width: 1.2; }
  #${id} .eq { stroke: #3b2a17; stroke-width: 1.1; stroke-dasharray: 2 6; opacity: .7; }
  #${id} .lab { font-style: italic; }
  #${id} .lab.la { font-size: ${compact ? 15.5 : 17}px; }
  #${id} .lab.en { font-size: 12.5px; font-style: normal; letter-spacing: .12em; text-transform: uppercase; fill: #6b4f2c; }
  #${id} .cap { font-size: ${compact ? 16 : 13}px; letter-spacing: .22em; text-transform: uppercase; fill: #5a4126; }
  #${id} .note { font-size: ${compact ? 18 : 15}px; font-style: italic; }
  #${id} .note.en { font-size: ${compact ? 14 : 12}px; font-style: normal; fill: #6b4f2c; }
  #${id} .tiny { font-size: 10.5px; fill: #5a4126; }
  #${id} .title { font-size: ${compact ? 30 : 30}px; font-style: italic; letter-spacing: .02em; }
  #${id} .sub { font-size: ${compact ? 15 : 15}px; fill: #4a3620; }
  #${id} .sub2 { font-size: ${compact ? 13 : 12.5}px; letter-spacing: .14em; text-transform: uppercase; fill: #6b4f2c; }
  #${id} .cart-frame { fill: #efe2c3; stroke: #3b2a17; stroke-width: 1.6; }
  #${id} .thin { fill: none; stroke: #3b2a17; stroke-width: .8; }
  #${id} .curl { fill: none; stroke: #3b2a17; stroke-width: 1.4; }
  #${id} .rp-d { fill: #3b2a17; } #${id} .rp-l { fill: url(#${id}-hatch2); stroke: #3b2a17; stroke-width: .8; }
  #${id} .ink-fill { fill: #3b2a17; }
  #${id} .sb-d { fill: #3b2a17; } #${id} .sb-l { fill: #efe2c3; stroke: #3b2a17; stroke-width: .8; }
  #${id} .sun circle { fill: #efe2c3; stroke: #7a2914; stroke-width: 1.3; } #${id} .sun line { stroke: #7a2914; stroke-width: 1.2; }
  #${id} .wall { fill: url(#${id}-hatch); stroke: #3b2a17; stroke-width: 1.5; } #${id} .cella { fill: #ead9b3; stroke: #3b2a17; stroke-width: 1.2; }
  #${id} .temple circle { fill: #3b2a17; }
  /* Draw-on only where it is cheap: each frame repaints the whole plan, which on
     phones competes with scrolling. Touch devices get the finished drawing. */
  @media (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) {
    #${id} .sl { stroke-dashoffset: 1; animation: ${id}-draw 2.6s ease-out .4s forwards; }
    #${id} .sl.summer { animation-delay: 1.1s; }
  }
  @keyframes ${id}-draw { to { stroke-dashoffset: 0; } }
</style>
${paper
  ? `<rect width="${W}" height="${H}" fill="url(#${id}-paper)"/>`
  : `<rect width="${W}" height="${H}" fill="#ead9b3"/>
<rect width="${W}" height="${H}" filter="url(#${id}-blot)" opacity=".5"/>
<rect width="${W}" height="${H}" filter="url(#${id}-grain)" opacity=".55"/>`}
<rect width="${W}" height="${H}" fill="url(#${id}-vig)"/>
<g${paper ? "" : ` filter="url(#${id}-ink)"`}>
  <rect class="ink" x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}" stroke-width="2.4"/>
  <rect class="ink" x="${M + 6}" y="${M + 6}" width="${W - 2 * M - 12}" height="${H - 2 * M - 12}" stroke-width=".8"/>
  <rect class="ink" x="${fx0}" y="${fy0}" width="${fx1 - fx0}" height="${fy1 - fy0}" stroke-width="1.2"/>
  <g class="town" clip-path="url(#${id}-town)"><g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(gridAng)})">${gridLines.join("")}</g></g>
  <g clip-path="url(#${id}-sheet)">
    <line class="eq" x1="${f(eqW[0])}" y1="${f(eqW[1])}" x2="${f(eqE[0])}" y2="${f(eqE[1])}"/>
    ${sight}
  </g>
  <circle class="bank" cx="${cx}" cy="${cy}" r="${f(bankIn)}"/>
  <circle class="bank" cx="${cx}" cy="${cy}" r="${f(bankOut + 3)}" stroke-dasharray="3 3"/>
  <g class="bank">${hach.join("")}</g>
  <g class="stones">${ring.join("")}${avenue.join("")}${marker}</g>
  <g class="stones-big">${inner.join("")}</g>
  <g class="altar">${altar}</g>
  <g class="temple">${temple}</g>
  ${suns}
  ${rose}
  ${scale}
</g>
${labels}
${cartouche}
${cardinals}
${notes}
${monLabels}
<text class="lab" x="${f(eqE[0] - 12)}" y="${f(cy + 24)}" text-anchor="end" font-size="${compact ? 15 : 13}">linea aequinoctialis</text>
</svg>`;
}
