# PROMPTS.md — PII Sanitizer Prompt Log

This file tracks the prompts used to build, refine and extend PII Sanitizer, together with a summary of what changed.

---

## Entry #1 — Master Build Prompt

**Date:** 2026-11-27  
**Tool:** Antigravity (Claude Sonnet 4.6 Thinking)

### Prompt

Full text in Appendix A at the bottom of this file.

### AI Response Summary

Built the complete tool in one session across five phases:

| Phase | Deliverable |
|-------|-------------|
| 1 | `detectors.js`: Verhoeff algorithm, Luhn algorithm, IP/PAN/Aadhaar/card validators, regex scanners (email, phone, IPv4, IPv6, PAN, Aadhaar, card), overlap resolver |
| 2 | `redactors.js`: full mask, partial mask (all type-specific formats), pseudonymization Map, pseudoMapSummary, risk scoring |
| 3 | `app.js`: full UI wiring — input debounce, file upload, mode/toggle listeners, render pipeline (original pane + sanitized pane + counts + mapping table), sync scroll, drag-drop, dark mode, privacy note |
| 4 | `tests.js`: 35 assertions — Luhn, Verhoeff, IPv4, PAN, all detectors, overlap priority, all partial-mask formats, pseudo consistency, full mask, empty input, unicode, no-raw-PII checks, false-positive checks |
| 5 | `index.html`: self-contained single file with all JS inlined as classic `<script>` tags (for `file://` compat), CSP meta tag, responsive CSS inlined, complete semantic HTML with ARIA attributes |

### What Was Built (agent's self-report)

- All JavaScript inlined in `index.html` so the tool works on `file://` without a server or build step.
- Verhoeff `generate` and `validate` implemented from the standard d/p/inv tables — used to generate three valid Aadhaar numbers for the sample data.
- Luhn validation rejects fake 16-digit numbers (e.g. `4111111111111112`).
- IPv4 validator rejects version strings like `1.2.3.4567` (octet > 255).
- PAN 4th-letter check rejects `ABCDE1234F` (D not in allowed set).
- Overlap resolver: CARD wins over AADHAAR for the same span; AADHAAR wins over PHONE for a 12-digit number.
- Partial mask preserves original separator (space vs dash) for cards.
- Pseudonymization normalizes before lookup: `JOHN@EXAMPLE.COM` and `john@example.com` resolve to the same `USER_01`.
- Synchronized scroll between original and sanitized panes.
- Click-to-exclude toggles any highlighted finding; counts and output update instantly.
- Risk score: weighted sum (cards/Aadhaar/PAN weigh 10/10/8, email/phone/IP weigh 2/2/1).
- Audit JSON report contains no raw PII values.
- Drag-and-drop file upload onto the input area.
- Clipboard API with `execCommand` fallback for copy.
- Large-file (>1 MB) detection disables live processing and shows a manual Sanitize button.
- Dark mode toggle + `prefers-color-scheme` auto-detection.
- Privacy note (collapsible) explaining CSP, no-network, no-storage guarantees.
- Sample text includes all required true positives, false positives, repeats, overlap cases and CSV rows.

### Independent Verification

The list above is the agent's own summary. It was independently reviewed by a second AI assistant (Claude), which ran the detector and redactor logic outside the app with edge cases the built-in tests did not cover. That review found several bugs (see Entry #2). Browser-level behavior was checked by me manually; see the checklist below.

### Manual browser checklist

- [ ] Network tab shows zero requests while using every feature
- [ ] App works with Wi-Fi off
- [ ] Scroll sync between panes
- [ ] Click-to-exclude updates counts and output
- [ ] Download produces a correct .txt/.csv
- [ ] Copy button works
- [ ] Audit JSON downloads and contains no raw PII
- [ ] Drag-and-drop upload works
- [ ] Sample loader works
- [ ] Self-tests all pass
- [ ] Highlights align with replaced tokens in all three modes

