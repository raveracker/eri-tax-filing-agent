import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "../config.js";
import type { AgentRegistry } from "../agents/registry.js";
import type { WorkflowContext } from "../types/session.js";
import { ToolRouter } from "./tool-router.js";
import { buildSystemPrompt } from "./system-prompt.js";

type Message = Anthropic.MessageParam;
type ContentBlock = Anthropic.ContentBlock;

export class Orchestrator {
  private client: Anthropic;
  private model: string;
  private registry: AgentRegistry;
  private router: ToolRouter;
  private context: WorkflowContext;
  private conversationHistory: Message[] = [];
  private dryRun: boolean;

  constructor(
    config: Config,
    registry: AgentRegistry,
    context: WorkflowContext
  ) {
    this.client = new Anthropic({ apiKey: config.anthropicApiKey });
    this.model = config.anthropicModel;
    this.registry = registry;
    this.router = new ToolRouter(registry);
    this.context = context;
    this.dryRun = config.dryRun;
  }

  async run(userMessage: string): Promise<string> {
    this.conversationHistory.push({
      role: "user",
      content: userMessage,
    });

    const systemPrompt = buildSystemPrompt(this.context);
    const tools = this.registry.getAllToolDefinitions();

    let response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: systemPrompt,
      tools,
      messages: this.conversationHistory,
    });

    // Tool use loop
    while (response.stop_reason === "tool_use") {
      const assistantContent = response.content;
      this.conversationHistory.push({
        role: "assistant",
        content: assistantContent,
      });

      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of assistantContent) {
        if (block.type === "tool_use") {
          const toolName = block.name;
          const toolInput = block.input as Record<string, unknown>;

          let result: { success: boolean; data?: unknown; error?: string };

          if (this.dryRun) {
            console.log(
              `[DRY RUN] Tool: ${toolName}, Input: ${JSON.stringify(toolInput, null, 2)}`
            );
            result = {
              success: true,
              data: {
                messages: [
                  {
                    code: "EF00000",
                    type: "INFO",
                    desc: "OK (dry run)",
                    fieldName: null,
                  },
                ],
                errors: [],
                successFlag: true,
                transactionId: "DRY_RUN_TXN_" + Date.now(),
                httpStatus: "SUBMITTED",
              },
            };
          } else {
            result = await this.router.dispatch(
              toolName,
              toolInput,
              this.context
            );
          }

          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: JSON.stringify(
              result.success
                ? result.data
                : { error: result.error }
            ),
            is_error: !result.success,
          });
        }
      }

      this.conversationHistory.push({
        role: "user",
        content: toolResults,
      });

      response = await this.client.messages.create({
        model: this.model,
        max_tokens: 4096,
        system: buildSystemPrompt(this.context),
        tools,
        messages: this.conversationHistory,
      });
    }

    // Extract text response
    const assistantContent = response.content;
    this.conversationHistory.push({
      role: "assistant",
      content: assistantContent,
    });

    const textBlocks = assistantContent.filter(
      (b): b is Anthropic.TextBlock => b.type === "text"
    );
    return textBlocks.map((b) => b.text).join("\n");
  }
}
