import express from "express";
import type { Request, Response } from "express";

const app = express();
app.use(express.json());

function decodeEnvelope(body: { data?: string }): Record<string, unknown> {
  if (!body.data) return {};
  try {
    const json = Buffer.from(body.data, "base64").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return {};
  }
}

function logRequest(path: string, payload: Record<string, unknown>) {
  console.log(`[mock] ${path} → ${JSON.stringify(payload, null, 2)}`);
}

// Login
app.post("/login", (req: Request, res: Response) => {
  const payload = decodeEnvelope(req.body);
  logRequest("/login", payload);

  if (payload.otp) {
    // OTP validation step
    res.json({
      messages: [
        { code: "EF00000", type: "INFO", desc: "OK", fieldName: null },
      ],
      errors: [],
      entity: payload.entity || "ERA0000001",
      transactionId: "",
      autkn: "mock-auth-token-" + Date.now(),
    });
  } else if (payload.otpSourceFlag) {
    // OTP request step
    res.json({
      messages: [
        { code: "EF00000", type: "INFO", desc: "OTP sent", fieldName: null },
      ],
      errors: [],
      entity: payload.entity,
      transactionId: "mock-txn-" + Date.now(),
      autkn: "",
    });
  } else {
    // Password login
    res.json({
      messages: [
        { code: "EF00000", type: "INFO", desc: "OK", fieldName: null },
      ],
      errors: [],
      entity: payload.entity || "ERA0000001",
      transactionId: "",
      autkn: "mock-auth-token-" + Date.now(),
    });
  }
});

// Logout
app.post("/logout", (req: Request, res: Response) => {
  const payload = decodeEnvelope(req.body);
  logRequest("/logout", payload);
  res.status(200).send();
});

// Add Client
app.post(
  "/itrweb/auth/v0.1/client/addClient",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/client/addClient", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: "mock-client-txn-" + Date.now(),
      httpStatus: "SUBMITTED",
    });
  }
);

// Validate Client OTP
app.post(
  "/itrweb/auth/v0.1/client/validateClientOtp",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/client/validateClientOtp", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      httpStatus: "SUBMITTED",
    });
  }
);

// Register Client
app.post(
  "/itrweb/auth/v0.1/client/registerClient",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/client/registerClient", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      smsTransactionId: "mock-sms-txn-" + Date.now(),
      emailTransactionId: "mock-email-txn-" + Date.now(),
      httpStatus: "SUBMITTED",
    });
  }
);

// Validate Reg OTP
app.post(
  "/itrweb/auth/v0.1/client/validateRegOtp",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/client/validateRegOtp", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: "mock-reg-txn-" + Date.now(),
      httpStatus: "SUBMITTED",
    });
  }
);

// Request Prefill OTP
app.post(
  "/itrweb/auth/v0.1/prefill/requestOtp",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/prefill/requestOtp", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: "mock-prefill-txn-" + Date.now(),
      httpStatus: "SUBMITTED",
    });
  }
);

// Get Prefill
app.post(
  "/itrweb/auth/v0.1/prefill/getPrefill",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/prefill/getPrefill", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: payload.transactionId || "mock-txn",
      Prefill: Buffer.from(
        JSON.stringify({ samplePrefill: true, pan: payload.pan })
      ).toString("base64"),
    });
  }
);

// Validate ITR
app.post(
  "/itrweb/auth/v0.1/returns/validate",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/returns/validate", payload);
    res.json({
      serviceName: "EriValidateItr",
      pan: payload.pan,
      header: { formName: null },
      messages: [],
      errors: [],
      arnNumber: null,
      successFlag: true,
      transactionNo: "ITR" + Date.now(),
    });
  }
);

// Submit ITR
app.post(
  "/itrweb/auth/v0.1/returns/submit",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/returns/submit", payload);
    res.json({
      serviceName: "EriItrSubmit",
      arnNumber: "ARN" + Date.now(),
      successFlag: true,
      transactionNo: "ITR" + Date.now(),
      httpStatus: "ACCEPTED",
    });
  }
);

// Update Ver Mode
app.post(
  "/itrweb/auth/v0.1/everify/updateVerMode",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/everify/updateVerMode", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: "mock-ver-txn-" + Date.now(),
      httpStatus: "OK",
    });
  }
);

// Generate EVC
app.post(
  "/itrweb/auth/v0.1/everify/generateEvc",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/everify/generateEvc", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: "mock-evc-txn-" + Date.now(),
      httpStatus: "OK",
    });
  }
);

// Verify EVC
app.post(
  "/itrweb/auth/v0.1/everify/verifyEvc",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/everify/verifyEvc", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      transactionId: payload.transactionId || "mock-txn",
      httpStatus: "OK",
    });
  }
);

// Get Acknowledgement
app.post(
  "/itrweb/auth/v0.1/returns/getAcknowledgement",
  (req: Request, res: Response) => {
    const payload = decodeEnvelope(req.body);
    logRequest("/returns/getAcknowledgement", payload);
    res.json({
      messages: [],
      errors: [],
      successFlag: true,
      ack: Buffer.from("Mock PDF content for " + payload.arnNumber).toString(
        "base64"
      ),
    });
  }
);

const PORT = process.env.MOCK_PORT || 3001;
app.listen(PORT, () => {
  console.log(`Mock ERI server listening on http://localhost:${PORT}`);
});
