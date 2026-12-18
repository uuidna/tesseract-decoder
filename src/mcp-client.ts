export const DEFAULT_ENDPOINT = "https://qpu.uuidna.com/api/mcp";
export const ADAPTER_VERSION = "1.1.1";

export interface McpToolReply<T = Record<string, unknown>> {
  structuredContent: T;
  meta: {
    proof?: {
      answer?: {
        address?: string;
        handle?: string;
        sha256?: string;
      };
    };
    [key: string]: unknown;
  };
}

export function assertProofReceipt(reply: McpToolReply<unknown>): void {
  const addr = reply.meta?.proof?.answer?.address;
  if (typeof addr !== "string" || !/^[0-9a-f-]{36}$/.test(addr)) {
    throw new Error(`Missing valid 36-char UUID proof receipt: ${String(addr)}`);
  }
}

async function postRpc<T = Record<string, unknown>>(
  bodyPayload: Record<string, unknown>,
  label: string,
  endpoint = process.env.QPU_MCP_URL ?? DEFAULT_ENDPOINT,
): Promise<T> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "user-agent": `uuidna-qpu-adapter/${ADAPTER_VERSION}`,
    },
    body: JSON.stringify(bodyPayload),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`MCP HTTP ${response.status} calling ${label}: ${body}`);
  }
  const dataLine = body.split("\n").find((line) => line.startsWith("data: "));
  const envelope = JSON.parse(dataLine ? dataLine.slice(6) : body) as {
    error?: unknown;
    result?: T;
  };
  if (envelope.error) {
    throw new Error(`MCP JSON-RPC error calling ${label}: ${JSON.stringify(envelope.error)}`);
  }
  if (!envelope.result) {
    throw new Error(`Empty MCP result calling ${label}`);
  }
  return envelope.result;
}

export async function listQpuTools(endpoint = process.env.QPU_MCP_URL ?? DEFAULT_ENDPOINT) {
  return postRpc<{ tools: Array<{ name: string; description?: string }> }>({ jsonrpc: "2.0", id: 1, method: "tools/list" }, "tools/list", endpoint);
}

export async function callQpuTool<T = Record<string, unknown>>(
  name: string,
  args: Record<string, unknown> = {},
  endpoint = process.env.QPU_MCP_URL ?? DEFAULT_ENDPOINT,
): Promise<McpToolReply<T>> {
  const result = await postRpc<{ isError?: boolean; content?: unknown; structuredContent?: T; _meta?: McpToolReply["meta"] }>(
    { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } },
    name,
    endpoint,
  );
  if (result.isError) {
    throw new Error(`MCP tool error calling ${name}: ${JSON.stringify(result.content)}`);
  }
  return {
    structuredContent: (result.structuredContent ?? {}) as T,
    meta: result._meta ?? {},
  };
}

export async function callQpuToolExpectError(
  name: string,
  args: Record<string, unknown> = {},
  endpoint = process.env.QPU_MCP_URL ?? DEFAULT_ENDPOINT,
): Promise<string> {
  try {
    await callQpuTool(name, args, endpoint);
  } catch (err) {
    return (err as Error).message;
  }
  throw new Error(`Expected MCP error for ${name} with invalid arguments`);
}
