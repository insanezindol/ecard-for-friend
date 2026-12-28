import test from "node:test";
import assert from "node:assert/strict";
import { apply } from "./designs.ts";

const base = [0, 1, 2, 3].map((id) => ({ id, name: "카드" + id })) as never;
const names = (list: { name: string }[]) => list.map((c) => c.name);

test("DB 값이 없으면 코드 기본값 그대로", () => {
  for (const rows of [[], null, "x", { id: 0 }]) {
    const r = apply(base, rows);
    assert.deepEqual(names(r.all), ["카드0", "카드1", "카드2", "카드3"]);
    assert.deepEqual(names(r.gallery), names(r.all));
    assert.deepEqual(r.featured, []);
  }
});
test("이름·버튼 문구·문구 풀을 덮어쓴다", () => {
  const r = apply(base, [
    { id: 1, name: " 새 이름 ", label: "열기", phrases: ["꽝", "또 꽝"] },
  ]);
  assert.equal(r.all[1].name, "새 이름");
  assert.equal(r.all[1].label, "열기");
  assert.deepEqual(r.all[1].phrases, ["꽝", "또 꽝"]);
  assert.equal(r.all[0].label, undefined);
});
test("sort 순서로 정렬하고 숨긴 카드는 갤러리에서만 뺀다", () => {
  const r = apply(base, [
    { id: 0, sort: 9 },
    { id: 1, sort: 5 },
    { id: 2, sort: -1 },
    { id: 3, hidden: true },
  ]);
  assert.deepEqual(names(r.gallery), ["카드2", "카드1", "카드0"]);
  assert.equal(r.all[3].name, "카드3");
});
test("대표 카드는 갤러리 순서대로, 숨긴 카드는 제외", () => {
  const r = apply(base, [
    { id: 3, featured: true, sort: -5 },
    { id: 1, featured: true },
    { id: 2, featured: true, hidden: true },
  ]);
  assert.deepEqual(r.featured, [3, 1]);
});
test("잘못된 값은 무시한다", () => {
  const r = apply(base, [
    { id: 99, name: "없는 카드" },
    { id: "1", name: "문자열 id" },
    { id: 0, name: "", label: 5, phrases: ["", 3], sort: "a", hidden: "yes" },
    { id: 2, name: "가".repeat(41), phrases: "꽝" },
    null,
  ]);
  assert.deepEqual(names(r.all), ["카드0", "카드1", "카드2", "카드3"]);
  assert.equal(r.all[0].label, undefined);
  assert.equal(r.all[0].phrases, undefined);
  assert.equal(r.gallery.length, 4);
});