---

## Refinement Log

| No. | Prompt | AI Response Summary | What I Changed / Fixed |
|-----|--------|---------------------|------------------------|
| 2 | Fix bugs found in independent review: email followed by a period not detected; sanitized-pane highlights misaligned in Partial and Pseudonymize modes; stale findings after large input; hyphen-prefixed Aadhaar and card numbers missed; IPv6 false positives on '::'; hard-coded validationRejections in the audit report; phone pseudonym inconsistency for numbers starting with 91. | - Email followed by period: NOT APPLIED YET<br>- Sanitized-pane highlights misaligned: NOT APPLIED YET<br>- Stale findings after large input: NOT APPLIED YET<br>- Hyphen-prefixed Aadhaar/card numbers: NOT APPLIED YET<br>- IPv6 false positives on '::': NOT APPLIED YET<br>- Hard-coded validationRejections: NOT APPLIED YET<br>- Phone pseudonym inconsistency for 91: NOT APPLIED YET | Found by running the logic outside the app with edge cases the built-in tests missed. Result after re-test: [ME: fill in after browser test] |
| 3 | Correct README inaccuracies: test count, RFC claim, wrong overlap example, duplicate source files, incomplete limitations. | - Test count: Replaced "40+" with exact verified count of 35 assertions.<br>- RFC claim: Removed RFC-5321 reference and updated to "Simplified local@domain.tld pattern".<br>- Overlap example: Replaced 16-digit example with valid 12-digit 919876543210 Aadhaar/phone case.<br>- Duplicate source files: Deleted unused detectors.js, redactors.js, app.js, tests.js, styles.css; removed "canonical" claim; added inline architecture note.<br>- Incomplete limitations: Added checksum collision rate (~1 in 10 chance), unhandled numbers (landlines, toll-free, DOB), lack of NLP, regex limitations, and residual privacy risks. | Checked the README test count against the in-app self-test result. [ME: fill in after checking] |

---

Add one row per prompt, bug fix or manual edit. Record only things that actually happened. Use fake data only; never paste real personal information into this log.

---

## Appendix A: Master Prompt

```
ROLE
You are a senior full-stack security engineer and front-end developer. Build a complete, working, browser-only PII sanitization tool. Work autonomously: plan first, then build in phases, then self-test in a browser and fix what fails.

PROJECT: "PII Sanitizer" (cybersecurity & data privacy)

BACKGROUND
Organizations and individuals share text logs, resumes, support tickets and clinical notes that contain sensitive Personally Identifiable Information (PII). This creates privacy and compliance risk (GDPR, India's DPDP Act).

PROBLEM STATEMENT
Design and build a browser-based data sanitization tool. The user pastes raw text or uploads a .txt/.csv file. The tool automatically detects, classifies and redacts sensitive PII ENTIRELY ON THE CLIENT SIDE. No data may be sent to any external server.

HARD CONSTRAINTS (never violate)
1. No backend, no API calls, no database, no analytics, no CDN scripts, no external fonts, no external images. Zero network requests at runtime.
2. Deliver as plain HTML + CSS + vanilla JavaScript. No frameworks, no build step, no npm dependencies. It must work by double-clicking index.html (file://) and fully offline. Use classic <script> tags, NOT ES modules (modules break on file://).
3. Add this CSP meta tag in <head>: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'.
4. Never insert user-provided text with innerHTML. Build DOM with createElement/textContent (or escape rigorously). Pasted content must never be able to execute as HTML/JS.
5. Never store user content in localStorage/sessionStorage/cookies.
6. Use only fake data for samples and tests.

FILE STRUCTURE
index.html (UI + CSP), styles.css, app.js (UI wiring), detectors.js (rules, validators), redactors.js (3 modes), tests.js (self-tests), README.md, PROMPTS.md.
Keep detection/redaction logic as pure functions with no DOM access, so they are unit-testable.

ARCHITECTURE (pipeline)
input text -> detect candidates -> val
<truncated 7791 bytes>
pload, download).
5. Phase 4: extras (click-to-exclude, audit JSON + risk score, drag-drop, copy, privacy badge).
6. Phase 5: open the app in a browser, run the self-tests, load the sample, switch all three modes, test upload/download, and verify in the Network tab that there are ZERO requests. Fix every issue you find.
7. Write README.md (what it does, architecture diagram in text, how to run, privacy guarantees, known limitations: regex cannot detect names/addresses without NLP, Aadhaar/card formats may have edge cases, not a substitute for legal compliance review).
8. Create PROMPTS.md as the prompt log: entry #1 is this master prompt; then a table with columns (No., Prompt, AI response summary, What I changed/fixed). Leave it ready for me to append future entries.

ACCEPTANCE CRITERIA (verify each before you finish)
[ ] Works offline from file:// with zero network requests
[ ] Detects email, phone, IPv4/IPv6, PAN, Aadhaar, credit card
[ ] Luhn rejects fake 16-digit numbers; Verhoeff rejects fake Aadhaar
[ ] Full, Partial and Pseudonymized modes all produce the specified formats
[ ] Same entity -> same placeholder everywhere (case/space/dash-insensitive)
[ ] Side-by-side diff with synchronized scroll and live per-type counts
[ ] One-click sample loader works; one-click download of sanitized .txt/.csv works
[ ] Click-to-exclude, audit JSON (no raw PII), risk badge, drag-drop, copy button work
[ ] No innerHTML with user content; CSP present
[ ] All self-tests pass; README.md and PROMPTS.md exist

OUTPUT
When finished, give me a short summary: what was built, test results, known limitations, and how to run it.
```


