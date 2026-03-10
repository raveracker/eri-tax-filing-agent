import { BaseAgent } from "./base-agent.js";
import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { EriResponse } from "../types/envelope.js";

export class VerificationAgent extends BaseAgent {
  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: "verification.updateVerMode",
        description:
          "Update verification mode after ITR submission. Choose LATER to e-verify later, or ITRV to send ITR-V by post.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            verMode: {
              type: "string",
              enum: ["LATER", "ITRV"],
              description: "Verification mode: LATER=verify later, ITRV=send by post",
            },
            ackNum: {
              type: "string",
              description: "Acknowledgement number from ITR submission",
            },
            ay: { type: "string", description: "Assessment year (YYYY)" },
            formCode: {
              type: "string",
              description: "ITR form code (1-7)",
            },
          },
          required: ["pan", "verMode", "ackNum", "ay", "formCode"],
        },
      },
      {
        name: "verification.generateEvc",
        description:
          "Generate an EVC (Electronic Verification Code) or Aadhaar OTP for e-verifying the filed return.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            verMode: {
              type: "string",
              enum: ["AADHAAR", "BANKEVC", "DEMATEVC"],
              description:
                "Verification mode: AADHAAR=Aadhaar OTP, BANKEVC=Bank EVC, DEMATEVC=Demat EVC",
            },
            ackNum: {
              type: "string",
              description: "Acknowledgement number",
            },
            ay: { type: "string", description: "Assessment year (YYYY)" },
            formCode: {
              type: "string",
              description: "ITR form code (1-7)",
            },
          },
          required: ["pan", "verMode", "ackNum", "ay", "formCode"],
        },
      },
      {
        name: "verification.verifyEvc",
        description:
          "Verify a filed ITR using OTP (Aadhaar) or EVC (Bank/Demat). Completes the e-verification process.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            ay: { type: "string", description: "Assessment year (YYYY)" },
            formCode: {
              type: "string",
              description: "ITR form code (1-7)",
            },
            ackNum: {
              type: "string",
              description: "Acknowledgement number",
            },
            transactionId: {
              type: "string",
              description: "Transaction ID from generateEvc",
            },
            verMode: {
              type: "string",
              enum: ["AADHAAR", "BANKEVC", "DEMATEVC"],
              description: "Verification mode",
            },
            otpValue: {
              type: "string",
              description: "OTP value (required if verMode=AADHAAR)",
            },
            evcValue: {
              type: "string",
              description: "EVC value (required if verMode=BANKEVC or DEMATEVC)",
            },
          },
          required: ["pan", "ay", "formCode", "ackNum", "transactionId", "verMode"],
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
      case "verification.updateVerMode":
        return this.updateVerMode(input, context);
      case "verification.generateEvc":
        return this.generateEvc(input, context);
      case "verification.verifyEvc":
        return this.verifyEvc(input, context);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  private async updateVerMode(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriUpdateVerMode",
      pan: input.pan,
      verMode: input.verMode,
      ackNum: input.ackNum,
      ay: input.ay,
      formCode: input.formCode,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/everify/updateVerMode",
      envelope
    );
    if (response.successFlag) {
      context.phase = "verification-pending";
      context.completedSteps.push("updateVerMode");
    }
    return { success: !!response.successFlag, data: response };
  }

  private async generateEvc(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriGenerateEvcService",
      pan: input.pan,
      verMode: input.verMode,
      ackNum: input.ackNum,
      ay: input.ay,
      formCode: input.formCode,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/everify/generateEvc",
      envelope
    );
    if (response.transactionId) {
      context.transactionId = response.transactionId;
      context.phase = "verification-pending";
      context.completedSteps.push("generateEvc");
    }
    return { success: !!response.successFlag, data: response };
  }

  private async verifyEvc(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriVerifyEvcService",
      pan: input.pan,
      ay: input.ay,
      formCode: input.formCode,
      ackNum: input.ackNum,
      transactionId: input.transactionId,
      verMode: input.verMode,
    };
    if (input.otpValue) payload.otpValue = input.otpValue;
    if (input.evcValue) payload.evcValue = input.evcValue;

    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/everify/verifyEvc",
      envelope
    );
    if (response.successFlag) {
      context.phase = "verified";
      context.completedSteps.push("verifyEvc");
    }
    return { success: !!response.successFlag, data: response };
  }
}
