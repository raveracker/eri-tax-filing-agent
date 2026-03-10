import * as readline from "readline";
import { loadConfig } from "./config.js";
import { HttpClient } from "./core/http-client.js";
import { AuthManager } from "./core/auth-manager.js";
import { DscSigner, NoopSigner } from "./core/signing.js";
import type { Signer } from "./core/signing.js";
import { AgentRegistry } from "./agents/registry.js";
import { Orchestrator } from "./orchestrator/orchestrator.js";
import {
  createInitialSession,
  createInitialContext,
} from "./types/session.js";

async function main() {
  const config = loadConfig();

  const session = createInitialSession(config.eriUserId);
  const context = createInitialContext(config.eriUserId);
  const httpClient = new HttpClient(config, session);

  let signer: Signer;
  if (config.dscKeyPath) {
    signer = new DscSigner(config.dscKeyPath, config.dscKeyPassphrase);
  } else {
    console.log("[info] No DSC key configured, using NoopSigner");
    signer = new NoopSigner();
  }

  const authManager = new AuthManager(session, httpClient, signer);
  const registry = new AgentRegistry(
    httpClient,
    signer,
    config.eriUserId,
    authManager
  );
  const orchestrator = new Orchestrator(config, registry, context);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("ERI Tax Filing Agent");
  console.log("Type your message to begin. Type 'exit' to quit.\n");

  const prompt = () => {
    rl.question("You: ", async (input) => {
      const trimmed = input.trim();
      if (!trimmed) {
        prompt();
        return;
      }
      if (trimmed.toLowerCase() === "exit") {
        if (authManager.isAuthenticated()) {
          console.log("\nLogging out...");
          try {
            await orchestrator.run("Please logout now.");
          } catch {
            // best-effort logout
          }
        }
        console.log("Goodbye.");
        rl.close();
        process.exit(0);
      }

      try {
        const response = await orchestrator.run(trimmed);
        console.log(`\nAssistant: ${response}\n`);
      } catch (error) {
        const msg =
          error instanceof Error ? error.message : String(error);
        console.error(`\nError: ${msg}\n`);
      }
      prompt();
    });
  };

  prompt();
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
