import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createRepoMapMcpServer } from "@/lib/mcp-server";
import { getStorageMode } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function resolveAppBaseUrl(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured && configured.startsWith("http")) {
    return configured.replace(/\/+$/, "");
  }

  try {
    return new URL(req.url).origin;
  } catch {
    return "http://localhost:3000";
  }
}

function buildCorsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version",
  };
}

function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(buildCorsHeaders())) {
    headers.set(k, v);
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

async function handleStatelessMcpPost(req: Request): Promise<Response> {
  let parsedBody: unknown;
  try {
    parsedBody = await req.json();
  } catch {
    return Response.json(
      {
        jsonrpc: "2.0",
        error: { code: -32700, message: "Parse error: Invalid JSON body" },
        id: null,
      },
      { status: 400, headers: buildCorsHeaders() }
    );
  }

  // Ensure Accept header satisfies Streamable HTTP MCP transport even for simple JSON-RPC clients
  const accept = req.headers.get("accept") ?? "";
  const needsNormalizedAccept =
    !accept.includes("application/json") || !accept.includes("text/event-stream");

  const normalizedHeaders = new Headers(req.headers);
  if (needsNormalizedAccept) {
    normalizedHeaders.set("accept", "application/json, text/event-stream");
  }
  if (!normalizedHeaders.get("content-type")?.includes("application/json")) {
    normalizedHeaders.set("content-type", "application/json");
  }

  const normalizedRequest = new Request(req.url, {
    method: "POST",
    headers: normalizedHeaders,
  });

  const server = createRepoMapMcpServer(resolveAppBaseUrl(req));
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    const response = await transport.handleRequest(normalizedRequest, {
      parsedBody,
    });
    return withCors(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal MCP error";
    return Response.json(
      {
        jsonrpc: "2.0",
        error: { code: -32603, message },
        id: null,
      },
      { status: 500, headers: buildCorsHeaders() }
    );
  } finally {
    await server.close().catch(() => undefined);
  }
}

export async function POST(req: Request): Promise<Response> {
  return handleStatelessMcpPost(req);
}

export async function GET(req: Request): Promise<Response> {
  const accept = req.headers.get("accept") ?? "";

  // Standard browser / health probe gets JSON metadata
  if (!accept.includes("text/event-stream")) {
    return Response.json(
      {
        name: "repomap-mcp",
        version: "1.0.0",
        protocol: "MCP Streamable HTTP (JSON-RPC 2.0)",
        status: "ready",
        storage: getStorageMode(),
        endpoint: `${resolveAppBaseUrl(req)}/api/mcp`,
        tools: [
          "fetch_github_repo_context",
          "create_or_update_repo_guide",
          "list_repo_guides",
        ],
      },
      { status: 200, headers: buildCorsHeaders() }
    );
  }

  const server = createRepoMapMcpServer(resolveAppBaseUrl(req));
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);
  const response = await transport.handleRequest(req);
  return withCors(response);
}

export async function DELETE(): Promise<Response> {
  return new Response(null, { status: 204, headers: buildCorsHeaders() });
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204, headers: buildCorsHeaders() });
}
