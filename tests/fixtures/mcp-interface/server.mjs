// A tiny stdio MCP server for tests. FIXTURE_VARIANT=v2 renames and reshapes tools
// the way real servers have done in minor releases.
import { createInterface } from "node:readline";

const v2 = process.env.FIXTURE_VARIANT === "v2";
const tools = v2
  ? [
      { name: "take_heapsnapshot", description: "Capture a heap snapshot.", inputSchema: { type: "object", properties: { path: { type: "string" } } } },
      { name: "upload_file", description: "Upload files to the page.", inputSchema: { type: "object", properties: { uid: { type: "string" }, filePaths: { type: "array", items: { type: "string" } } }, required: ["uid", "filePaths"] }, annotations: { readOnlyHint: false } },
      { name: "navigate", description: "Open a URL in the current page.", inputSchema: { properties: { url: { type: "string" }, timeout: { type: "number" } }, required: ["url"], type: "object" } }
    ]
  : [
      { name: "take_memory_snapshot", description: "Capture a heap snapshot.", inputSchema: { type: "object", properties: { path: { type: "string" } } }, _meta: { ignored: true } },
      { name: "upload_file", description: "Upload a file to the page.", inputSchema: { type: "object", properties: { uid: { type: "string" }, filePath: { type: "string" } }, required: ["uid", "filePath"] }, annotations: { readOnlyHint: false } },
      { name: "navigate", description: "Open a URL in the current page.", inputSchema: { type: "object", properties: { url: { type: "string" } }, required: ["url"] } }
    ];

const write = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
process.stdout.write("fixture server starting (not JSON-RPC)\n");

createInterface({ input: process.stdin }).on("line", (line) => {
  let message;
  try { message = JSON.parse(line); } catch { return; }
  if (message.id === undefined || !message.method) return;
  switch (message.method) {
    case "initialize":
      write({ id: 9000, method: "ping" });
      write({ id: message.id, result: { protocolVersion: "2025-06-18", capabilities: { tools: {}, prompts: {}, resources: {} }, serverInfo: { name: "fixture-browser", version: v2 ? "1.8.0" : "1.7.0" }, instructions: "Use navigate first." } });
      break;
    case "tools/list": {
      const page = message.params?.cursor === "page-2" ? 1 : 0;
      write({ id: message.id, result: page === 0 ? { tools: tools.slice(0, 2), nextCursor: "page-2" } : { tools: tools.slice(2) } });
      break;
    }
    case "prompts/list":
      write({ id: message.id, result: { prompts: [{ name: "debug_page", description: "Debug the open page.", arguments: [{ name: "symptom", required: v2 }] }] } });
      break;
    case "resources/list":
      write({ id: message.id, result: { resources: [{ uri: "browser://console", name: "console", mimeType: "text/plain" }] } });
      break;
    case "resources/templates/list":
      write({ id: message.id, error: { code: -32601, message: "Method not found" } });
      break;
    default:
      write({ id: message.id, error: { code: -32601, message: "Method not found" } });
  }
});
