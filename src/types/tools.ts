import type Anthropic from "@anthropic-ai/sdk";

export type ToolDefinition = Anthropic.Tool;

export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
}
