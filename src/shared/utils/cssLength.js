// Reads a length token as a number of pixels.
export function readTokenPx(name) {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}
