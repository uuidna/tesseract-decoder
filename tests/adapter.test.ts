import test from "node:test";
import assert from "node:assert/strict";
import { assertProofReceipt, callQpuTool, callQpuToolExpectError, getQuantumlibEntry, listQpuTools, REPOSITORY, runModelProbe } from "../src/index.ts";

test(`${REPOSITORY} TypeScript adapter connects cleanly and tests all mapped tools`, async () => {
  const { tools } = await listQpuTools();
  assert.ok(tools.some((t) => t.name === "quantum-error-correction") && tools.some((t) => t.name === "algorithm"));
  const meta = await getQuantumlibEntry();
  assert.equal(meta.structuredContent.repositories[0].sealed, true);
  assertProofReceipt(meta);

  const probe = await runModelProbe();
  assertProofReceipt(probe);
  assert.equal((probe.structuredContent.sweep as unknown[]).length, 2);

  const phaseFlip = await callQpuTool("quantum-error-correction", { code: "phase_flip", channel: "phase_flip", sweep: [0.02, 0.08] });
  assertProofReceipt(phaseFlip);
  assert.equal(phaseFlip.structuredContent.code, "phase_flip");

  const steane = await callQpuTool("algorithm", { name: "steane" });
  assertProofReceipt(steane);
  assert.equal(steane.structuredContent.corrected, 14);

  await callQpuToolExpectError("quantum-error-correction", { code: "invalid_code", p: 0.1 });
});
