// Share of fully transparent pixels in RGBA image data (0..1).
export function clearedRatio(rgba: Uint8ClampedArray) {
  let clear = 0;
  for (let i = 3; i < rgba.length; i += 4) if (rgba[i] === 0) clear++;
  return rgba.length ? clear / (rgba.length / 4) : 0;
}
