export function surface(width, height = width) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Rune needs a browser with Canvas 2D.');
  return context;
}
