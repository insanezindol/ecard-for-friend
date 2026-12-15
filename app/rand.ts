// mulberry32: small seeded PRNG so a card's scene is reproducible from one number.
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T>(r: () => number, list: readonly T[]): T =>
  list[Math.floor(r() * list.length)];
export const isRare = (seed: number) => seed % 12 === 0;
// The viewer's seed is 0 until the card is opened, so a closed card is never rare.
export const rareFor = (seed: number, opened: boolean) =>
  opened && isRare(seed);
