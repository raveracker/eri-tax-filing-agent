import { describe, it, expect } from "vitest";
import { buildEnvelope } from "../core/envelope.js";
import { NoopSigner } from "../core/signing.js";

describe("buildEnvelope", () => {
  const signer = new NoopSigner();

  it("should base64 encode the payload", () => {
    const payload = { serviceName: "EriLoginService", entity: "ERA001" };
    const envelope = buildEnvelope(payload, "ERA001", signer);

    const decoded = JSON.parse(
      Buffer.from(envelope.data, "base64").toString("utf-8")
    );
    expect(decoded).toEqual(payload);
  });

  it("should set eriUserId", () => {
    const envelope = buildEnvelope({ test: true }, "ERA002", signer);
    expect(envelope.eriUserId).toBe("ERA002");
  });

  it("should include a signature", () => {
    const envelope = buildEnvelope({ test: true }, "ERA003", signer);
    expect(envelope.sign).toBe("NOOP_SIGNATURE");
  });

  it("should handle complex nested payloads", () => {
    const payload = {
      serviceName: "EriItrSubmit",
      pan: "ABCDE1234F",
      header: { formName: "ITR-1", formCode: "1", ay: "2025" },
      formData: { income: 500000, tax: 12500 },
    };
    const envelope = buildEnvelope(payload, "ERA004", signer);
    const decoded = JSON.parse(
      Buffer.from(envelope.data, "base64").toString("utf-8")
    );
    expect(decoded).toEqual(payload);
  });
});
