# PII Sanitizer

> **100% client-side** · **Zero network requests** · **Works offline from `file://`**

A browser-only tool that automatically detects, classifies and redacts Personally Identifiable Information (PII) from text. Designed for GDPR and India's DPDP Act compliance workflows.

---

## ⚡ How to Run

1. Download / clone the project folder.
2. Double-click `index.html` (or open it in any modern browser from `file://`, or host it via a local static server like `http://localhost:8000`).
3. No build step, no npm, no backend server required.

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        PII SANITIZER                            │
│                     (browser only, file://)                     │
└──────────────────────────┬──────────────────────────────────────┘
                           │
              ┌────────────▼────────────┐
              │        INPUT LAYER       │
              │  Paste text / file upload│
              │  (FileReader API, local) │
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │     DETECTION PIPELINE   │
              │                          │
              │  detectEmails()          │
              │  detectPhones()          │
              │  detectIPv4()            │
              │  detectIPv6()            │
              │  detectPAN()             │
              │  detectAadhaar()         │  <-- Verhoeff checksum
              │  detectCards()           │  <-- Luhn algorithm
              │                          │
              │  → resolveOverlaps()     │  <-- Priority + longest-span
              └────────────┬────────────┘
                           │  Finding[]
                           │  { type, start, end, raw, normalized }
              ┌────────────▼────────────┐
              │     REDACTION ENGINE     │
              │                          │
              │  Mode A: Full mask       │  → [REDACTED] / [REDACTED:TYPE]
              │  Mode B: Partial mask    │  → j***@domain.com, XXXX-1234…
              │  Mode C: Pseudonymize    │  → USER_01, CARD_01… (Map-based)
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │        RENDER LAYER      │
              │                          │
              │  Original pane (colored  │
              │  highlights, clickable)  │
              │                          │
              │  Sanitized pane (tokens  │
              │  highlighted in matching │
              │  colors)                 │
              │                          │
              │  Counts bar + Risk badge │
              │  Pseudonym mapping table │
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │        EXPORT LAYER      │
              │                          │
              │  Download sanitized file │
              │  Copy to clipboard       │
              │  Audit report (JSON)     │
              └─────────────────────────┘
```

---

## 📁 File Structure

| File | Purpose |
|------|---------|
| `index.html` | Self-contained single-page application containing UI markup, styling, detectors, redactors, test suite, and application logic |
| `README.md` | Project documentation, architecture, verification guarantees, and limitations |
| `PROMPTS.md` | Log of generation and refinement prompts |

> **Design note:** All code lives in `index.html`. The Content Security Policy (`script-src 'unsafe-inline'`) blocks external `.js` and `.css` files, so scripts and styles are inlined by design. Inside `index.html` the code is organized into clearly labeled sections: detectors, redactors, tests, app.

---

## 🔍 Detected PII Types

| Type | Detection | Validation |
|------|-----------|------------|
| **Email** | Simplified local@domain.tld pattern | Structural check |
| **Phone (India)** | +91/91/0 prefix + 10 digits starting 6–9 | Digit count + first-digit check |
| **IPv4** | Four octets | Each octet 0–255, no leading zeros |
| **IPv6** | Full and compressed formats | Group count + hex chars |
| **PAN** | `[A-Z]{5}[0-9]{4}[A-Z]` | 4th character ∈ {P,C,H,F,A,T,B,L,J,G} |
| **Aadhaar** | 12 digits, optionally `4-4-4` grouped | First digit 2–9 + **Verhoeff checksum** |
| **Credit Card** | 13–19 digits, optional space/dash groups | **Luhn algorithm** + known prefix/length |

### Supported Card Schemes
- **Visa** — prefix `4`, length 13 or 16  
- **Mastercard** — prefix `51`–`55` or `2221`–`2720`, length 16  
- **Amex** — prefix `34` or `37`, length 15  
- **RuPay** — prefix `60`, `65`, `81`, `82`, or `508`, length 16  

---

## 🛡 Redaction Modes

### A — Full Mask
Every detected entity → `[REDACTED]` (or `[REDACTED:EMAIL]` etc. when the "Show type label" checkbox is enabled).

### B — Partial Mask (context-preserving)

| Type | Example output | Behavior |
|------|----------------|----------|
| Card | `XXXX XXXX XXXX 1234` | Retains last 4 digits; preserves original space or dash separator for 16-digit cards; Amex format `XXXX XXXXXX X1234` |
| Aadhaar | `XXXX-XXXX-9012` | Retains last 4 digits; formatted with standard dashes |
| Phone | `XXXXXX3210` / `+91 XXXXXX3210` | Retains last 4 digits; preserves `+91 ` or `91 ` prefix if present |
| Email | `j***@domain.com` | Retains first character of local part, masks remainder with `***`, preserves domain |
| IPv4 | `192.168.X.X` | Retains first two octets, masks last two octets |
| IPv6 | `2001:XXXX:XXXX:XXXX:XXXX:XXXX:XXXX` | Retains first group before `:` or `::`, masks subsequent groups |
| PAN | `XXXXXXXXX4F` | Masks first 8 characters, retains last 2 characters |

### C — Pseudonymization
- Maintains an in-memory per-type `Map<normalizedValue, placeholder>`.
- Normalization before lookup:
  - **Emails**: lowercased and trimmed.
  - **Phone numbers**: stripped of spaces, dashes, `+`, and leading `91` or `0` prefix, normalizing Indian mobile numbers to their core 10 digits.
  - **Credit cards**: stripped of spaces and dashes.
  - **Aadhaar**: stripped of spaces and dashes.
  - **PAN, IPv4, IPv6**: trimmed.
- **Same entity always gets the same placeholder** across the entire document, regardless of formatting or letter case variations.
- Placeholder format: `USER_01`, `CARD_01`, `AADHAAR_01`, `PHONE_01`, `PAN_01`, `IP_01`, `IPV6_01`.
- A mapping table (placeholder → occurrence count only, **no raw values**) is displayed in the UI when Pseudonymize mode is active.

---

## ⚙️ Overlap Resolution

When the same span of characters could match multiple rules (e.g. a 12-digit number such as `919876543210` can look like both an Aadhaar number and an Indian phone number with a 91 prefix), the resolver:

1. Collects all candidate findings from enabled detectors.
2. Drops candidates that fail their respective validator (e.g. Verhoeff, Luhn, IP range, PAN 4th letter).
3. Sorts candidates by **priority**: `CARD` → `AADHAAR` → `PAN` → `EMAIL` → `IPV6` → `IPV4` → `PHONE`.
4. Among candidates with the same priority, prefers the **longest span**, then earliest start position.
5. Greedily accepts non-overlapping findings.

---

## 🔒 Privacy Guarantees

| Guarantee | Implementation in Code |
|-----------|------------------------|
| **Zero network requests** | Content Security Policy `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">`. `connect-src 'none'` blocks all fetch, XHR, and WebSocket attempts at the browser engine level. |
| **No external resources** | Zero remote scripts, CDN links, remote fonts, or external images. Everything runs from local inline code. |
| **No storage** | Zero usage of `localStorage`, `sessionStorage`, `indexedDB`, or cookies. Data exists solely in temporary JavaScript memory during the session. |
| **XSS protection / Safe DOM** | User-supplied text and findings are rendered exclusively using `textContent`, `createTextNode`, and `createElement` (`DocumentFragment`). `innerHTML` is never used with user content. |
| **Works offline** | Can be opened directly via `file://` or on an isolated offline machine with no internet connection. |
| **Input spellcheck protection** | Input textarea sets `spellcheck="false"` to prevent browser spellchecking engines from transmitting text to remote services. Note: `autocomplete` and `autocorrect` attributes are not explicitly specified. |

---

## 🧪 Self-Tests

Click **▶ Run self-tests** in the UI, or check the browser console. The suite includes 35 assertions, all passing:

- **Luhn algorithm**: valid Visa, Mastercard, and Amex numbers pass; fake check-digit and random 16-digit numbers fail (5 assertions)
- **Verhoeff algorithm**: dynamically generated valid Aadhaar passes; tampered digit and all-zeros fail (3 assertions)
- **IPv4 validation**: valid addresses pass; out-of-bounds octets (`999.1.1.1`, `256.1.1.1`) and version strings (`1.2.3.4567`) fail (5 assertions)
- **PAN rules**: valid 4th-letter (`ABCPE1234F`) passes; invalid 4th-letter (`ABCDE1234F`) fails (2 assertions)
- **Email detection**: extracts multiple addresses and specific emails (2 assertions)
- **Phone detection**: extracts Indian mobile numbers across formatting variations (1 assertion)
- **Aadhaar detection**: identifies valid formatted Aadhaar numbers (1 assertion)
- **Credit card detection**: detects valid cards while skipping Luhn-failing numbers (1 assertion)
- **Overlap resolution**: verifies `CARD` takes precedence over `AADHAAR` on the same span (1 assertion)
- **Partial mask formats**: validates outputs for spaced cards, dashed cards, Aadhaar, email, IPv4, and PAN (6 assertions)
- **Consistent pseudonymization**: verifies case-insensitive email variants resolve to the identical placeholder (1 assertion)
- **Full mask format**: verifies `[REDACTED:EMAIL]` token structure and confirms original email is absent (2 assertions)
- **Empty input handling**: confirms zero findings without errors (1 assertion)
- **Unicode text support**: confirms PII surrounded by non-ASCII/Unicode text is detected (1 assertion)
- **Sensitive data absence**: confirms raw card numbers and Aadhaar prefixes are purged from masked output (1 assertion)
- **False positive rejection**: verifies version string `1.2.3.4567` is not detected as IPv4 and invalid Verhoeff string `234567890001` is not detected as Aadhaar (2 assertions)

---

## ⚠️ Known Limitations

1. **Names, addresses, and free-text identifiers**: Cannot be detected without an NLP model (regex cannot reliably differentiate general proper nouns from ordinary vocabulary).
2. **Checksum collision probability**: Luhn and Verhoeff are checksum algorithms, meaning approximately 1 in 10 arbitrary digit sequences of the correct length will pass the checksum by chance. For cards, prefix and length constraints significantly reduce false positives, but Aadhaar relies solely on length, initial digit (2–9), and the Verhoeff check.
3. **Unsupported phone/number patterns**: Landline numbers (e.g. `044-28001234`), toll-free numbers (e.g. `1800-...`), and dates of birth are not targeted or detected.
4. **Card number edge cases**: Newly issued BIN ranges or rare card schemes not specified in `CARD_RULES` will not be detected.
5. **Detection is regex-based**: Pattern matching can yield false positives or false negatives depending on surrounding syntax. Users must review sanitized output before distribution.
6. **Residual privacy risks outside app control**:
   - Browser extensions with page-reading permissions can inspect input text.
   - The original unmasked text remains visible on-screen in the left pane while open.
   - The user's original un-sanitized source file remains on disk after upload and processing.
7. **Large files (> 1 MB)**: Live processing on keystroke is disabled for inputs larger than 1 MB to prevent UI lockup; processing requires clicking the manual "Sanitize Now" button.
8. **Not a substitute for legal compliance review**: This software aids in data sanitization but does not provide legal guarantees under GDPR, DPDP Act, or other privacy frameworks.

---

## 🌙 Dark Mode

Automatically matches system preference (`prefers-color-scheme: dark`) on initial load. Users can toggle modes at any time using the **☾ Dark Mode** button.

---

## 📋 Keyboard Accessibility

All interactive controls are accessible via keyboard navigation (tabbing sequence, `Enter` / `Space` activation, visible focus rings, ARIA roles/labels).
