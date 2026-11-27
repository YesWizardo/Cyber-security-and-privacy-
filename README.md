# Cyber Security & Privacy - PII Sanitizer v2.0

> **100% Client-Side Privacy Engine** · **Zero Network Egress (Strict CSP)** · **Offline First (`file://`)**

A high-performance, client-side privacy tool designed to detect, classify, and redact Personally Identifiable Information (PII) from unstructured text, log files, and data streams. Built for GDPR, DPDP Act, and enterprise privacy compliance workflows.

---

## 🔒 Security & Privacy Guarantees

- **Zero Egress**: All parsing, detection, and redaction execute strictly inside your local browser runtime.
- **Strict Content Security Policy (CSP)**: `default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'`. No network requests or data transmission can ever occur.
- **No Persistence**: Zero `localStorage`, `sessionStorage`, cookies, or IndexedDB storage.
- **Safe DOM Manipulation**: Exclusively uses `textContent` and `createElement`—never `innerHTML` with user content.

---

## 🚀 Features

- **7 Deep Entity Detectors**:
  - **Emails**: RFC 5322 pattern recognition with sentence-boundary detection.
  - **Phone Numbers**: Normalization for E.164, national, and international notations (+91, 10-digit).
  - **IPv4 & IPv6**: Strict octet/hextet validation (rejects false positives like `std::cout`).
  - **Credit Cards**: IIN validation & Luhn checksum verification (Visa, Mastercard, Amex, Discover, RuPay).
  - **Aadhaar Numbers**: Verhoeff dihedral group $D_5$ checksum validation.
  - **Indian PAN**: Regex structure with 4th-character entity type verification.
- **3 Redaction Modes**:
  - **Full Mask**: Configurable tokens (e.g. `[REDACTED]`, `[REDACTED:EMAIL]`).
  - **Partial Mask**: Retains minimal non-sensitive context (e.g. `j***@corp.com`, `XXXX-XXXX-1234`).
  - **Pseudonymization**: Cryptographically consistent, deterministic placeholders (e.g. `USER_01`, `CARD_01`).
- **Interactive Workspace**:
  - Side-by-side synchronized diff with real-time highlighted entities.
  - Click-to-exclude entity toggles.
  - In-browser self-test suite (43 rigorous test cases).
  - Non-sensitive JSON audit report generator for compliance records.

---

## 💻 Local Hosting & Usage

### Option 1: Direct File Access
Simply open `pii-sanitizer/index.html` in any modern web browser directly from your file manager (`file://`).

### Option 2: Local Node Gateway
Run the included local development server:
```bash
node server.js
```
Then navigate to:
**[http://localhost:3000/](http://localhost:3000/)**
