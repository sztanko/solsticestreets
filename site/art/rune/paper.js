import { seeded } from './random.js';
import { surface } from './surface.js';

const lerp = (a, b, t) => a + (b - a) * t;
const pick = (items, roll) => items[Math.floor(roll(0, items.length))];

function noiseField(random, period, size) {
  const grid = Float32Array.from({ length: period ** 2 }, () => random(-1, 1));
  const stride = size / period;
  const blend = Float32Array.from({ length: stride }, (_, i) => {
    const t = i / stride;
    return t * t * (3 - 2 * t);
  });
  return function sample(x, y) {
    const i = Math.floor(x / stride),
      j = Math.floor(y / stride);
    const x1 = (i + 1) % period,
      row0 = j * period,
      row1 = ((j + 1) % period) * period;
    const a = blend[x % stride],
      b = blend[y % stride];
    return lerp(lerp(grid[row0 + i], grid[row0 + x1], a), lerp(grid[row1 + i], grid[row1 + x1], a), b);
  };
}
function bakePaper() {
  const n = 768,
    random = seeded(396741);
  const c = surface(n, n);
  const pixels = c.createImageData(n, n),
    data = pixels.data;
  const [cloud, patch, pulp, grain] = [3, 12, 64, 256].map((k) => noiseField(random, k, n));
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i += 4) {
      const fiber = grain(x, y);
      const ridges = fiber - grain((x + 1) % n, (y + 2) % n);
      const fleck = (random() + random() - 1) * 13;
      const shade = cloud(x, y) * 5.2 + patch(x, y) * 3.8 + pulp(x, y) * 3.7 + ridges * 8 + fleck;
      const warm = patch((x + 68) % n, y) * 2.4;
      data[i] = 244 + shade;
      data[i + 1] = 244 + shade + warm * 0.34;
      data[i + 2] = 241 + shade + warm;
      data[i + 3] = 255;
    }
  c.putImageData(pixels, 0, 0);
  const pigments = ['#654e3b', '#372b20', '#fffffe', '#98927d', '#534c41', '#fffffd'];
  for (let i = 0; i < 6100; i++) {
    const x = random(0, n),
      y = random(0, n),
      a = random(0, 6.28),
      length = random(0.5, 7);
    c.lineWidth = random(0.29, 1.03);
    c.strokeStyle = pick(pigments, random);
    c.globalAlpha = random(0.022, 0.23);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(
      x + Math.cos(a - 0.33) * length * 0.54,
      y + Math.sin(a - 0.33) * length * 0.66,
      x + Math.cos(a) * length,
      y + Math.sin(a) * length,
    );
    c.stroke();
  }
  for (let i = 0; i < 605; i++) {
    const x = random(0, n),
      y = random(0, n),
      r = 0.28 + random() ** 6 * 1.44;
    c.save();
    c.translate(x, y);
    c.rotate(random(0, 6.28));
    c.fillStyle = pick(pigments, random);
    c.globalAlpha = random(0.12, 0.61);
    c.beginPath();
    c.moveTo(-r, 0.23 * r);
    c.lineTo(-r * 0.46, -r * 0.78);
    c.lineTo(r * 0.67, -r * 0.47);
    c.lineTo(r * 0.82, r * 0.53);
    c.lineTo(-r * 0.64, r * 0.64);
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 22; i++) {
    const x = random(90, n - 90),
      y = random(40, n - 40);
    c.save();
    c.translate(x, y);
    c.rotate(random(-1.3, 1.3));
    const radius = random(5, 46);
    const tone = c.createRadialGradient(0, 0, 0, 0, 0, radius);
    tone.addColorStop(0, '#554432');
    tone.addColorStop(1, '#6f634400');
    c.scale(1, random(0.08, 0.41));
    c.fillStyle = tone;
    c.globalAlpha = random(0.024, 0.127);
    c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    c.restore();
  }
  return c.canvas;
}
function makeTooth() {
  const noise = seeded(425);
  const tile = surface(768);
  const marks = tile.createImageData(768, 768);
  for (let i = 0; i < marks.data.length; i += 4) {
    marks.data[i] = 240;
    marks.data[i + 1] = 234;
    marks.data[i + 2] = 220;
    marks.data[i + 3] = noise() ** 8 * 79;
  }
  tile.putImageData(marks, 0, 0);
  return tile.canvas;
}

let paperTile;
let toothTile;

export function createPaper(ctx, tint = '#fff8e9') {
  paperTile ??= bakePaper();
  toothTile ??= makeTooth();
  const base = ctx.createPattern(paperTile, 'repeat');
  const tooth = ctx.createPattern(toothTile, 'repeat');
  for (const pattern of [base, tooth]) pattern.setTransform(new DOMMatrix().scale(0.74));

  function draw(width, height) {
    ctx.save();
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = tint;
    ctx.globalAlpha = 0.83;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function weather(width, height) {
    ctx.save();
    ctx.fillStyle = tooth;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  return { draw, weather };
}
