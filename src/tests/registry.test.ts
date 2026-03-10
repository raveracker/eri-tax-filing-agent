import { describe, it, expect, vi } from "vitest";
import { AgentRegistry } from "../agents/registry.js";
import { NoopSigner } from "../core/signing.js";
import { HttpClient } from "../core/http-client.js";
import { AuthManager } from "../core/auth-manager.js";
import { createInitialSession, createInitialContext } from "../types/session.js";
import type { Config } from "../config.js";

function createTestRegistry() {
  const config = {
    url: "http://localhost:3001",
    clientId: "test",
    clientSecret: "test",
    accessMode: "API",
    eriUserId: "ERA001",
    anthropicApiKey: "test",
    anthropicModel: "claude-sonnet-4-6",
    dryRun: false,
    logLevel: "info",
  } as Config;

  const session = createInitialSession("ERA001");
  const httpClient = new HttpClient(config, session);
  const signer = new NoopSigner();
  const authManager = new AuthManager(session, httpClient, signer);

  return new AgentRegistry(httpClient, signer, "ERA001", authManager);
}

describe("AgentRegistry", () => {
  it("should return tool definitions from all agents", () => {
    const registry = createTestRegistry();
    const tools = registry.getAllToolDefinitions();

    expect(tools.length).toBeGreaterThan(0);

    const toolNames = tools.map((t) => t.name);
    expect(toolNames).toContain("auth.login");
    expect(toolNames).toContain("auth.logout");
    expect(toolNames).toContain("client.addClient");
    expect(toolNames).toContain("client.validateClientOtp");
    expect(toolNames).toContain("client.registerClient");
    expect(toolNames).toContain("client.validateRegOtp");
    expect(toolNames).toContain("prefill.requestOtp");
    expect(toolNames).toContain("prefill.getPrefill");
    expect(toolNames).toContain("returns.validateItr");
    expect(toolNames).toContain("returns.submitItr");
    expect(toolNames).toContain("verification.updateVerMode");
    expect(toolNames).toContain("verification.generateEvc");
    expect(toolNames).toContain("verification.verifyEvc");
    expect(toolNames).toContain("acknowledgement.getAcknowledgement");
  });

  it("should return 14 tools total", () => {
    const registry = createTestRegistry();
    const tools = registry.getAllToolDefinitions();
    expect(tools).toHaveLength(14);
  });

  it("should return error for unknown tool", async () => {
    const registry = createTestRegistry();
    const context = createInitialContext("ERA001");
    const result = await registry.routeTool("unknown.tool", {}, context);
    expect(result.success).toBe(false);
    expect(result.error).toContain("No agent found");
  });

  it("should have proper input schemas on all tools", () => {
    const registry = createTestRegistry();
    const tools = registry.getAllToolDefinitions();

    for (const tool of tools) {
      expect(tool.input_schema).toBeDefined();
      expect(tool.input_schema.type).toBe("object");
      expect(tool.description).toBeTruthy();
    }
  });
});
