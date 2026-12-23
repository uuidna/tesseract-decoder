import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const REPOSITORY = "tesseract-decoder";

const SRC = fileURLToPath(new URL(".", import.meta.url));

export type Code = "bit_flip" | "phase_flip";

export interface SweepRow {
  physicalError: number;
  shots: number;
  logicalErrors: number;
  logicalError: number;
}

export interface QuantumErrorCorrection {
  repository: string;
  code: Code;
  seed: number | null;
  sweep: SweepRow[];
  "tesseract-decoder": string;
  stim: string;
}

export interface QuantumlibMetadata {
  repository: string;
  upstream: string;
  package: string;
  version: string;
  codes: Code[];
}

function runPython<T>(args: string[]): T {
  const python = process.env.PYTHON ?? "python3";
  const run = spawnSync(python, ["-m", "tesseract_decoder_qpu", ...args], {
    encoding: "utf8",
    env: { ...process.env, PYTHONPATH: [SRC, process.env.PYTHONPATH].filter(Boolean).join(":") },
  });
  if (run.error) throw run.error;
  const out = JSON.parse(run.stdout || "{}");
  if (run.status !== 0) throw new Error(out.error ?? run.stderr);
  return out as T;
}

export function quantumlibMetadata(): QuantumlibMetadata {
  return runPython<QuantumlibMetadata>(["metadata"]);
}

export function quantumErrorCorrection(code: Code = "bit_flip", sweep: number[] = [0.05, 0.1], shots?: number, seed?: number): QuantumErrorCorrection {
  const rest = shots === undefined ? [] : seed === undefined ? [String(shots)] : [String(shots), String(seed)];
  return runPython<QuantumErrorCorrection>(["quantum_error_correction", code, sweep.join(","), ...rest]);
}
