// The home-page hero: midwinter sunrise at the end of a street, as a storybook plate.
// Drawn with Inkloop's Rune kit (./rune, MIT). render.mjs exports it to public/hero/.
import { createPen } from "./rune/pen.js";
import { createPaper } from "./rune/paper.js";
import { INK, IVORY } from "./rune/pigment.js";
import { seeded } from "./rune/random.js";
import { leaf, rose, spark } from "./rune/ornament.js";
import { bird, cat, chapel, child, fir, gateway, hall, house, stone, tomb, towers } from "./places.js";

const TAU = Math.PI * 2;
const PIGMENTS = {
  snow: ["#f6f1e4", "#dfe3e2", "#fffdf6"],
  dawn: ["#f7cf83", "#efb25c", "#fff0c4"],
  peach: ["#f2a65f", "#de7f45", "#fbcd8d"],
  coral: ["#dd6a4b", "#b9433f", "#f39a6b"],
  dusk: ["#8c3a5e", "#5f2350", "#b95f74"],
  violet: ["#41306a", "#271c4c", "#66508e"],
  night: ["#1d2b5c", "#111a3d", "#34508a"],
  gold: ["#f3b52f", "#d98a1e", "#ffe08a"],
  frost: ["#cfdcdf", "#a9c0ca", "#f1f4ee"],
  road: ["#f0c15a", "#dc9b3a", "#ffe6a3"],
};

// Wide plate for desktops, tall one for phones: same drawings, different staging.
const LAYOUTS = {
  wide: {
    W: 1600, H: 960, sun: [800, 372, 150], horizon: 520, frame: 30,
    road: { top: 46, bottom: 236 },
    bands: [4.3, 3.45, 2.72, 2.1, 1.6], stars: 46,
    ridge: (t) => [1055 + t * 330, 497 - Math.sin(t * 2.6) * 34, 0.92 - t * 0.12],
    left: [
      ["fir", 78, 566, 0.7], ["fir", 126, 552, 0.5], ["tomb", 244, 618, 0.86], ["house", 600, 604, 0.66, { roof: "alga", seed: "far" }],
      ["chapel", 500, 768, 1.1], ["house", 238, 846, 1.1, { roof: "red", seed: "near" }], ["fir", 84, 800, 1.2], ["fir", 134, 856, 0.8], ["fir", 398, 892, 0.7],
    ],
    right: [
      ["fir", 62, 584, 0.62], ["house", 118, 616, 0.72, { roof: "carmine", seed: "rfar", dormer: false }], ["gateway", 478, 640, 0.86], ["fir", 620, 566, 0.46],
      ["hall", 268, 800, 1.16], ["fir", 78, 846, 1.1], ["fir", 452, 884, 0.74],
    ],
    stones: [[588, 856, 0.98, "s1"], [1012, 856, 0.98, "s2"]],
    child: [774, 884, 1.02], cat: [868, 890, 0.9],
    paths: [[250, 634, 706, 660], [608, 604, 742, 612], [530, 770, 662, 800], [238, 848, 610, 896], [1122, 642, 908, 668], [1332, 802, 964, 838], [1482, 618, 896, 636]],
    birds: [[560, 190, 0.8, 4], [612, 222, 0.6, -6], [520, 236, 0.5, 0], [1080, 176, 0.62, 3]],
    moon: [180, 168, 1],
  },
  tall: {
    W: 900, H: 1160, sun: [450, 400, 160], horizon: 566, frame: 26,
    road: { top: 48, bottom: 226 },
    bands: [2.86, 2.52, 2.2, 1.9, 1.58], stars: 40,
    ridge: (t) => [588 + t * 250, 548 - Math.sin(t * 2.6) * 26, 0.72 - t * 0.08],
    left: [
      ["fir", 62, 604, 0.56], ["tomb", 136, 664, 0.76], ["chapel", 252, 838, 0.84], ["fir", 66, 800, 0.86], ["house", 128, 988, 1.02, { roof: "red", seed: "near" }], ["fir", 226, 1010, 0.56],
    ],
    right: [
      ["fir", 52, 616, 0.5], ["gateway", 250, 682, 0.74], ["house", 88, 716, 0.7, { roof: "carmine", seed: "rfar", dormer: false }], ["hall", 176, 922, 0.98], ["fir", 60, 1012, 0.8],
    ],
    stones: [[262, 1048, 0.92, "s1"], [640, 1048, 0.92, "s2"]],
    child: [424, 1078, 1.12], cat: [524, 1084, 0.98],
    paths: [[136, 676, 378, 704], [275, 840, 330, 862], [128, 990, 292, 1010], [650, 684, 512, 708], [724, 924, 588, 946], [812, 718, 518, 742]],
    birds: [[232, 224, 0.8, 4], [282, 258, 0.6, -6], [664, 214, 0.62, 3]],
    moon: [118, 134, 0.86],
  },
};

