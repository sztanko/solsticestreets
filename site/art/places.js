// The buildings and figures of the hero scene, drawn with Inkloop's Rune kit (./rune, MIT).
// Every one stands on y = 0, centred on x = 0, lit from the right: mirror it with at(..., -1, 1).
import { INK, IVORY } from "./rune/pigment.js";
import { seeded } from "./rune/random.js";

const TAU = Math.PI * 2;

/** Snow lying along a polyline: smooth on top, dripping underneath. */
function snow(pen, pts, depth, seed) {
  const roll = seeded(seed);
  const top = [];
  const under = [];
  for (let i = 0; i < pts.length - 2; i += 2) {
    const [x, y, u, v] = pts.slice(i, i + 4);
    const n = Math.max(2, Math.round(Math.hypot(u - x, v - y) / 11));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n;
      top.push(x + (u - x) * t, y + (v - y) * t - depth * 0.55 + roll(-0.8, 0.8));
      under.push([x + (u - x) * t, y + (v - y) * t + (j % 2 ? depth * roll(0.7, 1.25) : depth * 0.15)]);
    }
  }
  pen.shape([...top, ...under.reverse().flat()], "snow", INK, 1.5, 0.4);
}

/** Arched, lit window. */
function lit(pen, x, y, w, h) {
  const { shape, line } = pen;
  const arch = (k) => [x - w - k, y + k, x - w - k, y - h * 0.55, [x - w - k, y - h - k, x, y - h - k], [x + w + k, y - h - k, x + w + k, y - h * 0.55], x + w + k, y + k];
  shape(arch(2.6), "wood", INK, 1.5);
  shape(arch(0), "saffron", INK, 1.1);
  line([x, y, x, y - h], INK, 1.3);
  line([x - w, y - h * 0.45, x + w, y - h * 0.45], INK, 1.2);
  line([x - w * 0.65, y - h * 0.2, x - w * 0.6, y - h * 0.75], IVORY, 1.5);
}

function door(pen, x, w, h, fill = "wood") {
  const { shape, line, dot } = pen;
  shape([x - w - 4, 0, x - w - 4, -h * 0.6, [x - w - 2, -h - 5, x, -h - 5], [x + w + 2, -h - 5, x + w + 4, -h * 0.6], x + w + 4, 0], "iron", INK, 1.7);
  shape([x - w, 0, x - w, -h * 0.6, [x - w, -h, x, -h], [x + w, -h, x + w, -h * 0.6], x + w, 0], fill, INK, 1.5);
  for (const k of [-0.4, 0.3]) line([x + w * k, -2, x + w * k, -h * 0.85], INK, 1);
  dot(x + w * 0.6, -h * 0.42, 1.8, 1.8, "ochre");
}

