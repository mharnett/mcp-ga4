import { registerMcpTests, suitesFor } from "@drak-marketing/mcp-test-harness";
import type { McpServerConfig } from "@drak-marketing/mcp-test-harness";
import { describe, expect, it } from "vitest";
import { WRITE_TOOLS } from "./writeGate.js";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config: McpServerConfig = {
  name: "mcp-ga4",
  repoRoot: path.resolve(__dirname, ".."),
  toolPrefix: "ga4_",
  minTools: 5,
  requiredTools: ["ga4_get_client_context", "ga4_run_report"],
  binEntries: {
    "mcp-ga4": "dist/index.js",
  },
  hasAuthCli: false,
  hasCredentials: false,
  hasResilience: false,
  hasPlatform: false,
  requiredEnvVars: [],
  envPrefix: "GA4_",
  // Fakes only. The server needs a property id plus one credential set (the
  // user-OAuth trio or a service account), or it exits at loadConfig. Its
  // background auth check calls the GA4 Admin API; it is skipped here so the
  // harness has no calls to refuse (startupCheck.spawn.test.ts covers it).
  startupEnv: {
    GA4_PROPERTY_ID: "123456789",
    GA4_CLIENT_ID: "fake-ga4-client-id",
    GA4_CLIENT_SECRET: "fake-ga4-client-secret",
    GA4_REFRESH_TOKEN: "fake-ga4-refresh-token",
    MCP_GA4_SKIP_STARTUP_CHECK: "1",
  },
  sourceLintIgnore: ["setup.ts", "index.ts"],
  // Read mode: the built server, started without GA4_MCP_WRITE, must list no
  // write tool (by name verb, annotations or WRITE_TOOLS); with it on, it must
  // list one, or the read-mode pass proved nothing. ga4_send_feedback has a
  // write verb but only appends to a local log (see writeGate.ts).
  readMode: {
    writeEnv: { GA4_MCP_WRITE: "true" },
    writeTools: WRITE_TOOLS,
    readToolsWithWriteVerbs: ["ga4_send_feedback"],
  },
};

registerMcpTests(config);

// vitest does not typecheck: on a harness without the read-mode suite the
// readMode key above would be ignored and the run would still be green.
describe("harness wiring", () => {
  it("registers the read-mode suite", () => {
    expect(suitesFor(config).map(([name]) => name)).toContain("read-mode");
  });
});
