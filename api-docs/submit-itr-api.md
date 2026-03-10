---
title: Submit ITR API Flow
description: Complete API specification for Validate & Submit ITR (Integrated e-Filing & CPC 2.0)
---

# Application Programming Interface Specifications  
## Integrated e-filing and CPC 2.0 Project  

**API Name:** Submit API Flow  
**API Description:** API used to submit ITRs for current year  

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
3. Target Audience & Pre-requisites  
4. validateItr and submitItr API Details  
5. API Exception Details  

---

# 1. Overview

Submission phase includes **validate** and **submit** calls (verification handled separately). :contentReference[oaicite:1]{index=1}  

---

# 2. About API

**Requester:** Type-2 or Type-3 ERI  
**Provider:** ItrWeb  

These APIs validate and submit ITRs.

**Mode:** Real Time  

### Processing Details

ERI can submit ITR only for current assessment year (starting AY 2021-22). :contentReference[oaicite:2]{index=2}  

### Pre-Processing

Login session must exist.

### Service Name

`ItrService`

### API URLs

```
/itrweb/auth/v0.1/returns/submit
/itrweb/auth/v0.1/returns/validate
```

---

# 3. Target Audience & Pre-requisites

Target: ERIs integrating with IEC 2.0 platform  

Pre-requisites:

- ERI registered  
- Valid credentials  

---

# 4. validateItr and submitItr API Details

Two endpoints with identical request/response:

1. **validateItr** → validates only  
2. **submitItr** → validates + submits  

---

## 4.1 Usage Scenario

Flow:

1. Taxpayer fills ITR in ERI app  
2. ERI sends validate/submit request  
3. System returns validation/success response  

---

## 4.2 Request Process

1. Capture ITR details  
2. Call validateItr / submitItr  
3. System validates + responds  

---

## 4.3 Protocol

- REST over HTTPS  
- JSON request  
- Content-Type: application/json  

---

## 4.4 Request Parameters

### 4.4.1 Header

| Header | Value |
|---|---|
| Content-type | application/json |
| clientId | Provided during registration |
| clientSecret | Provided during registration |
| authToken | From login |
| accessMode | API |

---

### 4.4.2 Request Body

| Field | Description |
|---|---|
| data | Base64 JSON |
| sign | DSC signature |
| eriUserId | ERI user ID |

Signature rules:

- Must be DSC signed  
- X.509 certificate required  
- Public key shared with ITD  

---

### 4.4.3 data Fields

| Parameter | Description |
|---|---|
| serviceName | EriValidateItr / EriItrSubmit |
| pan | PAN |
| header | Header JSON |
| formData | Form JSON |

---

## Header JSON Fields

| Parameter | Description |
|---|---|
| formName | ITR-1 to ITR-7 |
| formCode | 1-7 |
| mimeType | json |
| entityNum | PAN |
| entityType | P |
| ay | YYYY |
| createdBy | ERI user / PAN |
| filingTypeCd | O/R |
| filingMode | OF |
| incomeTaxSecCd | 11/17/12 |
| submittedBy | SLF/ERI |

---

## 4.5 Response Parameters

| Parameter | Description |
|---|---|
| header | Contains formName |
| messages | Errors/messages |
| errors | Error list |
| arnNumber | Null for validate |
| successFlag | true/false |
| transactionNo | Unique ID |
| httpStatus | Response code |

---

## 4.6 validateItr Sample Request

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
  "serviceName": "EriValidateItr",
  "header": {},
  "formData": {}
}
```

---

## validateItr Sample Response

### Success

```json
{
  "serviceName": "EriValidateItr",
  "pan": "",
  "header": { "formName": null },
  "messages": [],
  "errors": [],
  "arnNumber": null,
  "successFlag": true,
  "transactionNo": "ITR000000004862"
}
```

### Validation Error

```json
{
  "serviceName": "EriValidateItr",
  "errors": [
    {
      "errCd": "",
      "errFld": "",
      "errCtg": ""
    }
  ],
  "successFlag": false
}
```

---

## 4.7 submitItr Sample Request

```json
{
  "serviceName": "EriItrSubmit",
  "header": {},
  "formData": {}
}
```

---

## submitItr Sample Response

### Success

```json
{
  "serviceName": "EriItrSubmit",
  "arnNumber": "100156160290920",
  "successFlag": true,
  "transactionNo": "ITR000000004591",
  "httpStatus": "ACCEPTED"
}
```

### Error

```json
{
  "serviceName": "EriItrSubmit",
  "errors": [],
  "successFlag": false
}
```

---

# 5. API Exception Details

| Code | Message |
|---|---|
| EF20001 | DOB mismatch |
| EF20002 | No record found |
| EF20003 | PAN mismatch |
| EF20004 | Invalid PAN |
| EF20005 | Name mismatch |
| EF20008 | PAN null |
| EF20009 | FormName null |
| EF20010 | Incorrect formName |
| EF20011 | AY null |
| EF20027 | Filing section mismatch |
| EF20029 | Revised return not allowed |
| EF20030 | PAN mismatch principal contact |
| EF20033 | Ack required |
| EF20034 | Aadhaar invalid |
| EF20036 | Minor cannot file |
| EF20037 | Receipt required |
| EF20038 | Invalid receipt |
| EF20041/42 | PAN mismatch authorized |
| EF20044 | Contact missing |
| EF20048 | Not eligible revised |
| EF20049 | Name mismatch PAN |
| EF20050 | Name mismatch DB |
| EF20052 | IFSC mismatch |
| EF20080 | MimeType null |
| EF20081 | MimeType invalid |
| EF20082 | EntityType invalid |
| EF20083 | CreatedBy null |
| EF20088 | FilingType null |
| EF20089 | FilingType invalid |
| EF20090 | FilingMode null |
| EF20091 | FilingMode invalid |
| EF20092 | incomeTaxSecCd null |
| EF20093 | incomeTaxSecCd invalid |
| EF20094 | submittedBy null |
| EF20095 | submittedBy invalid |
| EF20135 | Not eligible ITR7 |
| EF20136 | Section expired |
| EF500059 | Software not linked |
| EF500058 | PAN not valid ERI client |
| EF20123 | Invalid request |
| EF500091 | PAN mismatch login |
| EF500052 | AY must be ≥2021-22 |