/** An ordinary half-timbered town house. */
export function house(pen, { w = 120, h = 84, roof = "red", seed = "house", dormer = true } = {}) {
  const { shape, line, band, hatch } = pen;
  const roll = seeded(seed);
  pen.seed(seed);
  const a = w / 2;
  const r = h * 0.82;
  shape([a * 0.35, -h - r * 0.6, a * 0.35, -h - r - 26, a * 0.35 + 18, -h - r - 26, a * 0.35 + 18, -h - r * 0.4], "iron", INK, 1.8);
  shape([a * 0.35 - 3, -h - r - 24, a * 0.35 - 3, -h - r - 32, a * 0.35 + 21, -h - r - 32, a * 0.35 + 21, -h - r - 24], "snow", INK, 1.4);
  shape([-a, 0, -a, -h, a, -h, a, 0], "chalk", INK, 2.3);
  shape([-a, 0, -a, -h, -a + w * 0.2, -h, -a + w * 0.17, 0], "flax", null, 0, 0.5, 0.75);
  for (const x of [-a + 3, -a + w * 0.33, a - w * 0.33, a - 3]) band(x, 1, x, -h, 6, "wood");
  band(-a, -h * 0.52, a, -h * 0.52, 6, "wood");
  for (const s of [-1, 1]) band(s * (a - 5), -h * 0.5, s * (a - w * 0.31), -h + 3, 4.5, "wood");
  lit(pen, -a + w * 0.18, -h * 0.12, 8, 24);
  lit(pen, a - w * 0.18, -h * 0.12, 8, 24);
  door(pen, 0, 11, h * 0.44);
  // roof with staggered tiles
  const eave = a + 13;
  const ridge = a - 13;
  shape([-eave, -h + 7, -ridge, -h - r, ridge, -h - r, eave, -h + 7], roof, INK, 2.5);
  for (let i = 1; i < 5; i++) {
    const y = -h + 7 - ((r + 7) * i) / 5;
    const k = eave - ((eave - ridge) * i) / 5;
    line([-k, y, k, y], INK, 1.2, 0.8);
    for (let x = -k + 8; x < k - 4; x += 12) line([x + (i % 2) * 5, y, x + (i % 2) * 5 + 1, y + 9], INK, 1, 0.65);
    if (i < 4) line([roll(0, k * 0.4), y + 4, roll(k * 0.5, k * 0.9), y + 4], "blush", 1.5, 0.8);
  }
  if (dormer) {
    shape([-20, -h - 2, -20, -h - r * 0.45, 0, -h - r * 0.86, 20, -h - r * 0.45, 20, -h - 2], "chalk", INK, 1.9);
    lit(pen, 0, -h - 6, 8, 25);
    band(-26, -h - r * 0.36, 1, -h - r * 0.94, 7, "wood");
    band(26, -h - r * 0.36, -1, -h - r * 0.94, 7, "wood");
    snow(pen, [-24, -h - r * 0.45, 0, -h - r * 0.97, 24, -h - r * 0.45], 7, seed + "d");
  }
  snow(pen, dormer ? [-ridge - 3, -h - r, -7, -h - r] : [-ridge - 3, -h - r, ridge + 3, -h - r], 10, seed + "s");
  if (dormer) snow(pen, [9, -h - r, ridge + 3, -h - r], 10, seed + "t");
  hatch(-a + 4, -16, 4, 14, 4, -3, INK, 0.5, 1);
}

/** A small parish church with a rose window. */
export function chapel(pen) {
  const { shape, line, oval, at, hatch, dot } = pen;
  pen.seed("chapel");
  // tower
  shape([-78, 0, -76, -196, -24, -196, -22, 0], "iron", INK, 2.6);
  shape([-78, 0, -76, -196, -62, -196, -62, 0], "ash", null, 0, 0.5, 0.45);
  for (const [x, y] of [[-68, -40], [-44, -62], [-66, -92], [-40, -118], [-58, -22], [-36, -30]]) line([x, y, x + 12, y, x + 12, y - 7], INK, 1.1, 0.7);
  shape([-83, -192, -83, -204, -17, -204, -17, -192], "chalk", INK, 1.8);
  shape([-84, -203, [-60, -236, -50, -300], [-40, -236, -16, -203]], "navy", INK, 2.6);
  for (let i = 1; i < 6; i++) line([-50 - (6 - i) * 5.4, -203 - i * 14, -50 + (6 - i) * 5.4, -203 - i * 14], "zinc", 1.2, 0.8);
  line([-44, -276, -24, -212], IVORY, 2.4);
  line([-50, -298, -50, -326], INK, 3.2);
  line([-58, -315, -42, -315], INK, 3.2);
  lit(pen, -50, -146, 9, 32);
  oval(-50, -98, 12, 12, "chalk", INK, 2);
  line([-50, -98, -50, -106], INK, 1.6);
  line([-50, -98, -43, -96], INK, 1.6);
  // nave
  shape([-26, 0, -26, -112, 28, -178, 82, -112, 82, 0], "chalk", INK, 2.6);
  shape([-26, 0, -26, -112, -8, -134, -10, 0], "flax", null, 0, 0.5, 0.7);
  shape([-34, -106, 28, -186, 90, -106, 82, -100, 28, -166, -26, -100], "blue", INK, 2);
  oval(28, -104, 26, 26, "iron", INK, 2.2);
  oval(28, -104, 21, 21, "navy", INK, 1.5);
  for (let i = 0; i < 8; i++)
    at(28, -104, (i * TAU) / 8, () => shape([-1, -5, [-9, -14, 0, -19], [9, -14, 1, -5]], i % 2 ? "saffron" : "red", INK, 1.1));
  dot(28, -104, 5, 5, "ochre");
  door(pen, 28, 16, 56, "carmine");
  hatch(56, -30, 5, 24, 4, -4, INK, 0.45, 1);
  snow(pen, [-37, -108, 28, -188, 93, -108], 9, "nave");
  snow(pen, [-84, -204, -66, -204], 6, "tower");
}

