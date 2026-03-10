import { config as dotenvConfig } from "dotenv";
import { z } from "zod";

dotenvConfig();

const configSchema = z.object({
  url: z.string().url("URL must be a valid URL"),
  clientId: z.string().min(1, "CLIENT_ID is required"),
  clientSecret: z.string().min(1, "CLIENT_SECRET is required"),
  accessMode: z.string().default("API"),
  eriUserId: z.string().min(1, "ERI_USER_ID is required"),
  anthropicApiKey: z.string().min(1, "ANTHROPIC_API_KEY is required"),
  anthropicModel: z.string().default("claude-sonnet-4-6"),
  dscKeyPath: z.string().optional(),
  dscKeyPassphrase: z.string().optional(),
  dryRun: z
    .string()
    .transform((v) => v === "true")
    .default("false"),
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(): Config {
  return configSchema.parse({
    url: process.env.URL,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    accessMode: process.env.ACCESS_MODE,
    eriUserId: process.env.ERI_USER_ID,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    anthropicModel: process.env.ANTHROPIC_MODEL,
    dscKeyPath: process.env.DSC_KEY_PATH,
    dscKeyPassphrase: process.env.DSC_KEY_PASSPHRASE,
    dryRun: process.env.DRY_RUN,
    logLevel: process.env.LOG_LEVEL,
  });
}
