import { INK, IVORY } from './pigment.js';

export function spark(pen, x, y, r, fill = 'ochre') {
  pen.at(
    x,
    y,
    0.1,
    () => {
      pen.shape([0, -14, 3, -3, 10, 0, 3, 2, 0, 14, -2, 3, -10, 0, -3, -2], fill, INK, 1.5, 0.35);
      pen.line([-1, -6, 0, -1], IVORY, 1.6);
    },
    r / 14,
  );
}

export function leaf(pen, x, y, angle, size = 1, fill = 'alga') {
  pen.at(
    x,
    y,
    angle,
    () => {
      pen.shape(
        [
          0,
          0,
          [-18, -8, -11, -20],
          -13,
          -25,
          -7,
          -24,
          -1,
          -38,
          6,
          -26,
          11,
          -28,
          10,
          -21,
          [20, -10, 0, 0],
        ],
        fill,
        INK,
        2.1,
      );
      pen.shape([0, -1, 1, -25, 5, -17, 8, -21, 6, -6], 'pine', null);
      pen.line([0, -3, -1, -17, 0, -29], 'flax', 1.7);
      pen.line([-8, -16, -1, -10, 7, -17], 'flax', 1.31);
    },
    size,
  );
}

export function rose(pen, x, y, size) {
  const { at, shape, line, oval } = pen;
  at(
    x,
    y,
    0.17,
    () => {
      for (let j = 0; j < 5; j++)
        at(0, 0, j * Math.PI * 0.4, () => {
          shape(
            [-13, -2, -18, -15, -13, -21, -6, -22, 1, -26, 11, -23, 14, -15, 11, -2],
            'crimson',
            INK,
            1.98,
          );
          shape([-13, -12, -12, -20, -2, -20, 2, -23, 10, -21, 10, -17, 2, -13], 'red', INK, 1.21);
          line([-11, -18, -4, -18, 0, -21], 'blush', 1.6);
        });
      oval(0, 0, 15, 15, 'red', INK, 1.88);
      shape(
        [-14, 0, -6, -11, 8, -10, 12, -4, 3, -7, -5, -6, -9, 0, -4, 7, 5, 8, 9, 4, 6, 11, -6, 11],
        'crimson',
        INK,
        1.56,
      );
      line([-5, 1, -1, -4, 6, -2, 5, 3, 0, 4, 0, 1], INK, 2.11);
      line([-4, -11, 3, -12], 'blush', 1.64);
    },
    size,
  );
}
