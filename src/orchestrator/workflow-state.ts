import type { WorkflowPhase } from "../types/session.js";

interface PhaseTransition {
  from: WorkflowPhase[];
  to: WorkflowPhase;
  trigger: string;
}

const transitions: PhaseTransition[] = [
  { from: ["idle"], to: "authenticated", trigger: "login" },
  { from: ["authenticated"], to: "client-ready", trigger: "addClient" },
  { from: ["authenticated"], to: "client-ready", trigger: "registerClient" },
  { from: ["client-ready"], to: "prefill-fetched", trigger: "getPrefill" },
  {
    from: ["prefill-fetched", "client-ready"],
    to: "itr-validated",
    trigger: "validateItr",
  },
  {
    from: ["itr-validated", "prefill-fetched", "client-ready"],
    to: "itr-submitted",
    trigger: "submitItr",
  },
  {
    from: ["itr-submitted"],
    to: "verification-pending",
    trigger: "updateVerMode",
  },
  {
    from: ["itr-submitted"],
    to: "verification-pending",
    trigger: "generateEvc",
  },
  { from: ["verification-pending"], to: "verified", trigger: "verifyEvc" },
  {
    from: ["itr-submitted", "verified"],
    to: "acknowledged",
    trigger: "getAcknowledgement",
  },
  // Logout from any state
  {
    from: [
      "authenticated",
      "client-ready",
      "prefill-fetched",
      "itr-validated",
      "itr-submitted",
      "verification-pending",
      "verified",
      "acknowledged",
    ],
    to: "idle",
    trigger: "logout",
  },
];

export function isValidTransition(
  currentPhase: WorkflowPhase,
  trigger: string
): boolean {
  return transitions.some(
    (t) => t.from.includes(currentPhase) && t.trigger === trigger
  );
}

export function getNextPhase(
  currentPhase: WorkflowPhase,
  trigger: string
): WorkflowPhase | null {
  const t = transitions.find(
    (t) => t.from.includes(currentPhase) && t.trigger === trigger
  );
  return t?.to ?? null;
}

export function getPhaseDescription(phase: WorkflowPhase): string {
  const descriptions: Record<WorkflowPhase, string> = {
    idle: "Not logged in. Start by logging in.",
    authenticated: "Logged in. Add a client or proceed with an existing client.",
    "client-ready":
      "Client added. Fetch prefill data or prepare ITR for submission.",
    "prefill-fetched":
      "Prefill data fetched. Prepare and validate the ITR form.",
    "itr-validated": "ITR validated successfully. Ready to submit.",
    "itr-submitted":
      "ITR submitted. Choose verification mode and e-verify the return.",
    "verification-pending":
      "EVC/OTP generated. Waiting for verification code from taxpayer.",
    verified:
      "ITR verified. Download the acknowledgement receipt.",
    acknowledged:
      "Acknowledgement downloaded. Workflow complete. You may logout.",
  };
  return descriptions[phase];
}
