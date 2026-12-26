import { seeded } from './random.js';
import { surface } from './surface.js';

export const INK = '#211d1e';
export const IVORY = '#fffbee';

const colors = {
  sea: ['#14556a', '#0b293e', '#368d9a'],
  turquoise: ['#1caca8', '#0a716a', '#85d3c9'],
  bronze: ['#a4561f', '#692a15', '#d48624'],
  ochre: ['#edaf35', '#bd6421', '#ffe094'],
  plum: ['#532659', '#270e36', '#8d4583'],
  lilac: ['#a265bd', '#652e9e', '#e5abed'],
  pine: ['#1d503b', '#0c302f', '#539160'],
  jade: ['#60a850', '#315f3d', '#c4d267'],
  ember: ['#e55919', '#912411', '#ffb234'],
  blush: ['#e09583', '#ba444e', '#fcd1a4'],
  sable: ['#211c1f', '#0e0e12', '#574944'],
  ash: ['#504946', '#201c1f', '#827366'],
  chalk: ['#eee5d3', '#cec4b5', '#fff6e5'],
  blue: ['#185385', '#092445', '#4484b6'],
  navy: ['#113454', '#081b31', '#23698c'],
  red: ['#c80919', '#8e0319', '#f3291c'],
  crimson: ['#7b0a18', '#490a15', '#cb1119'],
  iron: ['#a59f90', '#665e57', '#eae2ca'],
  tawny: ['#c58743', '#783f1c', '#e9b765'],
  wood: ['#754232', '#401a1c', '#ae7852'],
  lapis: ['#2742a0', '#16194e', '#5996db'],
  petrol: ['#194951', '#0c2136', '#207886'],
  alga: ['#328068', '#123e34', '#8cb179'],
  celadon: ['#9ac5ad', '#508677', '#e5f1b9'],
  moss: ['#8a8939', '#3d5036', '#c7c46a'],
  saffron: ['#e8a122', '#a65419', '#ffdc57'],
  apricot: ['#efb477', '#b9734c', '#ffdda2'],
  brass: ['#c28b3d', '#754022', '#ebc86b'],
  carmine: ['#ab123e', '#600e24', '#ea344b'],
  mulberry: ['#6e2246', '#2c142c', '#b84464'],
  orchid: ['#b84773', '#592150', '#ec8192'],
  inkblue: ['#1b2035', '#0b111b', '#3e516b'],
  smoke: ['#565f70', '#2b3449', '#8e9aa1'],
  zinc: ['#91a6a9', '#586d81', '#d6d9c3'],
  shell: ['#f6d9b1', '#c09074', '#fffbe4'],
  flax: ['#c5ac81', '#826d5d', '#fce3a5'],
  heather: ['#8b738f', '#4d4663', '#bea3ae'],
  cobalt: ['#21679c', '#203a64', '#55bcce'],
  jadeite: ['#12a27b', '#0c554d', '#85e0a8'],
  copper: ['#aa5838', '#5e2a2b', '#ec8c47'],
  raisin: ['#302037', '#180d1b', '#673657'],
};

function pencilTile(name, [base, shade, light]) {
  const roll = seeded(name);
  const ctx = surface(192);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 192, 192);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const palette = [shade, base, light];
  for (let i = 0; i < 1100; i++) {
    let x = roll(-30, 217);
    let y = roll(-5, 220);
    const length = roll(6, 36);
    const rise = length * roll(0.52, 1.89);
    const tipX = x + length,
      tipY = y - rise;
    const endX = x + length * roll(-0.15, 0.5),
      endY = y + roll(-3, 3);
    ctx.strokeStyle = palette[Math.floor(roll(0, 3))];
    ctx.lineWidth = roll(0.4, 3.1);
    ctx.globalAlpha = roll(0.14, 0.83);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (const [tx, ty] of [
      [tipX, tipY],
      [endX, endY],
    ]) {
      const count = Math.ceil(Math.hypot(tx - x, ty - y) / 5);
      for (let j = 1; j < count; j++) {
        ctx.lineTo(
          x + ((tx - x) * j) / count + roll(-1.7, 1.7),
          y + ((ty - y) * j) / count + roll(-1.7, 1.7),
        );
      }
      ctx.lineTo(tx, ty);
      x = tx;
      y = ty;
    }
    ctx.stroke();
  }
  for (let i = 0; i < 400; i++) {
    ctx.globalAlpha = roll(0.1, 0.5);
    ctx.fillStyle = roll() < 0.5 ? '#ede3ce' : shade;
    ctx.fillRect(roll(0, 192), roll(0, 192), roll(0.5, 3), roll(0.6, 2));
  }
  return ctx.canvas;
}

export function pigments(ctx, extra) {
  const tones = { ...colors, ...extra };
  const cache = new Map();
  return (name) => {
    if (cache.has(name)) return cache.get(name);
    if (!Object.hasOwn(tones, name)) {
      if (typeof name === 'string' && !CSS.supports('color', name)) {
        throw new TypeError(`Unknown pigment "${name}". Supply a pencil recipe or a CSS color.`);
      }
      cache.set(name, name);
      return name;
    }
    const recipe = tones[name];
    if (
      !Array.isArray(recipe) ||
      recipe.length !== 3 ||
      !recipe.every((tone) => CSS.supports('color', tone))
    ) {
      throw new TypeError(`Pigment "${name}" needs [base, shade, light] colors.`);
    }
    const pattern = ctx.createPattern(pencilTile(name, recipe), 'repeat');
    pattern.setTransform(new DOMMatrix().scale(0.33));
    cache.set(name, pattern);
    return pattern;
  };
}
