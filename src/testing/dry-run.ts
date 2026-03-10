import axios from "axios";
import type {
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

const cannedResponses: Record<string, unknown> = {
  "/login": {
    messages: [
      { code: "EF00000", type: "INFO", desc: "OK", fieldName: null },
    ],
    errors: [],
    entity: "ERA0000001",
    transactionId: "dry-run-txn",
    autkn: "dry-run-auth-token",
  },
  "/logout": {},
  "/itrweb/auth/v0.1/client/addClient": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-client-txn",
    httpStatus: "SUBMITTED",
  },
  "/itrweb/auth/v0.1/client/validateClientOtp": {
    messages: [],
    errors: [],
    successFlag: true,
    httpStatus: "SUBMITTED",
  },
  "/itrweb/auth/v0.1/client/registerClient": {
    messages: [],
    errors: [],
    successFlag: true,
    smsTransactionId: "dry-run-sms-txn",
    emailTransactionId: "dry-run-email-txn",
    httpStatus: "SUBMITTED",
  },
  "/itrweb/auth/v0.1/client/validateRegOtp": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-reg-txn",
    httpStatus: "SUBMITTED",
  },
  "/itrweb/auth/v0.1/prefill/requestOtp": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-prefill-txn",
    httpStatus: "SUBMITTED",
  },
  "/itrweb/auth/v0.1/prefill/getPrefill": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-txn",
    Prefill: "eyJzYW1wbGVQcmVmaWxsIjp0cnVlfQ==",
  },
  "/itrweb/auth/v0.1/returns/validate": {
    serviceName: "EriValidateItr",
    pan: "",
    header: { formName: null },
    messages: [],
    errors: [],
    arnNumber: null,
    successFlag: true,
    transactionNo: "ITR000000000001",
  },
  "/itrweb/auth/v0.1/returns/submit": {
    serviceName: "EriItrSubmit",
    arnNumber: "100156160290920",
    successFlag: true,
    transactionNo: "ITR000000000002",
    httpStatus: "ACCEPTED",
  },
  "/itrweb/auth/v0.1/everify/updateVerMode": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-ver-txn",
    httpStatus: "OK",
  },
  "/itrweb/auth/v0.1/everify/generateEvc": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-evc-txn",
    httpStatus: "OK",
  },
  "/itrweb/auth/v0.1/everify/verifyEvc": {
    messages: [],
    errors: [],
    successFlag: true,
    transactionId: "dry-run-txn",
    httpStatus: "OK",
  },
  "/itrweb/auth/v0.1/returns/getAcknowledgement": {
    messages: [],
    errors: [],
    successFlag: true,
    ack: "TW9jayBQREYgY29udGVudA==",
  },
};

export function installDryRunInterceptor(): void {
  axios.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const url = config.url || "";
      const path = new URL(url, config.baseURL || "http://localhost").pathname;

      // Decode and log the request
      const body = config.data as { data?: string } | undefined;
      if (body?.data) {
        try {
          const decoded = Buffer.from(body.data, "base64").toString("utf-8");
          console.log(`[DRY RUN] ${config.method?.toUpperCase()} ${path}`);
          console.log(`[DRY RUN] Decoded payload: ${decoded}`);
        } catch {
          console.log(`[DRY RUN] ${config.method?.toUpperCase()} ${path} (could not decode)`);
        }
      }

      // Find matching canned response
      const cannedResponse = cannedResponses[path];
      if (cannedResponse !== undefined) {
        const error = new axios.AxiosError(
          "Dry run intercepted",
          "ERR_DRY_RUN",
          config,
          null,
          {
            data: cannedResponse,
            status: 200,
            statusText: "OK",
            headers: {},
            config,
          } as AxiosResponse
        );
        return Promise.reject(error);
      }

      return config;
    }
  );

  axios.interceptors.response.use(
    undefined,
    (error) => {
      if (
        error instanceof axios.AxiosError &&
        error.code === "ERR_DRY_RUN" &&
        error.response
      ) {
        return Promise.resolve(error.response);
      }
      return Promise.reject(error);
    }
  );

  console.log("[DRY RUN] Interceptor installed — no real API calls will be made");
}
