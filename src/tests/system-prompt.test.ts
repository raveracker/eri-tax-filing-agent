import { describe, it, expect } from "vitest";
import { buildSystemPrompt } from "../orchestrator/system-prompt.js";
import { createInitialContext } from "../types/session.js";

describe("buildSystemPrompt", () => {
  it("should include workflow phase in system prompt", () => {
    const context = createInitialContext("ERA001");
    const prompt = buildSystemPrompt(context);
    expect(prompt).toContain("idle");
    expect(prompt).toContain("Not logged in");
  });

  it("should include completed steps when present", () => {
    const context = createInitialContext("ERA001");
    context.phase = "authenticated";
    context.completedSteps = ["login"];
    const prompt = buildSystemPrompt(context);
    expect(prompt).toContain("login");
    expect(prompt).toContain("authenticated");
  });

  it("should include PAN when set", () => {
    const context = createInitialContext("ERA001");
    context.currentPan = "ABCDE1234F";
    const prompt = buildSystemPrompt(context);
    expect(prompt).toContain("ABCDE1234F");
  });

  it("should include ARN when set", () => {
    const context = createInitialContext("ERA001");
    context.arnNumber = "100156160290920";
    const prompt = buildSystemPrompt(context);
    expect(prompt).toContain("100156160290920");
  });

  it("should include tool workflow sequence", () => {
    const context = createInitialContext("ERA001");
    const prompt = buildSystemPrompt(context);
    expect(prompt).toContain("auth.login");
    expect(prompt).toContain("returns.submitItr");
    expect(prompt).toContain("acknowledgement.getAcknowledgement");
  });
});
