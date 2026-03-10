---
title: Prefill API Flow
description: Complete API specification for fetching taxpayer prefill data (Integrated e-Filing & CPC 2.0)
---

# Application Programming Interface Specifications  
## Integrated e-filing and CPC 2.0 Project

**API Name:** getPrefill  
**API Description:** API used to get Prefill data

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
4. requestPrefillOTP API Details  
5. getPrefill API Details  
6. API Exception Details  

---

# 1. Overview

During the initiation phase, ERIs fetch taxpayer prefill information.  
Requests are tracked and misuse may lead to blocking/legal action.

---

# 2. About API

**Requester:** Type-2 or Type-3 ERI  
**Provider:** ItrWeb  

These APIs fetch taxpayer prefill data.

Flow involves **two calls**:

1. Request OTP for consent  
2. Submit OTP to fetch prefill  

**Mode:** Real Time  

### Processing Details

Prefill data fetched as per schema published on income tax portal.  
Prefill available only for current AY (starting AY 2021-22).

### Pre-Processing

Login session must already exist.

### Service Names

```
requestPrefillOTP
getPrefill
```

---

# 3. Target Audience & Pre-requisites

Target: ERIs integrating with IEC 2.0 platform.

Pre-requisites:

- ERI must be registered  
- Valid credentials required  

---

# 4. requestPrefillOTP API Details

Requests OTP to obtain taxpayer consent.

---

## 4.1 Usage Scenario

Conditions:

- Taxpayer already registered  
- Taxpayer already added as ERI client  

Flow:

1. OTP sent to mobile/email or Aadhaar  
2. Taxpayer shares OTP  
3. OTP used in getPrefill call

---

## 4.2 Request Process

1. Capture taxpayer details  
2. Call requestPrefillOTP API  

---

## 4.3 Protocol

- REST over HTTPS  
- JSON request  
- Content-Type: application/json  

---

## 4.3.1 Request Header

| Header | Value |
|---|---|
| Content-type | application/json |
| clientId | Provided during registration |
| clientSecret | Provided during registration |
| authToken | From login |
| accessMode | API |

---

## 4.3.2 Request Body

| Field | Description |
|---|---|
| data | Base64 JSON |
| sign | DSC signature |
| eriUserId | ERI user ID |

Signature rules:

- Must be signed via DSC  
- X.509 certificate required  
- ITD validates via public key  

---

## 4.3.3 data Fields

| Parameter | Type | Mandatory | Description |
|---|---|---|---|
| serviceName | String | Yes | EriGetPrefill |
| pan | String | Yes | PAN |
| assessmentYear | String | Yes | AY |
| otpSourceFlag | String | Yes | E=eFiling, A=Aadhaar |

---

## 4.4 Response Parameters

| Parameter | Description |
|---|---|
| messages | Info messages |
| errors | Errors |
| successFlag | true/false |
| transactionId | Unique ID |
| httpStatus | SUBMITTED/REJECTED |

Messages fields:

| Field | Description |
|---|---|
| code | Message code |
| type | Message type |
| desc | Message description |
| fieldName | Field reference |

---

## 4.5 Sample Request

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
  "assessmentYear": "",
  "otpSourceFlag": ""
}
```

---

## 4.6 Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "transactionId": "1324t56",
  "httpStatus": "SUBMITTED"
}
```

---

# 5. getPrefill API Details

Provides prefill data after OTP consent.

---

## 5.1 Usage Scenario

Flow:

1. OTP generated via requestPrefillOTP  
2. Taxpayer provides OTP  
3. API returns encrypted prefill data  

---

## 5.2 Request Process

1. Capture OTP values  
2. Call getPrefill API  

---

## 5.3 Protocol

- REST over HTTPS  
- JSON request  
- Content-Type: application/json  

---

## 5.3.1 Request Header

(same as requestPrefillOTP)

---

## 5.3.2 Request Body

| Field | Description |
|---|---|
| data | Base64 JSON |
| sign | DSC signature |
| eriUserId | ERI user ID |

---

## 5.3.3 data Fields

| Parameter | Description |
|---|---|
| serviceName | EriGetPrefill |
| pan | PAN |
| assessmentYear | AY |
| otpSourceFlag | E/A |
| mobileOtp | OTP |
| emailOtp | Required if E |
| transactionId | From previous call |

---

## 5.4 Response Parameters

| Parameter | Description |
|---|---|
| messages | Info messages |
| errors | Errors |
| successFlag | true/false |
| transactionId | Unique ID |
| prefillJson | Encrypted JSON |

Prefill JSON must be decrypted using ERI key.

---

## 5.5 Sample Request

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
  "assessmentYear": "",
  "otpSourceFlag": "",
  "mobileOtp": "",
  "emailOtp": "",
  "transactionId": ""
}
```

---

## 5.6 Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "transactionId": "1324t56",
  "Prefill": "<encrypted_prefill_json>"
}
```

---

# 6. API Exception Details

| Scenario | Code | Message |
|---|---|---|
| Invalid PAN format | EF00011 | Please enter valid PAN |
| PAN not exist | EF00047 | PAN does not exist |
| OTP sent successfully | EF40010 | OTP sent |
| OTP generation failed | EF40014 | OTP generation failed |
| JSON missing fields | EF40000 | JSON invalid |
| OTP missing | EF00014 | Enter OTP |
| OTP expired | EF00016 | OTP expired |
| Email OTP incorrect | EF00072 | Email OTP incorrect |
| Mobile OTP incorrect | EF00073 | Mobile OTP incorrect |
| OTP incorrect | EF00096 | OTP incorrect |
| Email OTP missing | EF500033 | Enter email OTP |
| Mobile OTP missing | EF500032 | Enter mobile OTP |
| Aadhaar OTP missing | EF500034 | Enter Aadhaar OTP |
| OTP source missing | EF500031 | Enter OTP source |
| AY invalid (past) | EF500052 | Prefill from AY 2021-22 |
| AY invalid (future) | EF500035 | Cannot fetch future AY |
| PAN-Aadhaar not linked | EF00099 | PAN Aadhaar not linked |
| transactionId missing | EF500036 | TransactionId null |
| ERI linkage fail | EF500058 | Not valid ERI client |
| Invalid request data | EF20123 | Invalid request |
| OTP limit exceeded | EF00152 | Retry after 8 hours |
| OTP attempts exceeded | EF00153 | Too many attempts |
