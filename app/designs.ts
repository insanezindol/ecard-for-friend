import type { Design } from "./catalog";

const text = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() && Array.from(v.trim()).length <= max
    ? v.trim()
    : undefined;

// Lays the editable rows of public.designs over the catalog in code. Rows come
// from the database, so every field is checked; anything odd keeps the default.
export function apply(base: readonly Design[], rows: unknown) {
  const all = base.map((c) => ({ ...c }));
  const sort = new Map<number, number>(),
    hidden = new Set<number>(),
    starred = new Set<number>();
  for (const row of Array.isArray(rows) ? rows : []) {
    const c = Number.isInteger(row?.id) ? all[row.id] : undefined;
    if (!c) continue;
    c.name = text(row.name, 40) ?? c.name;
    c.label = text(row.label, 20);
    const phrases = Array.isArray(row.phrases)
      ? row.phrases.flatMap((p: unknown) => text(p, 40) ?? [])
      : [];
    if (phrases.length) c.phrases = phrases;
    if (Number.isFinite(row.sort)) sort.set(c.id, row.sort);
    if (row.hidden === true) hidden.add(c.id);
    if (row.featured === true) starred.add(c.id);
  }
  // No usable rows: classic pop-ups lead their occasion, as the seed rows also order them.
  const rank = (c: Design) =>
    sort.get(c.id) ??
    Math.floor(c.id / 5) * 50 + (c.style === "paper" ? 0 : 10) + (c.id % 5);
  const gallery = all
    .filter((c) => !hidden.has(c.id))
    .sort((a, b) => rank(a) - rank(b));
  return {
    all,
    gallery,
    featured: gallery.filter((c) => starred.has(c.id)).map((c) => c.id),
  };
}
