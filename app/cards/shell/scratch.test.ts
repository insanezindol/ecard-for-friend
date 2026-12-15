import test from "node:test";
import assert from "node:assert/strict";
import { clearedRatio } from "./scratch.ts";

test("전부 덮여 있으면 0", () => {
  assert.equal(
    clearedRatio(new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255])),
    0,
  );
});
test("절반 긁으면 0.5", () => {
  assert.equal(
    clearedRatio(new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255])),
    0.5,
  );
});
test("빈 배열은 0", () => {
  assert.equal(clearedRatio(new Uint8ClampedArray([])), 0);
});
