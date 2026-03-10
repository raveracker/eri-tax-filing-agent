import { describe, it, expect } from "vitest";
import {
  isValidTransition,
  getNextPhase,
  getPhaseDescription,
} from "../orchestrator/workflow-state.js";

describe("workflow state machine", () => {
  describe("isValidTransition", () => {
    it("should allow login from idle", () => {
      expect(isValidTransition("idle", "login")).toBe(true);
    });

    it("should allow addClient from authenticated", () => {
      expect(isValidTransition("authenticated", "addClient")).toBe(true);
    });

    it("should allow getPrefill from client-ready", () => {
      expect(isValidTransition("client-ready", "getPrefill")).toBe(true);
    });

    it("should allow submitItr from itr-validated", () => {
      expect(isValidTransition("itr-validated", "submitItr")).toBe(true);
    });

    it("should allow verifyEvc from verification-pending", () => {
      expect(isValidTransition("verification-pending", "verifyEvc")).toBe(true);
    });

    it("should allow logout from any authenticated state", () => {
      expect(isValidTransition("authenticated", "logout")).toBe(true);
      expect(isValidTransition("itr-submitted", "logout")).toBe(true);
      expect(isValidTransition("verified", "logout")).toBe(true);
    });

    it("should not allow login from authenticated", () => {
      expect(isValidTransition("authenticated", "login")).toBe(false);
    });

    it("should not allow submitItr from idle", () => {
      expect(isValidTransition("idle", "submitItr")).toBe(false);
    });
  });

  describe("getNextPhase", () => {
    it("should return authenticated after login", () => {
      expect(getNextPhase("idle", "login")).toBe("authenticated");
    });

    it("should return itr-submitted after submitItr", () => {
      expect(getNextPhase("itr-validated", "submitItr")).toBe("itr-submitted");
    });

    it("should return null for invalid transitions", () => {
      expect(getNextPhase("idle", "submitItr")).toBeNull();
    });
  });

  describe("getPhaseDescription", () => {
    it("should return descriptions for all phases", () => {
      expect(getPhaseDescription("idle")).toContain("Not logged in");
      expect(getPhaseDescription("authenticated")).toContain("Logged in");
      expect(getPhaseDescription("itr-submitted")).toContain("submitted");
    });
  });
});
