import test from "node:test";
import assert from "node:assert/strict";
import { getQuantumlibEntry, REPOSITORY, runModelProbe } from "../src/index.ts";

test(`${REPOSITORY} TypeScript adapter connects to qpu.uuidna.com`, async () => {
  const meta = await getQuantumlibEntry();
  const repo = meta.structuredContent.repositories[0];
  assert.equal(repo.name, REPOSITORY);
  assert.equal(repo.sealed, true);
  assert.equal(repo.compute.origin, "https://qpu.uuidna.com");
  assert.ok(meta.meta.proof?.answer?.address);

  const probe = await runModelProbe();
  assert.ok(probe.meta.proof?.answer?.address);
  assert.equal((probe.structuredContent.sweep as unknown[]).length, 2);
});
