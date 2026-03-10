import { describe, it, expect } from "vitest";
import { NoopSigner } from "../core/signing.js";

describe("NoopSigner", () => {
  it("should return a fixed signature", () => {
    const signer = new NoopSigner();
    expect(signer.sign("any data")).toBe("NOOP_SIGNATURE");
  });

  it("should return the same signature regardless of input", () => {
    const signer = new NoopSigner();
    expect(signer.sign("data1")).toBe(signer.sign("data2"));
  });
});
