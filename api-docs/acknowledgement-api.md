---
title: Acknowledgement API Flow
description: API specification to get acknowledgement for submitted ITRs (Integrated e-Filing & CPC 2.0)
---

# Application Programming Interface Specifications  
## Integrated e-Filing and CPC 2.0 Project

**API Name:** Acknowledgement API Flow  
**API Description:** API used to get acknowledgement for submitted ITRs

---

## Table of Contents

1. Overview  
2. About API  
3. Target Audience and Pre-requisites  
4. getAcknowledgement API Details  
5. API Exception Details  

---

## 1. Overview

As noted in the ERI Specification Overview document, the interaction during the submission phase includes 3 key steps in addition to Login and Logout.

This document defines the specification to get the acknowledgement for submitted ITR.

**Post Submission Flow**

---

## 2. About API

### Requester  
Type-2 ERI

### Provider  
ItrWeb

### Description  
These APIs shall be used to get acknowledgment after submission of the ITRs.

### Mode of Integration  
**Real Time**

### Processing Details / Pre-Processing Details

- User should have established a session using the Login API specifications.  
- Taxpayers should have submitted the ITR through this ERI.  
- Taxpayers get acknowledgement when ITR verification is completed.

### Service Name  
`ItrService`

### API URL
`http://<hostname>/itrweb/auth/v0.1/returns/getAcknowledgement`


---

## 3. Target Audience and Pre-requisites

This is a technical document targeted at ERIs integrating their application with the IEC 2.0 platform.

### Pre-requisites

- ERI must already be registered with the IEC 2.0 platform.  
- Valid credentials are required to call the API.

---

## 4. getAcknowledgement API Details

This service is used to get acknowledgement of the ITR after the taxpayer has submitted the ITR.

---

### 4.1 API Usage Scenario

ERI can get acknowledgement for their client (taxpayer) in the eFiling system using this API.

**Flow:**

1. ERI application gets acknowledgement number from taxpayer.  
2. ERI application calls `getAcknowledgement` API to retrieve the acknowledgement.

---

### 4.2 API Request Process

ERI application must have already established a login session and auth token.

**Steps:**

1. Capture taxpayer details as per request attribute details.  
2. Call API with captured values.  
3. API returns PDF in Base64 format.  
4. ERI application displays PDF to taxpayer.

---

### 4.3 API Protocol

- REST API over HTTPS  
- Input format: JSON  
- Header: 
    Content-Type: application/json


---

### 4.4 Request Parameters

Request consists of:

- Request Header  
- Request Body  

---

#### 4.4.1 Request Header (Mandatory)

| Header Name   | Value |
|--------------|-------|
| Content-type | application/json |
| clientId | Provided during ERI registration |
| clientSecret | Provided during ERI registration |
| authToken | From Login Flow |
| accessMode | API |

---

#### 4.4.2 Request Body

Request body attributes:

- `data`  
  - Base64 encoded string of API request JSON  
- `eriUserId`  
  - Mandatory  
  - ERI user ID  
- `sign`  
  - Digital signature for integrity & non-repudiation  
  - Generated using ERI DSC private key  
  - Uses X.509 certificate  
  - ITD validates using ERI public key  

---

#### 4.4.3 Details of `data` Attribute

Request JSON used to create Base64 encoded `data`.

| Parameter | Type | Max Length | Mandatory | Description |
|----------|------|-----------|-----------|-------------|
| serviceName | String | 60 | Yes | Value: `EriGetAckowledgement` |
| pan | String | 10 | Yes | PAN of taxpayer |
| arnNumber | String | 15 | Yes | Unique acknowledgement receipt number |

---

### 4.5 Response Parameters

| Parameter | Type | Mandatory | Description |
|-----------|------|-----------|-------------|
| messages | List\<String> | On Error | Informational messages |
| errors | List\<Error> | On Error | Error list |
| successFlag | Boolean | On Error | Value: false |
| ack | Byte Array | On Success | Binary PDF |

---

### 4.6 Sample Request Format

```json
{
  "data": "",
  "sign": "",
  "eriUserId": ""
}
```