function spiral(pen, x, y, r, turns, color = INK, width = 1.8) {
  const p = [];
  for (let i = 0; i <= turns * 14; i++) {
    const t = i / (turns * 14);
    const a = t * turns * TAU;
    p.push(x + Math.cos(a) * r * t, y + Math.sin(a) * r * t);
  }
  pen.line(p, color, width, 1, 0.2);
}

/** A Neolithic passage tomb: quartz front, roof-box over the door, spiral-carved entrance stone. */
export function tomb(pen) {
  const { shape, line, oval } = pen;
  const roll = seeded("tomb");
  pen.seed("tomb");
  shape([-168, 0, [-160, -78, -96, -112, 0, -114], [96, -112, 160, -78, 168, 0]], "alga", INK, 2.7);
  for (let i = 0; i < 26; i++) {
    const x = roll(-135, 135);
    const y = -68 - roll(0, 36) * (1 - Math.abs(x) / 170);
    line([x, y, x + 3, y - 8, x + 5, y, x + 9, y - 6], "pine", 1.3, 0.9);
  }
  shape([-158, 0, -152, -52, [0, -72, 152, -52], 158, 0], "iron", INK, 2.2);
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 21; i++) {
      const x = -146 + i * 14.4 + (row % 2) * 6 + roll(-2, 2);
      if (Math.abs(x) < 34 || Math.abs(x) > 148) continue;
      oval(x, -10 - row * 13 - (1 - Math.abs(x) / 160) * row * 1.5, roll(5.5, 7.5), roll(4.6, 6), roll() < 0.8 ? "snow" : "zinc", INK, 1.1);
    }
  shape([-30, 0, -28, -62, 28, -62, 30, 0], "ash", INK, 2.2);
  shape([-15, 0, -14, -40, 14, -40, 15, 0], "saffron", INK, 2);
  shape([-15, 0, -14, -40, 14, -40, 6, -22, 7, 0], "shell", null);
  shape([-22, -39, -20, -47, 21, -48, 23, -39], "iron", INK, 1.8);
  shape([-14, -49, -14, -57, 14, -57, 14, -49], "saffron", INK, 1.6);
  shape([-24, -57, -20, -67, 21, -68, 25, -57], "iron", INK, 1.8);
  for (let i = -5; i <= 5; i++) if (i) shape([i * 30 - 13, 7, i * 30 - 10, -9, i * 30 + 9, -10, i * 30 + 13, 7], "iron", INK, 1.7);
  shape([-50, 15, -47, -12, [-20, -22, 4, -19], [36, -20, 48, -9], 51, 15], "chalk", INK, 2.4);
  spiral(pen, -26, 0, 11, 2.6);
  spiral(pen, 0, -4, 12, 2.6);
  spiral(pen, 27, 1, 11, 2.6);
  snow(pen, [-120, -88, -62, -108, 0, -114, 62, -108, 120, -88], 13, "mound");
}

