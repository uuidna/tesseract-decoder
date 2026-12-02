export const DEFAULT_ENDPOINT = "https://qpu.uuidna.com/api/mcp";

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

export async function callQpuTool<T = Record<string, unknown>>(
  name: string,
  args: Record<string, unknown> = {},
  endpoint = process.env.QPU_MCP_URL ?? DEFAULT_ENDPOINT,
): Promise<McpToolReply<T>> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "user-agent": "uuidna-qpu-adapter/1.0",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name, arguments: args },
    }),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`MCP HTTP ${response.status} calling ${name}: ${body}`);
  }
  const dataLine = body.split("\n").find((line) => line.startsWith("data: "));
  const envelope = JSON.parse(dataLine ? dataLine.slice(6) : body) as {
    error?: unknown;
    result?: { isError?: boolean; content?: unknown; structuredContent?: T; _meta?: McpToolReply["meta"] };
  };
  if (envelope.error) {
    throw new Error(`MCP JSON-RPC error calling ${name}: ${JSON.stringify(envelope.error)}`);
  }
  if (!envelope.result || envelope.result.isError) {
    throw new Error(`MCP tool error calling ${name}: ${JSON.stringify(envelope.result?.content)}`);
  }
  return {
    structuredContent: (envelope.result.structuredContent ?? {}) as T,
    meta: envelope.result._meta ?? {},
  };
}
