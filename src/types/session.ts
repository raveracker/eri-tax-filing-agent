export type WorkflowPhase =
  | "idle"
  | "authenticated"
  | "client-ready"
  | "prefill-fetched"
  | "itr-validated"
  | "itr-submitted"
  | "verification-pending"
  | "verified"
  | "acknowledged";

export interface SessionState {
  authToken: string | null;
  eriUserId: string;
  loggedInEntity: string | null;
}

export interface WorkflowContext {
  phase: WorkflowPhase;
  currentPan: string | null;
  assessmentYear: string | null;
  arnNumber: string | null;
  ackNumber: string | null;
  transactionId: string | null;
  formCode: string | null;
  completedSteps: string[];
}

export function createInitialContext(eriUserId: string): WorkflowContext {
  return {
    phase: "idle",
    currentPan: null,
    assessmentYear: null,
    arnNumber: null,
    ackNumber: null,
    transactionId: null,
    formCode: null,
    completedSteps: [],
  };
}

export function createInitialSession(eriUserId: string): SessionState {
  return {
    authToken: null,
    eriUserId,
    loggedInEntity: null,
  };
}
