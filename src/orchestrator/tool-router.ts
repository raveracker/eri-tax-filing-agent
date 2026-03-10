import type { AgentRegistry } from "../agents/registry.js";
import type { WorkflowContext } from "../types/session.js";
import type { ToolResult } from "../types/tools.js";

export class ToolRouter {
  private registry: AgentRegistry;

  constructor(registry: AgentRegistry) {
    this.registry = registry;
  }

  async dispatch(
    toolName: string,
    input: Record<string, unknown>,
    context: WorkflowContext
  ): Promise<ToolResult> {
    try {
      const result = await this.registry.routeTool(toolName, input, context);
      this.updateContextFromResult(toolName, input, result, context);
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      return { success: false, error: message };
    }
  }

  private updateContextFromResult(
    toolName: string,
    input: Record<string, unknown>,
    result: ToolResult,
    context: WorkflowContext
  ): void {
    if (!result.success) return;

    const data = result.data as Record<string, unknown> | undefined;
    if (!data) return;

    // Track ARN from submit
    if (toolName === "returns.submitItr" && data.arnNumber) {
      context.arnNumber = data.arnNumber as string;
      context.ackNumber = data.arnNumber as string;
    }

    // Track PAN from various operations
    if (input.pan && typeof input.pan === "string") {
      context.currentPan = input.pan;
    }

    // Track assessment year
    if (input.assessmentYear && typeof input.assessmentYear === "string") {
      context.assessmentYear = input.assessmentYear;
    }
    if (input.ay && typeof input.ay === "string") {
      context.assessmentYear = input.ay;
    }
  }
}
