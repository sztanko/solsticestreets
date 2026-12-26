export function hash(value) {
  if (typeof value === 'number') return value >>> 0;
  let state = 2166136261;
  for (let i = 0; i < value.length; i++) {
    state = Math.imul(state ^ value.charCodeAt(i), 16777619);
  }
  return state >>> 0;
}

export function seeded(seed) {
  let state = hash(seed);
  return (low = 0, high = 1) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return low + (high - low) * (state / 4294967296);
  };
}