const DRAW = { fir: (p, o, s) => fir(p, s), tomb, chapel, gateway, hall, house: (p, o) => house(p, o) };

/** Scalloped ring around the sun. */
function scallop(pen, cx, cy, r, n, depth, fill, edge = INK, width = 2.2) {
  const path = [cx + r, cy];
  for (let i = 1; i <= n; i++) {
    const a = (i / n) * TAU;
    const m = ((i - 0.5) / n) * TAU;
    path.push([cx + Math.cos(m) * (r + depth), cy + Math.sin(m) * (r + depth), cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  pen.shape(path, fill, edge, width, 0.8);
}

function sky(pen, L) {
  const [cx, cy, r] = L.sun;
  pen.seed("sky");
  pen.shape([0, 0, L.W, 0, L.W, L.H, 0, L.H], "night", null);
  for (const [i, k] of L.bands.entries()) {
    const fill = ["violet", "dusk", "coral", "peach", "dawn"][i];
    scallop(pen, cx, cy, r * k, Math.round(13 + k * 5), r * 0.2, fill);
    scallop(pen, cx, cy, r * k - 9, Math.round(13 + k * 5), r * 0.2, null, "gold", 2.1);
  }
  const roll = seeded("stars" + L.W);
  for (let i = 0, n = 0; i < 900 && n < L.stars; i++) {
    const x = roll(L.frame + 24, L.W - L.frame - 24);
    const y = roll(L.frame + 24, L.horizon - 60);
    const d = Math.hypot(x - cx, y - cy);
    if (d < r * L.bands[2] * 1.12 || Math.hypot(x - L.moon[0], y - L.moon[1]) < 84) continue;
    if (n % 3) pen.dot(x, y, roll(1.2, 2.6), undefined, IVORY);
    else spark(pen, x, y, roll(7, 14), "gold");
    n++;
  }
  // the old moon, on its way out
  pen.at(L.moon[0], L.moon[1], -0.35, () => {
    pen.shape([12, -44, [-40, -38, -40, 38, 12, 44], [-14, 24, -14, -24, 12, -44]], "shell", INK, 2.4);
    pen.line([-20, -20, [-30, 2, -14, 26]], IVORY, 2.6);
    pen.line([-9, -8, [-5, -4, -1, -8]], INK, 1.9);
    pen.line([-10, 12, [-6, 17, 1, 14]], INK, 1.9);
  }, L.moon[2]);
}

function rays(pen, L) {
  const [cx, cy, r] = L.sun;
  pen.seed("rays");
  for (let i = 0; i < 32; i++)
    pen.at(cx, cy, (i / 32) * TAU, () => {
      if (i % 2) {
        pen.shape([-11, -r * 0.96, [-22, -r * 1.16, -3, -r * 1.24], [10, -r * 1.33, 2, -r * 1.48], [24, -r * 1.3, 10, -r * 1.17], [6, -r * 1.08, 12, -r * 0.96]], "ember", INK, 2);
        pen.line([2, -r * 1.02, [-6, -r * 1.14, 6, -r * 1.26]], "gold", 2.2);
      } else {
        pen.shape([-15, -r * 0.95, 0, -r * (i % 4 ? 1.44 : 1.62), 15, -r * 0.95], "gold", INK, 2.3);
        pen.shape([0, -r * (i % 4 ? 1.44 : 1.62), 15, -r * 0.95, 1, -r * 0.95], "saffron", null);
        pen.line([-5, -r * 1.05, -1, -r * 1.34], IVORY, 2);
      }
    });
}

function sunFace(pen, L) {
  const [cx, cy, r] = L.sun;
  pen.seed("sun");
  pen.at(cx, cy, 0, () => {
    const { shape, line, oval, hatch, dot } = pen;
    oval(0, 0, 100, 100, "brass", INK, 2.4, 0.6);
    oval(0, 0, 92, 92, "gold", INK, 1.8, 0.6);
    for (let i = 0; i < 40; i++) pen.at(0, 0, (i / 40) * TAU, () => dot(0, -96, 1.7, 1.7, i % 2 ? IVORY : "red"));
    // forehead sunburst
    for (let i = -3; i <= 3; i++) pen.at(0, -42, i * 0.42, () => shape([-4, -10, 0, i % 2 ? -26 : -34, 4, -10], "ember", INK, 1));
    oval(0, -45, 7, 7, "red", INK, 1.4);
    // brows, nose, waking eyes
    for (const s of [-1, 1]) {
      line([s * 9, -21, [s * 28, -37, s * 53, -20]], INK, 3.4);
      shape([s * 16, -8, [s * 32, -23, s * 50, -6], [s * 32, 4, s * 16, -8]], IVORY, INK, 1.9);
      oval(s * 32, -8, 6.4, 6.6, "blue", INK, 1.3);
      dot(s * 32, -8, 3, 3.2);
      dot(s * 32 + 2, -10.5, 1.3, 1.3, IVORY);
      line([s * 14, -9, [s * 32, -25, s * 52, -6]], INK, 2.8);
      line([s * 18, 1, [s * 33, 10, s * 48, 0]], "bronze", 1.6);
      oval(s * 53, 20, 15, 11.5, "coral", null, 0);
      hatch(s * 53 - 9, 15, 5, 9, 4, -3, "crimson", 0.6, 1);
      line([s * 72, -34, [s * 84, 0, s * 68, 40]], "bronze", 1.6, 0.8);
    }
    line([-9, -20, [-5, 4, -11, 17], [-10, 25, 0, 24], [11, 25, 10, 16]], INK, 2.1);
    line([2, -16, 4, 14], IVORY, 2.6);
    // smile
    shape([-27, 38, [-12, 34, 0, 39], [12, 34, 27, 38], [2, 60, -27, 38]], "red", INK, 2);
    line([-27, 38, [0, 47, 27, 38]], INK, 2);
    line([-33, 34, [-31, 39, -27, 39]], INK, 2);
    line([33, 34, [31, 39, 27, 39]], INK, 2);
    line([-8, 62, [0, 65, 9, 61]], "bronze", 1.8);
    line([-74, -42, [-58, -72, -26, -83]], IVORY, 4);
  }, r / 100);
}

function land(pen, L) {
  const { W, H, horizon: h } = L;
  const [cx] = L.sun;
  const { shape, line } = pen;
  const { top, bottom } = L.road;
  pen.seed("land");
  const m = W / 1600;
  // far hills, dipping where the street meets the sky
  shape([0, h - 26, [W * 0.1, h - 76, W * 0.22, h - 30], [W * 0.32, h - 2, W * 0.4, h - 12], cx, h + 16, W, h + 40, W, H, 0, H], "frost", INK, 2.4);
  const [rx0] = L.ridge(0);
  shape([cx + top, h + 12, [rx0 - 30 * m, h - 4, rx0, L.ridge(0)[1] + 4], ...Array.from({ length: 12 }, (_, i) => L.ridge((i + 1) / 12)).flatMap(([x, y]) => [x, y + 4]), W, h - 20, W, h + 70, cx + top, h + 40], "zinc", INK, 2.4);
  towers(pen, L.ridge);
  // near snowfields
  shape([0, h + 22, [W * 0.2, h - 4, W * 0.36, h + 16], cx, h + 20, [W * 0.68, h + 2, W * 0.82, h + 22], W, h + 12, W, H, 0, H], "snow", INK, 2.2);
  const roll = seeded("drift" + W);
  for (let i = 0; i < 46; i++) {
    const y = roll(h + 40, H - 40);
    const k = (y - h) / (H - h);
    const half = top + (bottom - top) * k;
    const s = roll() < 0.5 ? -1 : 1;
    const x = cx + s * roll(half + 30, W / 2 - 50);
    line([x, y, [x + 18, y - 5, x + roll(30, 70), y + roll(-2, 3)]], "zinc", roll(1, 2), 0.8);
  }
  // the golden street
  const edge = (y, s) => cx + s * (top + (bottom - top) * ((y - h - 6) / (H - h - 6)));
  shape([edge(h + 6, -1), h + 6, edge(h + 6, 1), h + 6, edge(H, 1), H, edge(H, -1), H], "road", INK, 2.8);
  let y = h + 12;
  for (let row = 0; y < H; row++) {
    const k = (y - h) / (H - h);
    const d = 8 + k * 25;
    const l = edge(y + d / 2, -1) + 5;
    const w = edge(y + d / 2, 1) - 5 - l;
    const n = 5 + (row % 2);
    let x = l;
    for (let i = 0; i < n; i++) {
      const c = i === n - 1 ? l + w - x : (w / n) * roll(0.8, 1.2);
      const g = 1.5 + k * 1.6;
      const mid = Math.abs(x + c / 2 - cx) / (w / 2);
      const fill = mid < 0.42 ? (roll() < 0.6 ? "dawn" : "shell") : roll() < 0.45 ? "gold" : roll() < 0.6 ? "road" : "peach";
      shape([x + g, y + d * 0.3, x + g + c * 0.16, y + g, x + c * 0.82, y + g + roll(-1, 1), x + c - g, y + d * 0.36, x + c - g - 1, y + d * 0.8, x + c * 0.78, y + d - g, x + c * 0.2, y + d - g + roll(-1, 1), x + g, y + d * 0.75], fill, INK, 1 + k * 1.2, 0.5);
      if (k > 0.12) line([x + c * 0.24, y + g + d * 0.14, x + c * 0.62, y + g + d * 0.12], IVORY, 1 + k * 1.4, 0.9);
      x += c;
    }
    y += d;
  }
  // snow banked against the kerbs
  for (const s of [-1, 1]) {
    const inner = [];
    const outer = [];
    for (let i = 0; i <= 26; i++) {
      const yy = h + 6 + ((H - h) * i) / 26;
      const k = i / 26;
      inner.push(edge(yy, s) - s * roll(-1, 5) * (0.4 + k), yy);
      outer.unshift([edge(yy, s) + s * (6 + 22 * k), yy]);
    }
    shape([...inner, ...outer.flat()], "snow", INK, 1.8);
  }
}

/** Stepping stones from each door to the street. */
function paths(pen, L) {
  for (const [x, y, u, v] of L.paths) {
    const roll = seeded("path" + x + y);
    const n = Math.round(Math.abs(u - x) / 23);
    const w = 7.5 + ((y - L.horizon) / (L.H - L.horizon)) * 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const ease = t * t * (3 - 2 * t);
      const py = y + 7 + (v - y) * ease;
      const half = L.road.top + ((L.road.bottom - L.road.top) * (py - L.horizon - 6)) / (L.H - L.horizon - 6);
      if (Math.abs(x + (u - x) * t - L.sun[0]) < half + 22) break; // stop at the kerb
      pen.oval(x + (u - x) * t + roll(-3, 3), y + 7 + (v - y) * ease + roll(-2.5, 2.5), w * roll(0.8, 1.1), w * 0.42 * roll(0.85, 1.15), roll() < 0.55 ? "dawn" : "shell", INK, 1.4);
    }
  }
}

/** Low sun: every shadow runs away from it, long and blue across the snow. */
function castShadow(pen, L, x, y, w, len) {
  const dx = (x - L.sun[0]) / 700;
  pen.seed("shade" + x);
  pen.shape([x - w, y - 2, x + w, y - 2, x + w * 1.12 + dx * len, y + len, x - w * 1.12 + dx * len, y + len * 0.96], "frost", null, 0, 1.4);
  for (let i = 0; i < w / 7; i++) {
    const t = -1 + (i * 14) / w;
    pen.line([x + t * w, y + 3, x + t * w * 1.08 + dx * len * 0.9, y + len * 0.85], "zinc", 1.2, 0.55);
  }
}

function people(pen, L) {
  const shadow = (x, y, w, len, s) => {
    pen.shape([x - w, y - 3, x + w, y - 3, [x + w * 1.4, y + len * 0.6, x + w * 0.9 + s, y + len], [x + s, y + len + 9, x - w * 0.9 + s, y + len], [x - w * 1.4, y + len * 0.6, x - w, y - 3]], "bronze", null, 0, 0.8, 0.6);
  };
  const [x, y, s] = L.child;
  const [u, v, k] = L.cat;
  shadow(x, y, 26 * s, 92 * s, -14);
  shadow(u, v, 17 * k, 62 * k, 10);
  pen.at(x, y, 0, () => child(pen), s);
  pen.at(u, v, 0, () => cat(pen), k);
}

/** Roses, leaves and a jewelled gold band around the plate. */
function border(pen, L) {
  const { W, H, frame: f } = L;
  const { shape, line } = pen;
  pen.seed("border");
  const side = (a, b, fill, w) => {
    shape([a, a, W - a, a, W - b, b, b, b], fill, INK, w);
    shape([a, H - a, W - a, H - a, W - b, H - b, b, H - b], fill, INK, w);
    shape([a, a, b, b, b, H - b, a, H - a], fill, INK, w);
    shape([W - a, a, W - b, b, W - b, H - b, W - a, H - a], fill, INK, w);
  };
  side(1, f, "brass", 2);
  side(f * 0.24, f * 0.8, "carmine", 1.6);
  const gem = (x, y, i) => shape([x - 9, y, x, y - f * 0.2, x + 9, y, x, y + f * 0.2], i % 3 ? "gold" : "turquoise", INK, 1.4);
  const gemV = (x, y, i) => shape([x - f * 0.2, y, x, y - 9, x + f * 0.2, y, x, y + 9], i % 3 ? "gold" : "turquoise", INK, 1.4);
  const nx = Math.round(W / 31);
  const ny = Math.round(H / 31);
  for (let i = 1; i < nx; i++) for (const y of [f * 0.52, H - f * 0.52]) gem((W * i) / nx, y, i);
  for (let i = 1; i < ny; i++) for (const x of [f * 0.52, W - f * 0.52]) gemV(x, (H * i) / ny, i);
  line([f + 3, f + 3, W - f - 3, f + 3], IVORY, 1.6, 0.7);

  const corner = (dir) => {
    const b = f * 0.5;
    for (const [x, y, a, s] of [[118, 6, 1.7, 1.2], [92, 12, 2.3, 1.1], [150, 0, 1.45, 0.9], [6, 118, -3.05, 1.2], [12, 92, 2.5, 1.1], [0, 150, 3.2, 0.9], [44, 44, 2.35, 1.5], [70, 28, 1.95, 1.2], [28, 70, 2.75, 1.2]]) leaf(pen, x + b * 0.4, y + b * 0.4, a, s * 1.12, s > 1.15 ? "jade" : "alga");
    rose(pen, 32 + b * 0.4, 32 + b * 0.4, 1.7);
    rose(pen, 88 + b * 0.4, 14 + b * 0.4, 0.95);
    rose(pen, 14 + b * 0.4, 88 + b * 0.4, 0.95);
  };
  const k = L.W > 1000 ? 1 : 0.86;
  pen.at(0, 0, 0, corner, k);
  pen.at(W, 0, 0, corner, -k, k);
  pen.at(0, H, 0, corner, k, -k);
  pen.at(W, H, 0, corner, -k, -k);
}

function front(pen, L) {
  sunFace(pen, L);
  land(pen, L);
  for (const b of L.birds) bird(pen, ...b);
  // rows from far to near; the right-hand side is mirrored so every wall catches the sun
  const things = [
    ...L.left.map((t) => [...t.slice(0, 5), 1]),
    ...L.right.map(([n, x, y, s, o]) => [n, L.W - x, y, s, o, -1]),
    ...L.stones.map(([x, y, s, seed], i) => ["stone", x, y, s, seed, i ? -1 : 1]),
  ].sort((a, b) => a[2] - b[2]);
  const WIDTH = { tomb: 165, hall: 130, gateway: 118, chapel: 80, house: 60, fir: 20, stone: 20 };
  for (const [name, x, y, s] of things) castShadow(pen, L, x, y, WIDTH[name] * s, (name === "fir" || name === "stone" ? 34 : 46) * s);
  paths(pen, L);
  for (const [name, x, y, s, o, dir] of things) {
    pen.at(x, y, 0, () => (name === "stone" ? stone(pen, o) : DRAW[name](pen, o, `${name}${x}`)), s * dir, s);
    const roll = seeded("foot" + x + y);
    const w = WIDTH[name] * s * 1.06;
    for (let i = 0; i < w / 9; i++) {
      const u = x + roll(-w, w);
      pen.line([u - 9, y + roll(1, 9), u + roll(6, 22), y + roll(2, 9)], "smoke", roll(1, 2.1), 0.7);
    }
  }
  people(pen, L);
  border(pen, L);
}

/** Paint one layer ("sky" | "rays" | "front") or the whole plate ("all") at `scale`. */
export function paint(canvas, layout, layer, scale) {
  const L = LAYOUTS[layout];
  canvas.width = Math.round(L.W * scale);
  canvas.height = Math.round(L.H * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const pen = createPen(ctx, PIGMENTS);
  if (layer === "sky" || layer === "all") sky(pen, L);
  if (layer === "rays" || layer === "all") rays(pen, L);
  if (layer === "front" || layer === "all") front(pen, L);
  // paper tooth shows through the pigment, as on a printed page
  ctx.globalCompositeOperation = "source-atop";
  createPaper(ctx).weather(L.W, L.H);
  return { width: L.W, height: L.H, sun: L.sun };
}
