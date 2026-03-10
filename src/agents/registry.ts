import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { HttpClient } from "../core/http-client.js";
import type { Signer } from "../core/signing.js";
import type { AuthManager } from "../core/auth-manager.js";
import type { BaseAgent } from "./base-agent.js";
import { AuthAgent } from "./auth-agent.js";
import { ClientAgent } from "./client-agent.js";
import { PrefillAgent } from "./prefill-agent.js";
import { ReturnsAgent } from "./returns-agent.js";
import { VerificationAgent } from "./verification-agent.js";
import { AcknowledgementAgent } from "./acknowledgement-agent.js";

export class AgentRegistry {
  private agents: Map<string, BaseAgent> = new Map();

  constructor(
    httpClient: HttpClient,
    signer: Signer,
    eriUserId: string,
    authManager: AuthManager
  ) {
    this.agents.set(
      "auth",
      new AuthAgent(httpClient, signer, eriUserId, authManager)
    );
    this.agents.set(
      "client",
      new ClientAgent(httpClient, signer, eriUserId)
    );
    this.agents.set(
      "prefill",
      new PrefillAgent(httpClient, signer, eriUserId)
    );
    this.agents.set(
      "returns",
      new ReturnsAgent(httpClient, signer, eriUserId)
    );
    this.agents.set(
      "verification",
      new VerificationAgent(httpClient, signer, eriUserId)
    );
    this.agents.set(
      "acknowledgement",
      new AcknowledgementAgent(httpClient, signer, eriUserId)
    );
  }

  getAllToolDefinitions(): ToolDefinition[] {
    const tools: ToolDefinition[] = [];
    for (const agent of this.agents.values()) {
      tools.push(...agent.getToolDefinitions());
    }
    return tools;
  }

  async routeTool(
    toolName: string,
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const [agentName] = toolName.split(".");
    const agent = this.agents.get(agentName);
    if (!agent) {
      return { success: false, error: `No agent found for tool: ${toolName}` };
    }
    return agent.executeTool(toolName, input, context);
  }
}
