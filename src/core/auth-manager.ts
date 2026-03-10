import type { SessionState } from "../types/session.js";
import type { LoginResponse } from "../types/envelope.js";
import type { HttpClient } from "./http-client.js";
import type { Signer } from "./signing.js";
import { buildEnvelope } from "./envelope.js";

export class AuthManager {
  private session: SessionState;
  private httpClient: HttpClient;
  private signer: Signer;

  constructor(
    session: SessionState,
    httpClient: HttpClient,
    signer: Signer
  ) {
    this.session = session;
    this.httpClient = httpClient;
    this.signer = signer;
  }

  isAuthenticated(): boolean {
    return this.session.authToken !== null;
  }

  getAuthToken(): string | null {
    return this.session.authToken;
  }

  setAuthToken(token: string, entity: string): void {
    this.session.authToken = token;
    this.session.loggedInEntity = entity;
    this.httpClient.updateSession(this.session);
  }

  clearAuth(): void {
    this.session.authToken = null;
    this.session.loggedInEntity = null;
    this.httpClient.updateSession(this.session);
  }

  getSession(): SessionState {
    return this.session;
  }
}