/** An Egyptian temple gateway with flags, a winged sun and an obelisk. */
export function gateway(pen) {
  const { shape, line, oval, dot, band } = pen;
  const roll = seeded("gate");
  pen.seed("gate");
  for (const x of [-92, -46, 46, 92]) {
    band(x, 0, x, -196, 5, "wood");
    shape([x, -194, x + 32, -188, x + 24, -181, x + 33, -174, x, -176], x < 0 ? "red" : "turquoise", INK, 1.7);
  }
  for (const s of [-1, 1]) {
    shape([s * 22, 0, s * 26, -146, s * 100, -146, s * 118, 0], "tawny", INK, 2.6);
    shape([s < 0 ? -118 : 22, 0, s < 0 ? -100 : 26, -146, s < 0 ? -84 : 38, -146, s < 0 ? -98 : 36, 0], "bronze", null, 0, 0.5, 0.5);
    shape([s * 22, -144, s * 17, -160, s * 109, -160, s * 104, -144], "shell", INK, 2);
    for (let i = 0; i < 8; i++) band(s * (25 + i * 10.5), -146, s * (24 + i * 11), -158, 5, ["blue", "red", "alga"][i % 3]);
    // a striding figure offering to the sun
    pen.at(s * 64, -28, 0, () => {
      line([-7, 0, 0, -30, 9, 0], "crimson", 4);
      shape([-9, -28, -12, -54, 11, -54, 8, -28], "crimson", INK, 1.4);
      shape([-8, -20, -8, -32, 9, -32, 13, -18], "chalk", INK, 1.3);
      line([10, -50, 24, -60], "crimson", 4);
      dot(0, -62, 6, 7, "crimson");
      shape([-7, -62, -8, -73, 7, -73, 4, -64], "blue", INK, 1.3);
      oval(27, -68, 7, 7, "saffron", INK, 1.6);
    }, -s, 1);
    for (let i = 0; i < 9; i++) {
      const x = s * roll(34, 102);
      const y = -122 + roll(-10, 10);
      const k = i % 3;
      if (k === 0) line([x - 4, y, x, y - 6, x + 4, y], "bronze", 1.8);
      else if (k === 1) oval(x, y, 3.4, 2.6, null, "bronze", 1.6);
      else line([x, y - 5, x, y + 4, x + 4, y + 4], "bronze", 1.8);
    }
  }
  shape([-30, 0, -28, -104, 28, -104, 30, 0], "tawny", INK, 2.2);
  shape([-15, 0, -14, -76, 14, -76, 15, 0], "saffron", INK, 2);
  shape([-15, 0, -14, -76, 14, -76, 2, -40, 5, 0], "shell", null);
  for (const s of [-1, 1]) {
    shape([s * 5, -92, [s * 18, -102, s * 30, -94], [s * 20, -88, s * 6, -86]], "blue", INK, 1.5);
    line([s * 9, -91, s * 24, -94], "ochre", 1.6);
  }
  oval(0, -90, 8, 8, "red", INK, 1.8);
  shape([126, 0, 130, -120, 138, -134, 146, -120, 150, 0], "copper", INK, 2.2);
  shape([130, -120, 138, -134, 146, -120], "ochre", INK, 1.7);
  for (let i = 0; i < 6; i++) line([134, -20 - i * 16, 139, -26 - i * 16, 143, -20 - i * 16], INK, 1.3, 0.8);
}

