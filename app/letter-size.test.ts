import test from "node:test";
import assert from "node:assert/strict";
import { sizeOf } from "./letter-size.ts";

test("경계값", () => {
  assert.equal(sizeOf("가".repeat(80)), "short");
  assert.equal(sizeOf("가".repeat(81)), "mid");
  assert.equal(sizeOf("가".repeat(250)), "mid");
  assert.equal(sizeOf("가".repeat(251)), "long");
});
test("이모지는 한 글자로 센다", () => {
  assert.equal(sizeOf("🎄".repeat(80)), "short");
});
