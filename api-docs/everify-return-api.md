---
title: e-Verify Return API Flow
description: Complete API specification for e-Verify filed returns using EVC or Aadhaar OTP (Integrated e-Filing & CPC 2.0)
---

# Application Programming Interface Specifications  
## Integrated e-Filing and CPC 2.0 Project

**API Name:** e-Verify Return  
**API Description:** API used to e-Verify filed returns using Electronic Verification Code (EVC) or Aadhaar OTP.

---

## Version History

| Version | Date | Description |
|---|---|---|
| 1.0 | 29-10-2021 | Initial Draft |
| 1.1 | 17-11-2021 | Exception scenarios added |

---

## 1. Overview

This document describes APIs available to e-verify filed returns using Electronic Verification Code (EVC) or Aadhaar OTP.

- EVC can be generated using Aadhaar OTP, Bank Account, or Demat account.  
- If taxpayer selects verify later, they can e-verify electronically or send ITR-V by post.  
- ERI-filed returns can also be verified via portal or post.

---

## 2. About API

**Requester:** ERI Type-2 or Type-3  
**Provider:** eVerifyApi  
**Mode:** Real Time  

### Processing Details

Platform enables electronic verification via OTP/EVC or ITR-V post.

### Pre-processing

- Caller must have validated return with ARN  
- Taxpayer must have submitted ITR via ERI  

### Service Names

```
updateVerMode
generateEVC
verifyEVC
```

---

## 3. Target Audience & Pre-requisites

Target audience: ERIs integrating with IEC 2.0 platform.

Pre-requisites:

- ERI must be registered  
- Valid credentials required  

---

# 4. EriUpdateVerMode API

Used to update verification mode after ITR submission.

---

## Usage Scenario

Taxpayer chooses:

- **LATER** → verify later electronically  
- **ITRV** → send ITR-V offline

---

## Protocol

- REST over HTTPS  
- JSON request  
- Content-Type: application/json  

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
| eriUserId | ERI user ID |
| sign | DSC signed value |

---

## data Fields

| Parameter | Description |
|---|---|
| serviceName | EriUpdateVerMode |
| pan | PAN |
| verMode | LATER / ITRV |
| ackNum | Acknowledgement number |
| ay | YYYY |
| formCode | 1-7 (ITR1–ITR7) |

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
  "serviceName": "",
  "pan": "",
  "verMode": "",
  "ackNum": "",
  "ay": "",
  "formCode": ""
}
```

---

## Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "transactionId": "1324t56",
  "httpStatus": "OK"
}
```

---

# 5. GenerateEvc API

Generates EVC/OTP.

---

## Usage Scenario

Verification modes:

- **AADHAAR** → Aadhaar OTP  
- **BANKEVC** → Bank EVC  
- **DEMATEVC** → Demat EVC  

---

## Request Header

(same as above)

---

## data Fields

| Parameter | Description |
|---|---|
| serviceName | EriGenerateEvcService |
| pan | PAN |
| verMode | AADHAAR / BANKEVC / DEMATEVC |
| ackNum | Ack number |
| ay | YYYY |
| formCode | 1-7 |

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
  "serviceName": "",
  "pan": "",
  "verMode": "",
  "ackNum": "",
  "ay": "",
  "formCode": ""
}
```

---

## Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "transactionId": "1324t56",
  "httpStatus": "OK"
}
```

---

# 6. VerifyEvc API

Used to verify ITR using OTP/EVC.

---

## data Fields

| Parameter | Description |
|---|---|
| serviceName | EriVerifyEvcService |
| pan | PAN |
| ay | YYYY |
| formCode | 1-7 |
| ackNum | Ack number |
| transactionId | From generateEVC |
| verMode | AADHAAR / BANKEVC / DEMATEVC |
| otpValue | Required if AADHAAR |
| evcValue | Required if BANK/DEMAT |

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
  "serviceName": "",
  "pan": "",
  "verMode": "",
  "ay": "",
  "formCode": "",
  "ackNum": "",
  "transactionId": "",
  "otpValue": "",
  "evcValue": ""
}
```

---

## Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "transactionId": "132456",
  "httpStatus": "OK"
}
```

---

# 7. API Exception Details

## Common Errors

| Code | Message |
|---|---|
| EF40000 | JSON invalid |
| EF00009 | PAN not found |
| EF00224 | Transaction mismatch |
| EF40012 | OTP validation failed |
| EF40014 | OTP generation failed |
| EF00156 | Ack not found |
| EF00001 | Missing values |

## Additional Errors

| Code | Message |
|---|---|
| EF00101 | Bank EVC not enabled |
| EF00104 | Demat EVC not enabled |
| EF00128 | OTP expired |
| EF00028 | Invalid OTP |
| EF00108 | Invalid EVC |
| EF00099 | PAN-Aadhaar not linked |
| EF00226 | Aadhaar OTP already generated |
| EF500055 | Incorrect verification mode |
| EF00107 | EVC expired |
| EF500051 | ITR not submitted via this ERI |
| EF40055 | Already verified |
| EF500058 | PAN not valid ERI client |
| EF20123 | Invalid request data |
| EF500093 | EVC limit exceeded |
| EF500094 | Too many wrong attempts |

---