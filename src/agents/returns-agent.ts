import { BaseAgent } from "./base-agent.js";
import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { ValidateItrResponse, SubmitItrResponse } from "../types/envelope.js";

export class ReturnsAgent extends BaseAgent {
  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: "returns.validateItr",
        description:
          "Validate an ITR (Income Tax Return) without submitting. Checks for errors in the form data. Use this before submitItr to catch issues.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            header: {
              type: "object",
              description: "ITR header metadata",
              properties: {
                formName: {
                  type: "string",
                  description: "ITR form name (ITR-1 to ITR-7)",
                },
                formCode: {
                  type: "string",
                  description: "Form code (1-7)",
                },
                mimeType: {
                  type: "string",
                  description: "Always 'json'",
                },
                entityNum: {
                  type: "string",
                  description: "PAN of the taxpayer",
                },
                entityType: {
                  type: "string",
                  description: "Entity type (P for person)",
                },
                ay: {
                  type: "string",
                  description: "Assessment year (YYYY)",
                },
                createdBy: {
                  type: "string",
                  description: "ERI user ID or PAN",
                },
                filingTypeCd: {
                  type: "string",
                  enum: ["O", "R"],
                  description: "Filing type: O=Original, R=Revised",
                },
                filingMode: {
                  type: "string",
                  description: "Filing mode (OF)",
                },
                incomeTaxSecCd: {
                  type: "string",
                  description: "Income tax section code (11/17/12)",
                },
                submittedBy: {
                  type: "string",
                  enum: ["SLF", "ERI"],
                  description: "Submitted by: SLF=Self, ERI=intermediary",
                },
              },
              required: [
                "formName",
                "formCode",
                "entityNum",
                "ay",
                "createdBy",
                "filingTypeCd",
                "filingMode",
                "incomeTaxSecCd",
                "submittedBy",
              ],
            },
            formData: {
              type: "object",
              description:
                "The complete ITR form data JSON conforming to the relevant ITR schema",
            },
          },
          required: ["pan", "header", "formData"],
        },
      },
      {
        name: "returns.submitItr",
        description:
          "Submit an ITR (Income Tax Return). Validates and submits. Returns an ARN (Acknowledgement Receipt Number) on success.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            header: {
              type: "object",
              description: "ITR header metadata (same structure as validateItr)",
            },
            formData: {
              type: "object",
              description: "The complete ITR form data JSON",
            },
          },
          required: ["pan", "header", "formData"],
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
      case "returns.validateItr":
        return this.validateItr(input, context);
      case "returns.submitItr":
        return this.submitItr(input, context);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  private async validateItr(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriValidateItr",
      pan: input.pan,
      header: input.header,
      formData: input.formData,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<ValidateItrResponse>(
      "/itrweb/auth/v0.1/returns/validate",
      envelope
    );
    if (response.successFlag) {
      context.phase = "itr-validated";
      context.completedSteps.push("validateItr");
      if (response.transactionNo) {
        context.transactionId = response.transactionNo;
      }
    }
    return { success: !!response.successFlag, data: response };
  }

  private async submitItr(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriItrSubmit",
      pan: input.pan,
      header: input.header,
      formData: input.formData,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<SubmitItrResponse>(
      "/itrweb/auth/v0.1/returns/submit",
      envelope
    );
    if (response.successFlag) {
      context.phase = "itr-submitted";
      context.arnNumber = response.arnNumber || null;
      context.completedSteps.push("submitItr");
      // Extract formCode from header for verification phase
      const header = input.header as Record<string, unknown> | undefined;
      if (header?.formCode) {
        context.formCode = header.formCode as string;
      }
    }
    return { success: !!response.successFlag, data: response };
  }
}
