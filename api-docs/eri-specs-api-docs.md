---
title: ERI API Specification Overview
description: High-level overview of ERI APIs for Integrated e-Filing & CPC 2.0
---

# ERI API Specifications  
## Integrated e-filing and CPC 2.0 Project  

---

## Version History

| Version | Date | Description |
|---|---|---|
| 1.0 | 29-10-2021 | Initial Draft |
| 1.1 | 17-11-2021 | Session details updated for Type-2 ERI |

---

## Table of Contents

1. Introduction  
2. Overview of APIs  
3. API Specification  
4. Signing API Request  

---

# 1. Introduction

Integrated e-Filing CPC aims to enable third-party software providers to deliver complete tax solutions.  
These intermediaries are called **Electronic Return Intermediaries (ERIs)**. :contentReference[oaicite:1]{index=1}  

ERI software interacts with eFiling for:

- Authentication  
- Prefill fetching  
- Validation  
- Submission of ITRs :contentReference[oaicite:2]{index=2}  

---

## 1.1 Types of Intermediaries

| Type | Description |
|---|---|
| ERI-Type 1 | Qualified tax professionals; use departmental or Type-3 tools |
| ERI-Type 2 | Software providers acting on behalf of taxpayers |
| ERI-Type 3 | Pure software providers for taxpayers or Type-1 |

---

## 1.2 Objective

Define API specifications for intermediaries to interact with the eFiling system.

---

## 1.3 Scope

Includes APIs for tax return preparation & submission.

Notes:

- Prefill schema provided separately  
- ITR payload schema provided separately  
- Software must implement validations locally using published rules :contentReference[oaicite:3]{index=3}  

---

# 2. Overview of APIs

## 2.1 API Catalog in Context

Return preparation includes three phases:

### 1. Initiation Phase  
Fetch prefill data for taxpayer.

### 2. Return Preparation Phase  
All interactions occur within intermediary software (no eFiling calls).

### 3. Submission Phase  

Steps:

a. Validate return  
b. Save validated return  
c. Select verification mode & verify  
d. Submit verified return :contentReference[oaicite:4]{index=4}  

---

## Phase-wise API Flow

### Pre-Initiation Phase

```
Login → AddClient → ValidateOTP → Logout
```

### Initiation Phase

```
Login → GetPrefillData → Logout
```

### Submission Phase

```
Login → Validate → Verification APIs → Submit → Logout
```

### Post-Submission Phase

```
Login → GetAcknowledgement → Logout
```

Each interaction starts with login and ends with logout session calls. :contentReference[oaicite:5]{index=5}  

Prefill may change over time; refresh options recommended.

---

## 2.2 Authentication APIs & Session

| Aspect | ERI Type-2 | ERI Type-3 |
|---|---|---|
| Access Method | API Gateway | Web API |
| Session Created For | ERI-2 | Taxpayer / ERI-1 |
| Credentials | ClientID, Secret, ERIUserID, Password | PAN/Aadhaar + OTP |
| Context Handling | Works in ERI session context | Works in taxpayer session |
| Sessions Allowed | Single | Single |
| Validity | 24 hours / logout | 45 minutes |
| Session ID | AUTH token (cookie) | AUTH token (cookie) |
| Login Modes | Password only | Password + OTP options |

---

## 2.3 Verification APIs

| Mode | Notes |
|---|---|
| eVerify Later | Single API call; verify later via portal |
| ITR-V | Single call; physical submission |
| Aadhaar/Mobile/Bank/Demat OTP | Two calls: generate + validate OTP (Type-3 only) |
| DSC | Single call; payload digitally signed |

### DSC Requirements

- PKCS#7 signature  
- Valid X.509 certificate  
- Must be preregistered against PAN :contentReference[oaicite:6]{index=6}  

---

# 3. API Specification

Individual API specs are documented separately:

| API Name | Document |
|---|---|
| Authentication | login-api.md |
| Get Prefill | prefill-api.md |
| Validation | submit-itr-api.md |
| Verification | everify-return-api.md |
| Submit | submit-itr-api.md |
| Add Client | add-client-api.md |
| Get Acknowledgement | acknowledgement-api.md |

---

# 4. Signing API Request

All APIs require:

### data  
Base64 encoded JSON request payload.

### signature  

- Generated from `data` field  
- Signed using ERI DSC private key  
- Public key shared with ITD for validation :contentReference[oaicite:7]{index=7}  
