import { assertProofReceipt, callQpuTool, callQpuToolExpectError, DEFAULT_ENDPOINT, listQpuTools, type McpToolReply } from "./mcp-client.ts";

export const REPOSITORY = "tesseract-decoder";
export const QPU_ENDPOINT = DEFAULT_ENDPOINT;

export { assertProofReceipt, callQpuTool, callQpuToolExpectError, listQpuTools, type McpToolReply };

export async function getQuantumlibEntry() {
  return callQpuTool<{"repositories": Array<{"name": string; "sealed": boolean; "compute": {"origin": string}; "implementedHere": string[]; "tools": string[]}>}>(
    "quantumlib",
    { repository: REPOSITORY, documentation: true },
  );
}

export async function runModelProbe() {
  return callQpuTool("quantum-error-correction", { code: "bit_flip", channel: "bit_flip", sweep: [0.05, 0.1] });
}
