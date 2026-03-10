---
title: Login API Flow
description: Complete API specification for ERI Login & Logout (Integrated e-Filing & CPC 2.0)
---

# ERI API Specifications  
## Integrated e-filing and CPC 2.0 Project

**API Name:** Login  
**API Description:** APIs for performing User Authentication

---

## Version History

| Version | Date | Description |
|---|---|---|
| 1.0 | 29-10-2021 | Initial Draft |
| 1.1 | 17-11-2021 | Exception scenarios added |

---

## Table of Contents

1. Overview  
2. About API  
3. Target Audience and Pre-requisites  
4. Login API Details  
5. Logout API Details  
6. API Exception Details  

---

# 1. Overview

Electronic Return Intermediaries shall begin interaction with the eFiling system by establishing a session via Login APIs.

- Type-2 ERIs create session using their credentials.  
- Type-3 ERIs use taxpayer or ERI-Type1 credentials. :contentReference[oaicite:1]{index=1}  

---

# 2. About API

**Requester:** Type-2 or Type-3 ERI  
**Provider:** LoginApi  

Login supports multiple authentication modes:

### Authentication Categories

1. **Single Call (Password Based)**  
   Used by ERI Type-2  

2. **Multiple Calls (OTP Based)**  
   Used for individual taxpayers (ERI Type-3)

OTP flow behavior:

- If password supplied → password login  
- If password + otpSourceFlag supplied → validate password then send OTP  
- If OTP supplied → validate OTP  

**Mode:** Real Time  

### Processing Details

All validations (UserId, Password, OTP) must pass for successful authentication.

### Pre-processing

User must:

- Be registered on e-filing portal  
- Have active profile  

### Service Name  
`EriLoginService`

### API URL  
TBD

---

# 3. Target Audience & Pre-requisites

Target audience: ERIs integrating with IEC 2.0 platform.

Pre-requisites:

- ERI must be registered  
- Valid credentials required  

---

# 4. Login API Details

This service establishes a session with the eFiling system.

---

## 4.1 Usage Scenario

ERI application passes credentials to login API to establish session.  
Auth token returned must be used for all subsequent APIs.

---

## 4.2 Request Process

1. ERI app sends userId + password  
2. Login validates credentials  
3. Returns authToken  
4. Token used for post-login APIs  

---

## 4.3 Protocol

- REST over HTTPS  
- JSON request  
- `Content-Type: application/json`

---

## 4.4 Request Parameters

### Header

| Header | Value |
|---|---|
| Content-type | application/json |
| clientId | Provided during registration |
| clientSecret | Provided during registration |
| accessMode | API |

---

### Request Body

| Field | Description |
|---|---|
| data | Base64 encoded JSON |
| signature | DSC signed value |
| eriUserId | ERI user ID |

Signature Rules:

- Must be digitally signed (X.509)  
- Generated using ERI DSC private key  
- Public key shared with ITD  

---

### data Fields

| Parameter | Type | Mandatory | Description |
|---|---|---|---|
| serviceName | String | Yes | EriLoginService |
| entity | String | Yes | ERI userId (ERI2) / PAN (ERI3) |
| pass | String | Yes | Encrypted password |

Optional (ERI-3 only):

| Parameter | Type | Mandatory | Description |
|---|---|---|---|
| otpSourceFlag | String | No | E=eFiling OTP, A=Aadhaar OTP |
| otp | String | No | OTP value |
| transactionId | String | No | Required when OTP provided |

---

## Login Logic Flows

### Option 1: Password Login  
If password provided → validate password

### Option 2: Password + OTP Request  
If password + otpSourceFlag provided → send OTP

### Option 3: OTP Validation  
If OTP provided → validate OTP  
(password must not be sent)

---

## 4.5 Response Parameters

| Parameter | Type | Description |
|---|---|---|
| entity | String | User ID used |
| messages | Array | Contains code, type, desc, fieldName |
| transactionId | String | Generated post login |
| autkn | String | Authorization token |

Messages Object:

| Field | Description |
|---|---|
| code | Message code |
| type | Message type |
| desc | Message description |
| fieldName | Field reference |

---

## 4.6 Sample Request

```json
{
  "data": "",
  "sign": "",
  "eriUserId": ""
}
```

Base64 JSON:

```json
{
  "serviceName": "EriLoginService",
  "entity": "ERA2343353",
  "pass": "TXlwYXNzd29yZEAxMjM="
}
```

---

## Sample Response

```json
{
  "messages": [
    {
      "code": "EF00000",
      "type": "INFO",
      "desc": "OK",
      "fieldName": null
    }
  ],
  "errors": [],
  "entity": "ERA2343353",
  "transactionId": "",
  "autkn": "randomAuthToken"
}
```

---

# 5. Logout API Details

Used to logout session.

---

## Usage Scenario

ERI already logged in and wants to terminate session.

---

## Request Process

1. ERI sends authToken  
2. System invalidates token  
3. Session terminated  

---

## Protocol

- REST over HTTPS  
- JSON request  
- `Content-Type: application/json`

---

## Request Header

| Header | Value |
|---|---|
| Content-type | application/json |
| clientId | Provided during registration |
| clientSecret | Provided during registration |
| authToken | From login |
| accessMode | API |

---

## Request Body

| Field | Description |
|---|---|
| data | Base64 JSON |
| sign | DSC signature |
| eriUserId | ERI user ID |

---

## data Fields

| Parameter | Description |
|---|---|
| serviceName | EriLogoutService |
| entity | ERI userId (ERI2) / PAN (ERI3) |
| pan | PAN |

---

## Sample Request

```json
{
  "data": "",
  "sign": "",
  "eriUserId": ""
}
```

Base64 JSON:

```json
{
  "serviceName": "EriLogoutService",
  "entity": "ERIP124345",
  "pan": ""
}
```

---

## Logout Response

No response body returned.  
Caller must verify HTTP status = **200**.

---

# 6. API Exception Details

| Scenario | Code | Message | Type |
|---|---|---|---|
| Successful login | EF00000 | OK | INFO |
| PAN entered in userId not exist | EF00036 | PAN does not exist | REMARK |
| Aadhaar not linked to PAN | EF00026 | Aadhaar not linked | ERROR |
| OTP expired | EF00016 | OTP expired | REMARK |
| Invalid OTP | EF00028 | Invalid OTP | ERROR |
| UserId deactivated | EF00032 | Account deactivated | REMARK |
| Incorrect password attempts | EF00042 | Account locked | REMARK |
| Too many attempts | EF00079 | Account locked | ERROR |
| PAN inactive | EF00098 | PAN inactive | ERROR |
| Invalid credentials | EF500060 | Invalid UserId/Password | ERROR |
| Invalid request data | EF20123 | Invalid Request Data | ERROR |
| Missing JSON fields | EF40000 | JSON data invalid | ERROR |
