---
title: Add Client API Flow
description: Complete API specification for adding client by ERI (Integrated e-Filing & CPC 2.0)
---

# Application Programming Interface Specifications  
## Integrated e-Filing and CPC 2.0 Project

**API Name:** Add Client API Flow  
**API Description:** API is used to add client by ERI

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
4. addClient API Details  
5. validateClientOtp API Details  
6. RegisterClient API Details  
7. ValidateRegOtp API Details  
8. API Error Details  

---

# 1. Overview

This document defines the specification for adding client.  
There are two API calls:

1. Provide client (taxpayer) details  
2. Provide verification details (OTP)

---

# 2. About API

**Requester:** Type-2 ERI  
**Provider:** ITD  
**Mode:** Real-time  

### Pre-processing Requirements

- Login session must be established  
- Valid auth token required  

### Service Name  
`EriAddClientService`

### API URLs

```
http<hostname>/itrweb/auth/v0.1/client/addClient
http://<hostname>/itrweb/auth/v0.1/client/validateClientOtp
http<hostname>/itrweb/auth/v0.1/client/registerClient
http://<hostname>/itrweb/auth/v0.1/client/validateRegOtp
```

---

# 3. Target Audience & Pre-requisites

This is a technical document targeted at ERIs integrating with IEC 2.0 platform.

Pre-requisites:

- ERI must be registered  
- Valid credentials required  

---

# 4. addClient API Details

Used when taxpayer is already registered.

---

## 4.1 Usage Scenario

Flow:

1. OTP sent to taxpayer mobile/email (eFiling) OR Aadhaar mobile  
2. ERI captures OTP  
3. ERI submits via validateClientOtp  

---

## 4.2 Request Process

1. Capture taxpayer details  
2. Capture OTP source  
3. Call addClient  
4. OTP delivered accordingly  

---

## 4.3 Protocol

- REST over HTTPS  
- JSON input  
- `Content-Type: application/json`

---

## 4.4 Request Parameters

### Header

| Header | Value |
|---|---|
| Content-type | application/json |
| clientId | Provided during registration |
| clientSecret | Provided during registration |
| authToken | From login |
| accessMode | API |

---

### Body

| Field | Description |
|---|---|
| data | Base64 encoded request JSON |
| sign | DSC signed value |
| eriUserId | ERI user ID |

---

### data Fields

| Parameter | Type | Mandatory | Description |
|---|---|---|---|
| serviceName | String | Yes | EriAddClientService |
| pan | String | Yes | PAN |
| dateOfBirth | String | Yes | YYYY-MM-DD |
| otpSourceFlag | String | Yes | E=eFiling, A=Aadhaar |

---

## 4.5 Response Parameters

| Parameter | Description |
|---|---|
| messages | Info messages |
| errors | Errors |
| successFlag | Boolean |
| transactionId | Unique ID |
| httpStatus | SUBMITTED / REJECTED |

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
  "serviceName": "",
  "pan": "",
  "dateOfBirth": "",
  "otpSourceFlag": ""
}
```

---

## 4.7 Sample Response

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

# 5. validateClientOtp API Details

## Request Fields

| Parameter | Description |
|---|---|
| serviceName | EriValidateClientService |
| pan | PAN |
| transactionId | From addClient |
| otpSourceFlag | Same value |
| otp | OTP |
| validUpto | YYYY-MM-DD |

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
  "serviceName": "EriValidateClientService",
  "pan": "",
  "transactionId": "",
  "otpSourceFlag": "A",
  "Otp": "",
  "validUpto": ""
}
```

---

## Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "httpStatus": "SUBMITTED"
}
```

---

# 6. RegisterClient API Details

## data Fields

| Parameter | Description |
|---|---|
| serviceName | EriRegisterClient |
| pan | PAN |
| residentialStatusCd | RES/NRI |
| firstName | First |
| lastName | Last |
| midName | Middle |
| dateOfBirth | YYYY-DD-MM |
| userGender | M/F/T |
| priMobileNum | Mobile |
| isdCd | ISD |
| priMobBelongsTo | Relationship |
| priEmailRelationId | Relationship |
| priEmailId | Email |
| addrLine1Txt | Address |
| addrLine2Txt | Address |
| addrLine3Txt | Address |
| addrLine4Txt | Address |
| addrLine5Txt | Address |
| pinCd | India only |
| zipCd | Foreign |
| stdCd | STD |
| landlineNo | Landline |
| countryCd | Country |
| stateCd | State |
| foreignStateDesc | Foreign state |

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
  "serviceName": "EriRegisterClient",
  "pan": "",
  "residentialStatusCd": "",
  "firstName": "",
  "lastName": "",
  "midName": "",
  "dateOfBirth": "",
  "userGender": "",
  "priMobileNum": "",
  "isdCd": "",
  "priMobBelongsTo": "",
  "priEmailRelationId": "",
  "priEmailId": "",
  "addrLine1Txt": "",
  "addrLine2Txt": "",
  "addrLine3Txt": "",
  "addrLine4Txt": "",
  "addrLine5Txt": "",
  "pinCd": "",
  "zipCd": "",
  "stdCd": "",
  "countryCd": "",
  "landlineNo": "",
  "stateCd": "",
  "foreignStateDesc": ""
}
```

---

## Sample Response

```json
{
  "messages": [],
  "errors": [],
  "successFlag": true,
  "smsTransactionId": "1324t56",
  "emailTransactionId": "1324t56",
  "httpStatus": "SUBMITTED"
}
```

---

# 7. ValidateRegOtp API Details

## data Fields

| Parameter | Description |
|---|---|
| serviceName | EriValidateRegOtp |
| pan | PAN |
| smsTransactionId | SMS ID |
| emailTransactionId | Email ID |
| mobileOtp | Mobile OTP |
| emailOtp | Email OTP |
| validUpto | YYYY-MM-DD |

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
  "serviceName": "EriValidateRegOtp",
  "pan": "",
  "smsTransactionId": "",
  "emailTransactionId": "",
  "mobileOtp": "",
  "emailOtp": "",
  "validUpto": ""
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
  "httpStatus": "SUBMITTED"
}
```

---

# 8. API Error Details

## Common Errors

| Code | Message |
|---|---|
| EF00011 | Invalid PAN |
| EF00014 | OTP missing |
| EF00128 | OTP expired |
| EF00047 | PAN not exist |
| EF00048 | Already registered |
| EF00072 | Mobile OTP incorrect |
| EF00073 | Email OTP incorrect |
| EF00152 | OTP limit exceeded |
| EF500023 | Session not authenticated |