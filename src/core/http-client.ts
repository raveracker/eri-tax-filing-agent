import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";
import type { Config } from "../config.js";
import type { SessionState } from "../types/session.js";
import type { Envelope, EriResponse } from "../types/envelope.js";

export class HttpClient {
  private client: AxiosInstance;
  private config: Config;
  private session: SessionState;

  constructor(config: Config, session: SessionState) {
    this.config = config;
    this.session = session;
    this.client = axios.create({
      baseURL: config.url,
      headers: { "Content-Type": "application/json" },
      timeout: 30000,
    });
  }

  async post<T extends EriResponse>(
    path: string,
    envelope: Envelope,
    requiresAuth = true
  ): Promise<T> {
    const headers: Record<string, string> = {
      clientId: this.config.clientId,
      clientSecret: this.config.clientSecret,
      accessMode: this.config.accessMode,
    };

    if (requiresAuth && this.session.authToken) {
      headers.authToken = this.session.authToken;
    }

    const axiosConfig: AxiosRequestConfig = { headers };

    const response = await this.client.post<T>(path, envelope, axiosConfig);
    return response.data;
  }

  updateSession(session: SessionState): void {
    this.session = session;
  }
}
