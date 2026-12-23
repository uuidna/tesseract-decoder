import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { quantumErrorCorrection, quantumlibMetadata, REPOSITORY } from "../src/index.ts";

const exact = (p: number) => 3 * p ** 2 - 2 * p ** 3;

test(`${REPOSITORY} TypeScript adapter computes locally through upstream tesseract-decoder`, () => {
  assert.equal(quantumlibMetadata().package, "tesseract-decoder");
  for (const code of ["bit_flip", "phase_flip"] as const) {
    const r = quantumErrorCorrection(code, [0.05, 0.1], 100_000, 7);
    assert.equal(r.code, code);
    assert.equal(r.sweep.length, 2);
    for (const row of r.sweep) {
      const e = exact(row.physicalError);
      assert.ok(Math.abs(row.logicalError - e) < 5 * Math.sqrt((e * (1 - e)) / row.shots), JSON.stringify(row));
    }
  }
  assert.throws(() => quantumErrorCorrection("invalid_code" as "bit_flip", [0.1]), /unknown code/);
  assert.equal(existsSync(new URL("../src/mcp-client.ts", import.meta.url)), false);
});
