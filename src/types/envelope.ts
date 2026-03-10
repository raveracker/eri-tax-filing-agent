export interface Envelope {
  data: string; // Base64-encoded JSON payload
  sign: string; // DSC PKCS#7 signature
  eriUserId: string;
}

export interface EriMessage {
  code: string;
  type: string;
  desc: string;
  fieldName: string | null;
}

export interface EriError {
  errCd: string;
  errFld: string;
  errCtg: string;
}

export interface EriResponse {
  messages?: EriMessage[];
  errors?: EriError[];
  successFlag?: boolean;
  transactionId?: string;
  httpStatus?: string;
}

export interface LoginResponse extends EriResponse {
  entity: string;
  autkn: string;
}

export interface RegisterClientResponse extends EriResponse {
  smsTransactionId: string;
  emailTransactionId: string;
}

export interface PrefillResponse extends EriResponse {
  prefillJson?: string;
  Prefill?: string; // API uses capital P
}

export interface ValidateItrResponse extends EriResponse {
  serviceName: string;
  pan: string;
  header?: { formName: string | null };
  arnNumber: string | null;
  transactionNo: string;
}

export interface SubmitItrResponse extends EriResponse {
  serviceName: string;
  arnNumber: string;
  transactionNo: string;
}

export interface AcknowledgementResponse extends EriResponse {
  ack?: string; // Base64 PDF bytes
}
