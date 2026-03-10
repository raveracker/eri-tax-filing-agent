import type { Envelope } from "../types/envelope.js";
import type { Signer } from "./signing.js";

export function buildEnvelope(
  payload: Record<string, unknown>,
  eriUserId: string,
  signer: Signer
): Envelope {
  const jsonStr = JSON.stringify(payload);
  const data = Buffer.from(jsonStr, "utf-8").toString("base64");
  const sign = signer.sign(jsonStr);

  return { data, sign, eriUserId };
}