/** Beijing's Hall of Prayer for Good Harvests: three blue roofs on three marble terraces. */
export function hall(pen) {
  const { shape, line, oval, band, dot } = pen;
  pen.seed("hall");
  for (let i = 0; i < 3; i++) {
    const w = 132 - i * 20;
    const y = -i * 15;
    shape([-w, y, -w + 3, y - 14, w - 3, y - 14, w, y], "chalk", INK, 2.1);
    for (let x = -w + 9; x < w - 4; x += 13) line([x, y - 14, x, y - 22], INK, 2.2);
    line([-w + 4, y - 21, w - 4, y - 21], INK, 1.5);
    line([-w + 8, y - 6, w - 8, y - 6], "iron", 1.5);
  }
  shape([-17, 0, -11, -45, 11, -45, 17, 0], "iron", INK, 1.8);
  for (let i = 1; i < 7; i++) line([-16 + i * 0.8, -i * 6.6, 16 - i * 0.8, -i * 6.6], INK, 1.2);
  const tier = (y, w, h, roof, neck) => {
    shape([-w * 0.68, y, -w * 0.68, y - h, w * 0.68, y - h, w * 0.68, y], "red", INK, 2);
    for (let i = -3; i <= 3; i++) band(i * w * 0.2, y, i * w * 0.2, y - h, 5, i % 2 ? "crimson" : "brass");
    band(-w * 0.72, y - h + 3, w * 0.72, y - h + 3, 8, "alga");
    for (let i = -4; i <= 4; i++) dot(i * w * 0.15, y - h + 3, 2, 2, "ochre");
    const top = y - h - roof;
    shape([-w, y - h + 6, [-w * 0.5, y - h - roof * 0.25, -neck, top], neck, top, [w * 0.5, y - h - roof * 0.25, w, y - h + 6], [0, y - h + 14, -w, y - h + 6]], "blue", INK, 2.5);
    for (let i = -5; i <= 5; i++) line([i * neck * 0.18, top + 2, [i * w * 0.085, y - h - roof * 0.3, i * w * 0.175, y - h + 5]], "navy", 1.5);
    line([w * 0.24, top + roof * 0.6, [w * 0.45, y - h - roof * 0.16, w * 0.82, y - h + 3]], "zinc", 2.4);
    line([-w, y - h + 6, [0, y - h + 14, w, y - h + 6]], "ochre", 2.6);
    snow(pen, [-neck - 3, top, neck + 3, top], 6, "hall" + y);
    return top;
  };
  let y = tier(-44, 104, 40, 30, 58);
  y = tier(y, 78, 20, 28, 42);
  y = tier(y, 56, 17, 46, 6);
  shape([-9, y + 2, -5, y - 8, -8, y - 16, 0, y - 32, 8, y - 16, 5, y - 8, 9, y + 2], "saffron", INK, 2);
  oval(0, y - 14, 5, 5, "ochre", INK, 1.4);
}

/** Chankillo's thirteen towers, along a curved ridge. `ridge(t)` gives [x, y, scale]. */
export function towers(pen, ridge) {
  for (let i = 0; i < 13; i++) {
    const [x, y, s] = ridge(i / 12);
    pen.seed("tower" + i);
    pen.at(x, y, 0, () => {
      pen.shape([-10, 4, -8, -19, 8, -19, 10, 4], "tawny", INK, 2);
      pen.shape([-10, 4, -8, -19, -2, -19, -3, 4], "bronze", null, 0, 0.4, 0.6);
      pen.line([3, 2, 1, -5, 4, -5, 2, -12, 5, -12], INK, 1.2);
      pen.shape([-10, -17, -8, -23, 8, -23, 10, -17], "snow", INK, 1.4);
    }, s);
  }
}

export function fir(pen, seed, fill = "pine") {
  const { shape, line, band } = pen;
  pen.seed(seed);
  band(0, 2, 0, -24, 10, "wood");
  for (let i = 0; i < 4; i++) {
    const w = 40 - i * 8;
    const y = -14 - i * 24;
    shape([-w, y, -w * 0.62, y - 7, -w * 0.4, y - 20, 0, y - 44, w * 0.4, y - 20, w * 0.62, y - 7, w, y, w * 0.5, y + 4, w * 0.2, y - 1, -w * 0.15, y + 5, -w * 0.55, y], fill, INK, 2.1);
    line([w * 0.1, y - 5, w * 0.45, y - 9], "celadon", 1.8);
    shape([-w * 0.95, y - 2, -w * 0.55, y - 11, -w * 0.3, y - 21, -w * 0.12, y - 14, -w * 0.4, y - 7], "snow", INK, 1.1);
  }
}

/** A spiral-carved standing stone. */
export function stone(pen, seed, h = 90) {
  pen.seed(seed);
  pen.shape([-19, 2, -23, -h * 0.55, -10, -h, 8, -h * 0.96, 21, -h * 0.6, 18, 2], "iron", INK, 2.5);
  pen.shape([-19, 2, -23, -h * 0.55, -10, -h, -6, -h * 0.5, -10, 2], "ash", null, 0, 0.5, 0.5);
  pen.line([11, -h * 0.86, 16, -h * 0.55, 14, -10], IVORY, 2);
  spiral(pen, 1, -h * 0.55, 11, 2.7, INK, 2);
  pen.hatch(-14, -20, 4, 14, 4, -2, INK, 0.6, 1.1);
  snow(pen, [-13, -h, 9, -h * 0.97], 6, seed);
}

