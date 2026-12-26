import { hash } from './random.js';
import { INK, pigments } from './pigment.js';

export function createPen(ctx, extra = {}) {
  const paint = pigments(ctx, extra);
  let grain = 1;

  function seed(value) {
    grain = hash(value);
  }

  function scratch() {
    grain = (Math.imul(grain, 1664525) + 1013904223) | 0;
    return grain / 2147483648;
  }

  function trace(path, rough) {
    if (!Array.isArray(path) || !Number.isFinite(path[0]) || !Number.isFinite(path[1]))
      throw new TypeError('Start a path with an x, y pair.');
    let x = path[0],
      y = path[1];
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 2; i < path.length;) {
      const segment = path[i++];
      const size = Array.isArray(segment) ? segment.length : 0;
      if (Array.isArray(segment) && ((size !== 4 && size !== 6) || !segment.every(Number.isFinite)))
        throw new TypeError('Use four numbers for a quadratic curve or six for a cubic.');
      const u = size ? segment[size - 2] : segment;
      const v = size ? segment[size - 1] : path[i++];
      if (!Number.isFinite(u) || !Number.isFinite(v))
        throw new TypeError('Supply finite x, y pairs for each line.');
      const length = Math.abs(u - x) + Math.abs(v - y);
      const steps = size
        ? Math.max(5, Math.ceil((length + Math.abs(x - segment[0]) + Math.abs(y - segment[1])) / 4.6))
        : Math.ceil(length / 3.1);
      if (steps > 16384) throw new RangeError('Divide long segments into shorter strokes.');
      for (let j = 1; j < steps; j++) {
        const t = j / steps,
          a = 1 - t;
        let px = a * x + t * u,
          py = a * y + t * v;
        if (size === 4) {
          px = a * a * x + 2 * a * t * segment[0] + t * t * u;
          py = a * a * y + 2 * a * t * segment[1] + t * t * v;
        } else if (size === 6) {
          px = a * a * a * x + 3 * a * a * t * segment[0] + 3 * a * t * t * segment[2] + t * t * t * u;
          py = a * a * a * y + 3 * a * a * t * segment[1] + 3 * a * t * t * segment[3] + t * t * t * v;
        }
        ctx.lineTo(px + scratch() * rough, py + scratch() * rough);
      }
      ctx.lineTo(u, v);
      x = u;
      y = v;
    }
  }

  function shape(path, fill, edge = INK, width = 1.54, rough = 0.53, opacity = 1) {
    const start = grain;
    grain = (start + 441) | 0;
    trace(path, rough);
    grain = (Math.imul(start, 73829) + 2345) | 0;
    const before = ctx.globalAlpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = before * opacity;
    try {
      if (fill) {
        ctx.closePath();
        ctx.fillStyle = paint(fill);
        ctx.fill();
      }
      if (edge && width > 0) {
        ctx.lineWidth = width;
        ctx.strokeStyle = paint(edge);
        ctx.stroke();
      }
    } finally {
      ctx.globalAlpha = before;
    }
  }

  function line(path, color = INK, width = 1.25, opacity = 1, rough = 0.46) {
    shape(path, null, color, width, rough, opacity);
  }

  function oval(x, y, rx, ry, fill, edge = INK, width = 1.43, rough = 0.39) {
    shape(
      [
        x + rx,
        y,
        [x + rx * 1.04, y + ry * 0.61, x + rx * 0.48, y + ry, x, y + ry],
        [x - rx * 0.6, y + ry, x - rx, y + ry * 0.45, x - rx, y],
        [x - rx, y - ry * 0.6, x - rx * 0.54, y - ry, x, y - ry],
        [x + rx * 0.44, y - ry, x + rx, y - ry * 0.56, x + rx, y],
      ],
      fill,
      edge,
      width,
      rough,
    );
  }

  function dot(x, y, rx, ry = rx, color = INK) {
    oval(x, y, rx, ry, color, null, 0, Math.min(0.31, rx * 0.16));
  }

  function at(x, y, angle, draw, sx = 1, sy = sx) {
    if (Math.min(Math.abs(sx), Math.abs(sy)) < 0.005) return;
    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(sx, sy);
      draw();
    } finally {
      ctx.restore();
    }
  }

  function band(x, y, u, v, width, color, edge = INK) {
    const a = Math.atan2(v - y, u - x);
    const dx = Math.sin(a) * width * 0.5,
      dy = -Math.cos(a) * width * 0.5;
    shape(
      [x + dx, y + dy, u + dx * 0.83, v + dy * 0.83, u - dx * 0.81, v - dy * 0.81, x - dx, y - dy],
      color,
      edge,
      1.32,
      0.41,
    );
  }

  function hatch(x, y, count, length, spacing, lean, color = INK, opacity = 0.67, width = 0.72) {
    for (let i = 0; i < count; i++) {
      const start = x + spacing * i;
      line(
        [start, y + Math.sin(i), start + lean, y + length + Math.cos(i * 4) * 1.47],
        color,
        width,
        opacity,
        0.36,
      );
    }
  }

  return { seed, shape, line, oval, dot, at, band, hatch };
}
