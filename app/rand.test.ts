import test from "node:test";
import assert from "node:assert/strict";
import { rng, pick, isRare, rareFor } from "./rand.ts";

test("같은 씨앗은 같은 수열", () => {
  const a = rng(42),
    b = rng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
test("다른 씨앗은 다른 수열", () => {
  assert.notEqual(rng(1)(), rng(2)());
});
test("범위는 0 이상 1 미만", () => {
  const r = rng(7);
  for (let i = 0; i < 1000; i++) {
    const v = r();
    assert.ok(v >= 0 && v < 1);
  }
});
test("pick은 목록 안에서 고른다", () => {
  const r = rng(3);
  for (let i = 0; i < 50; i++)
    assert.ok(["a", "b", "c"].includes(pick(r, ["a", "b", "c"])));
});
test("레어는 12번에 한 번", () => {
  assert.equal(
    Array.from({ length: 120 }, (_, i) => isRare(i)).filter(Boolean).length,
    10,
  );
});
test("열기 전에는 레어가 아니다", () => {
  assert.equal(rareFor(0, false), false);
  assert.equal(rareFor(0, true), true);
  assert.equal(rareFor(5, true), false);
});
