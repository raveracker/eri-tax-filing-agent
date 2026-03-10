import { BaseAgent } from "./base-agent.js";
import type { ToolDefinition, ToolResult } from "../types/tools.js";
import type { WorkflowContext } from "../types/session.js";
import type { LoginResponse } from "../types/envelope.js";
import type { AuthManager } from "../core/auth-manager.js";
import type { HttpClient } from "../core/http-client.js";
import type { Signer } from "../core/signing.js";

export class AuthAgent extends BaseAgent {
  private authManager: AuthManager;

  constructor(
    httpClient: HttpClient,
    signer: Signer,
    eriUserId: string,
    authManager: AuthManager
  ) {
    super(httpClient, signer, eriUserId);
    this.authManager = authManager;
  }

  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: "auth.login",
        description:
          "Login to the ERI eFiling system. For ERI Type-2: uses ERI credentials. For ERI Type-3: uses taxpayer PAN + OTP. Returns an auth token for subsequent API calls.",
        input_schema: {
          type: "object" as const,
          properties: {
            entity: {
              type: "string",
              description:
                "ERI userId (Type-2) or taxpayer PAN (Type-3)",
            },
            pass: {
              type: "string",
              description:
                "Base64-encoded encrypted password. Omit when submitting OTP.",
            },
            otpSourceFlag: {
              type: "string",
              enum: ["E", "A"],
              description:
                "OTP source: E=eFiling, A=Aadhaar. Required for OTP-based login (Type-3).",
            },
            otp: {
              type: "string",
              description: "OTP value (second call in OTP flow)",
            },
            transactionId: {
              type: "string",
              description:
                "Transaction ID from initial login call (required when submitting OTP)",
            },
          },
          required: ["entity"],
        },
      },
      {
        name: "auth.logout",
        description: "Logout from the ERI eFiling system, invalidating the current session.",
        input_schema: {
          type: "object" as const,
          properties: {
            entity: {
              type: "string",
              description: "ERI userId (Type-2) or PAN (Type-3)",
            },
            pan: {
              type: "string",
              description: "PAN of the taxpayer (if applicable)",
            },
          },
          required: ["entity"],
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
      case "auth.login":
        return this.login(input, context);
      case "auth.logout":
        return this.logout(input, context);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  private async login(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriLoginService",
      entity: input.entity,
    };
    if (input.pass) payload.pass = input.pass;
    if (input.otpSourceFlag) payload.otpSourceFlag = input.otpSourceFlag;
    if (input.otp) payload.otp = input.otp;
    if (input.transactionId) payload.transactionId = input.transactionId;

    const envelope = this.buildEnvelope(payload);
    const response = await this.httpClient.post<LoginResponse>(
      "/login",
      envelope,
      false
    );

    if (response.autkn) {
      this.authManager.setAuthToken(
        response.autkn,
        response.entity || (input.entity as string)
      );
      context.phase = "authenticated";
      context.completedSteps.push("login");
    }

    return { success: !!response.autkn, data: response };
  }

  private async logout(
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    const payload: Record<string, unknown> = {
      serviceName: "EriLogoutService",
      entity: input.entity,
    };
    if (input.pan) payload.pan = input.pan;

    const envelope = this.buildEnvelope(payload);
    await this.httpClient.post("/logout", envelope, true);
    this.authManager.clearAuth();
    context.phase = "idle";
    context.completedSteps.push("logout");

    return { success: true, data: { message: "Logged out successfully" } };
  }
}
