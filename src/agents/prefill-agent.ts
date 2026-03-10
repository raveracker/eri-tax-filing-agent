import { BaseAgent } from "./base-agent.js";
import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { EriResponse, PrefillResponse } from "../types/envelope.js";

export class PrefillAgent extends BaseAgent {
  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: "prefill.requestOtp",
        description:
          "Request an OTP for taxpayer consent to fetch prefill data. The OTP will be sent to the taxpayer's registered mobile/email or Aadhaar-linked mobile.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            assessmentYear: {
              type: "string",
              description: "Assessment year (e.g., 2025)",
            },
            otpSourceFlag: {
              type: "string",
              enum: ["E", "A"],
              description: "OTP source: E=eFiling, A=Aadhaar",
            },
          },
          required: ["pan", "assessmentYear", "otpSourceFlag"],
        },
      },
      {
        name: "prefill.getPrefill",
        description:
          "Fetch the taxpayer's prefill data (TDS, income, tax payments, etc.) after OTP consent. Returns encrypted prefill JSON.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            assessmentYear: {
              type: "string",
              description: "Assessment year",
            },
            otpSourceFlag: {
              type: "string",
              enum: ["E", "A"],
              description: "OTP source used in requestOtp",
            },
            mobileOtp: {
              type: "string",
              description: "Mobile OTP from taxpayer",
            },
            emailOtp: {
              type: "string",
              description: "Email OTP (required if otpSourceFlag=E)",
            },
            transactionId: {
              type: "string",
              description: "Transaction ID from requestOtp response",
            },
          },
          required: ["pan", "assessmentYear", "otpSourceFlag", "transactionId"],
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
      case "prefill.requestOtp":
        return this.requestOtp(input, context);
      case "prefill.getPrefill":
        return this.getPrefill(input, context);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  private async requestOtp(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriGetPrefill",
      pan: input.pan,
      assessmentYear: input.assessmentYear,
      otpSourceFlag: input.otpSourceFlag,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/prefill/requestOtp",
      envelope
    );
    if (response.transactionId) {
      context.transactionId = response.transactionId;
      context.currentPan = input.pan as string;
      context.assessmentYear = input.assessmentYear as string;
    }
    return { success: !!response.successFlag, data: response };
  }

  private async getPrefill(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriGetPrefill",
      pan: input.pan,
      assessmentYear: input.assessmentYear,
      otpSourceFlag: input.otpSourceFlag,
      transactionId: input.transactionId,
    };
    if (input.mobileOtp) payload.mobileOtp = input.mobileOtp;
    if (input.emailOtp) payload.emailOtp = input.emailOtp;

    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<PrefillResponse>(
      "/itrweb/auth/v0.1/prefill/getPrefill",
      envelope
    );
    if (response.successFlag) {
      context.phase = "prefill-fetched";
      context.completedSteps.push("getPrefill");
    }
    return { success: !!response.successFlag, data: response };
  }
}
