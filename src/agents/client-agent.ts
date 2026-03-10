import { BaseAgent } from "./base-agent.js";
import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { EriResponse, RegisterClientResponse } from "../types/envelope.js";

export class ClientAgent extends BaseAgent {
  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: "client.addClient",
        description:
          "Initiate adding a registered taxpayer as an ERI client. Sends an OTP to the taxpayer for consent verification.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            dateOfBirth: {
              type: "string",
              description: "Date of birth in YYYY-MM-DD format",
            },
            otpSourceFlag: {
              type: "string",
              enum: ["E", "A"],
              description: "OTP source: E=eFiling, A=Aadhaar",
            },
          },
          required: ["pan", "dateOfBirth", "otpSourceFlag"],
        },
      },
      {
        name: "client.validateClientOtp",
        description:
          "Validate the OTP sent to the taxpayer during addClient flow to complete client addition.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            transactionId: {
              type: "string",
              description: "Transaction ID from addClient response",
            },
            otpSourceFlag: {
              type: "string",
              enum: ["E", "A"],
              description: "Same OTP source used in addClient",
            },
            otp: { type: "string", description: "OTP value from taxpayer" },
            validUpto: {
              type: "string",
              description: "Validity date in YYYY-MM-DD format",
            },
          },
          required: ["pan", "transactionId", "otpSourceFlag", "otp"],
        },
      },
      {
        name: "client.registerClient",
        description:
          "Register a new (unregistered) taxpayer on the eFiling portal through ERI. This is for taxpayers who don't have an eFiling account yet.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            residentialStatusCd: {
              type: "string",
              enum: ["RES", "NRI"],
              description: "Residential status",
            },
            firstName: { type: "string", description: "First name" },
            lastName: { type: "string", description: "Last name" },
            midName: { type: "string", description: "Middle name" },
            dateOfBirth: {
              type: "string",
              description: "Date of birth (YYYY-MM-DD)",
            },
            userGender: {
              type: "string",
              enum: ["M", "F", "T"],
              description: "Gender",
            },
            priMobileNum: { type: "string", description: "Primary mobile number" },
            isdCd: { type: "string", description: "ISD code" },
            priMobBelongsTo: {
              type: "string",
              description: "Mobile belongs to relationship",
            },
            priEmailRelationId: {
              type: "string",
              description: "Email belongs to relationship",
            },
            priEmailId: { type: "string", description: "Primary email" },
            addrLine1Txt: { type: "string", description: "Address line 1" },
            addrLine2Txt: { type: "string", description: "Address line 2" },
            addrLine3Txt: { type: "string", description: "Address line 3" },
            addrLine4Txt: { type: "string", description: "Address line 4" },
            addrLine5Txt: { type: "string", description: "Address line 5" },
            pinCd: { type: "string", description: "PIN code (India)" },
            zipCd: { type: "string", description: "ZIP code (Foreign)" },
            stdCd: { type: "string", description: "STD code" },
            landlineNo: { type: "string", description: "Landline number" },
            countryCd: { type: "string", description: "Country code" },
            stateCd: { type: "string", description: "State code" },
            foreignStateDesc: {
              type: "string",
              description: "Foreign state description",
            },
          },
          required: [
            "pan",
            "residentialStatusCd",
            "firstName",
            "lastName",
            "dateOfBirth",
            "userGender",
            "priMobileNum",
            "priEmailId",
            "addrLine1Txt",
          ],
        },
      },
      {
        name: "client.validateRegOtp",
        description:
          "Validate the OTPs sent during registerClient to complete registration. Requires both SMS and email OTPs.",
        input_schema: {
          type: "object" as const,
          properties: {
            pan: { type: "string", description: "PAN of the taxpayer" },
            smsTransactionId: {
              type: "string",
              description: "SMS transaction ID from registerClient response",
            },
            emailTransactionId: {
              type: "string",
              description: "Email transaction ID from registerClient response",
            },
            mobileOtp: { type: "string", description: "Mobile OTP" },
            emailOtp: { type: "string", description: "Email OTP" },
            validUpto: {
              type: "string",
              description: "Validity date (YYYY-MM-DD)",
            },
          },
          required: [
            "pan",
            "smsTransactionId",
            "emailTransactionId",
            "mobileOtp",
            "emailOtp",
          ],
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
      case "client.addClient":
        return this.addClient(input, context);
      case "client.validateClientOtp":
        return this.validateClientOtp(input, context);
      case "client.registerClient":
        return this.registerClient(input, context);
      case "client.validateRegOtp":
        return this.validateRegOtp(input, context);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  private async addClient(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload = {
      serviceName: "EriAddClientService",
      pan: input.pan,
      dateOfBirth: input.dateOfBirth,
      otpSourceFlag: input.otpSourceFlag,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/client/addClient",
      envelope
    );
    if (response.transactionId) {
      context.transactionId = response.transactionId;
      context.currentPan = input.pan as string;
    }
    return { success: !!response.successFlag, data: response };
  }

  private async validateClientOtp(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriValidateClientService",
      pan: input.pan,
      transactionId: input.transactionId,
      otpSourceFlag: input.otpSourceFlag,
      Otp: input.otp,
    };
    if (input.validUpto) payload.validUpto = input.validUpto;
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/client/validateClientOtp",
      envelope
    );
    if (response.successFlag) {
      context.phase = "client-ready";
      context.completedSteps.push("addClient");
    }
    return { success: !!response.successFlag, data: response };
  }

  private async registerClient(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriRegisterClient",
      ...input,
    };
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<RegisterClientResponse>(
      "/itrweb/auth/v0.1/client/registerClient",
      envelope
    );
    if (response.smsTransactionId) {
      context.currentPan = input.pan as string;
    }
    return { success: !!response.successFlag, data: response };
  }

  private async validateRegOtp(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriValidateRegOtp",
      pan: input.pan,
      smsTransactionId: input.smsTransactionId,
      emailTransactionId: input.emailTransactionId,
      mobileOtp: input.mobileOtp,
      emailOtp: input.emailOtp,
    };
    if (input.validUpto) payload.validUpto = input.validUpto;
    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<EriResponse>(
      "/itrweb/auth/v0.1/client/validateRegOtp",
      envelope
    );
    if (response.successFlag) {
      context.phase = "client-ready";
      context.completedSteps.push("registerClient");
    }
    return { success: !!response.successFlag, data: response };
  }
}
