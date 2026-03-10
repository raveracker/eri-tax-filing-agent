import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { HttpClient } from "../core/http-client.js";
import type { Signer } from "../core/signing.js";
import type { WorkflowContext } from "../types/session.js";
import { buildEnvelope } from "../core/envelope.js";

export abstract class BaseAgent {
  protected httpClient: HttpClient;
  protected signer: Signer;
  protected eriUserId: string;

  constructor(httpClient: HttpClient, signer: Signer, eriUserId: string) {
    this.httpClient = httpClient;
    this.signer = signer;
    this.eriUserId = eriUserId;
  }

  abstract getToolDefinitions(): ToolDefinition[];

  abstract executeTool(
    toolName: string,
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult>;

  protected buildEnvelope(payload: Record<string, unknown>) {
    return buildEnvelope(payload, this.eriUserId, this.signer);
  }
}