/** Child in a red hood, seen from behind, with a lantern. */
export function child(pen) {
  const { shape, line, band, at, dot } = pen;
  pen.seed("child");
  for (const s of [-1, 1]) shape([s * 4, -12, s * 17, -12, s * 18, 3, s * 3, 4], "wood", INK, 2);
  shape([-30, -10, [-26, -52, -15, -76], 15, -76, [27, -52, 32, -10], [18, -3, 0, -7], [-18, -3, -30, -10]], "red", INK, 2.8);
  shape([-30, -10, [-26, -52, -15, -76], -6, -76, [-14, -40, -13, -7]], "crimson", null, 0, 0.5, 0.8);
  line([2, -70, [-1, -40, 3, -9]], "crimson", 2.4);
  line([13, -62, [21, -40, 23, -15]], "crimson", 2.4);
  line([22, -48, 27, -20], "blush", 2.4);
  line([-29, -16, [0, -10, 31, -16]], "ochre", 2.8);
  band(17, -58, 40, -48, 10, "red");
  dot(42, -47, 4.6, 4.6, "shell");
  // hood with its point flopped over
  shape([-22, -76, [-29, -100, -14, -116], [-2, -128, -20, -140], [8, -138, 16, -114], [28, -98, 21, -76], [0, -68, -22, -76]], "red", INK, 2.8);
  shape([-22, -76, [-29, -100, -14, -116], [-14, -96, -10, -74]], "crimson", null, 0, 0.5, 0.75);
  line([16, -106, [21, -96, 19, -84]], "blush", 2.4);
  // scarf
  shape([-23, -80, [0, -70, 23, -80], 21, -69, [0, -60, -21, -69]], "turquoise", INK, 2);
  shape([-14, -70, -24, -42, -13, -38, -5, -66], "turquoise", INK, 2);
  line([-20, -50, -9, -46], "ochre", 2.4);
  // lantern
  at(43, -44, 0, () => {
    line([0, 0, 0, 9], INK, 2);
    shape([-8, 15, 0, 7, 8, 15], "brass", INK, 1.8);
    shape([-8, 15, 8, 15, 9, 33, -9, 33], "saffron", INK, 1.9);
    shape([-3, 31, [-5, 23, 0, 18], [5, 24, 3, 31]], "ember", INK, 1);
    band(-10, 34, 10, 34, 5, "brass");
  });
}

/** A black cat, sitting with its back to us. */
export function cat(pen) {
  const { shape, line } = pen;
  pen.seed("cat");
  line([16, -5, [44, 0, 40, -22], [36, -38, 46, -42]], INK, 9);
  shape([-20, 0, [-26, -30, -11, -46], 11, -46, [26, -30, 20, 0], [0, 5, -20, 0]], "inkblue", INK, 2.4);
  shape([-15, -44, -19, -59, -17, -76, -8, -66, 7, -66, 16, -76, 18, -59, 14, -44, [0, -38, -15, -44]], "inkblue", INK, 2.4);
  line([12, -38, [20, -24, 16, -5]], "smoke", 2.2);
  line([9, -61, 14, -69], "blush", 2);
  line([-13, -42, [0, -36, 13, -42]], "red", 4);
  for (const s of [-1, 1]) line([s * 15, -54, s * 30, -57], INK, 1.1);
}

export function bird(pen, x, y, s, flap) {
  pen.at(x, y, 0, () => {
    pen.shape([-26, -10 - flap, [-12, -14, 0, -1], [12, -14, 27, -9 - flap], [12, -5, 3, 6], 0, 12, -3, 6, [-12, -5, -26, -10 - flap]], "inkblue", INK, 1.6);
    pen.line([-12, -7, -3, -1], IVORY, 1.4);
  }, s);
}
