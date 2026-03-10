# Agent Setups

These setups split the ERI API surface area into independent agent scopes. Each agent owns one OpenAPI spec and can run tools against only its assigned endpoints.

## Setup A: Authentication Agent
- Spec: openapi/auth.yaml
- Scope: Login and Logout session management.
- Notes: Login/Logout paths are placeholders pending exact gateway URLs.

## Setup B: Client Onboarding Agent
- Spec: openapi/add-client.yaml
- Scope: addClient, validateClientOtp, registerClient, validateRegOtp.

## Setup C: Prefill Agent
- Spec: openapi/prefill.yaml
- Scope: requestPrefillOTP and getPrefill.
- Notes: Prefill paths are placeholders pending exact gateway URLs.

## Setup D: Returns Agent
- Spec: openapi/returns.yaml
- Scope: validateItr and submitItr.

## Setup E: Verification Agent
- Spec: openapi/verification.yaml
- Scope: updateVerMode, generateEVC, verifyEVC.
- Notes: Verification paths are placeholders pending exact gateway URLs.

## Setup F: Acknowledgement Agent
- Spec: openapi/acknowledgement.yaml
- Scope: getAcknowledgement.