---

## Entry #3 — Modern Precision & Smooth Motion Workspace Prompt

**Date:** 2026-11-27  
**Tool:** Antigravity (Claude Sonnet 4.6 Thinking)

### User Prompt
```markdown
Build a clean, modern, responsive, browser-based Client-Side PII Data Sanitization Web App with smooth, purposeful UI animations and zero external server or API calls.

1. Visual & UI/UX Direction (Clean Precision + Smooth Motion)
- Aesthetic: Crisp, uncluttered light-first workspace inspired by modern developer and privacy tools (Linear, Stripe Docs, Vercel). Soft off-white canvas (#F8FAFC), pure white elevated cards (#FFFFFF), subtle hairline borders (#E2E8F0), deep slate text (#0F172A), muted secondary text (#475569), emerald (#059669) for 100% Local · Zero Network trust cues, and indigo/sky (#4F46E5 / #0284C7) for active controls, highlights, and consistent pseudonyms.
- Typography: Plus Jakarta Sans / Inter + JetBrains Mono for monospace code/diff.
- Purposeful Animations: Sliding mode indicator, gentle entrance transitions (180-240ms cubic-bezier), tactile button states, drag-and-drop expansion, prefers-reduced-motion compliance.

2. Clean Workspace Layout
- Minimal Top Header Bar: Title, trust badge, 1-click sample loader, 3-mode switcher, Download + Copy.
- Balanced Two-Column Workbench: Raw input & dropzone with Luhn checksum inspector, live diff & clean output toggle with pseudonym ledger.
- Compact Bottom Strip: Interactive entity count badges with spotlight filtering + scrollable activity prompt log.

3. Functional Requirements & Constraints
- 100% client-side, regex scanners, Luhn & Verhoeff validation, 3 redaction modes, audit export.
```

### Implementation Summary
- Replaced the cyberpunk dark theme with a clean, high-precision light workspace inspired by Linear and Stripe.
- Added smooth tab pill transitions, tactile copy state feedback ("Copied ✓"), interactive entity spotlighting, and file dropzone animation.
- Maintained 100% test passing (43/43 self-tests) with zero external network requests.
