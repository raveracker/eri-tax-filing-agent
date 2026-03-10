import { BaseAgent } from "./base-agent.js";
import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { AcknowledgementResponse } from "../types/envelope.js";

export class AcknowledgementAgent extends BaseAgent {
  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: "acknowledgement.getAcknowledgement",
        description:
          "Download the acknowledgement PDF for a submitted and verified ITR. Returns the PDF as Base64-encoded bytes.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            arnNumber: {
              type: "string",
              description: "Acknowledgement Receipt Number from ITR submission",
            },
          },
          required: ["pan", "arnNumber"],
        },
      },
    ];
  }

  async executeTool(
    toolName: string,
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    switch (toolName) {
      case "acknowledgement.getAcknowledgement":
        return this.getAcknowledgement(input, context);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  private async getAcknowledgement(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriGetAckowledgement",
      pan: input.pan,
      arnNumber: input.arnNumber,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<AcknowledgementResponse>(
      "/itrweb/auth/v0.1/returns/getAcknowledgement",
      envelope
    );
    if (response.successFlag || response.ack) {
      context.phase = "acknowledged";
      context.completedSteps.push("getAcknowledgement");
    }
    return {
      success: !!(response.successFlag || response.ack),
      data: response.ack
        ? {
            ...response,
            ack: `[Base64 PDF - ${response.ack.length} chars]`,
          }
        : response,
    };
  }
}
