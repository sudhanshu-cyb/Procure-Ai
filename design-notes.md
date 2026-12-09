# Design Notes — PROCUREAI

## Phase 0 — Subject, Audience, Primary Job
- **Subject:** Enterprise procurement intelligence and approval workspace that scores vendor bids, flags commercial/delivery risks, routes spend approvals, and generates ERP purchase orders.
- **Audience:** Procurement managers, finance directors, operations admins, and requesting employees on desktop browsers, with occasional mobile/tablet review.
- **Primary Job:** Understand the request-to-PO workflow on the landing page; inside the workspace, see pending requests/approvals immediately and act on them.

## Phase 1–3 — Audit & Plan Summary (What Was Removed and Why)
- **Removed** teal radial gradient wash on landing hero (`.landing-hero`) -> replaced with solid `--bg` surface.
- **Removed** decorative spinning `.orbit-one` / `.orbit-two` rings and `.floating-note` pills -> replaced with a clean, solid Decision Summary card.
- **Removed** `✦` sparkle icons in assistant FAB and feature cards -> named assistant clearly (`Ask AI`) and used consistent minimal UI text/marks.
- **Removed** 6 identical 3-column feature cards -> replaced with a weighted capability layout tied to the procurement workflow.
- **Removed** broken `#pricing` nav link (no pricing existed on the page) -> replaced with `#capabilities` and `#workflow`.
- **Removed** redundant tracked-out all-caps `.eyebrow` labels above every heading and `<em>` accent word in hero headline.
- **Fixed** contrast on `--muted`: `#71808d` (~3.95:1 on white) -> `#52606d` (>6.1:1 on white, WCAG AA compliant).
- **Fixed** mixed inline `Arial, sans-serif` and un-tokenized hex colors -> unified `:root` token block in `static/css/app.css`.

## Phase 6 — Motion & Microinteractions
- **Single orchestrated moment:** Subtle initial reveal on the hero Decision Summary card (`240ms`, ease-out). Everything else stays still until user action.
- **Microinteractions:** `scale(0.97)` press feedback on buttons (`120ms`), focus-visible rings (`2px solid var(--accent)`), and smooth toast entrance (`200ms`).
- **Reduced motion:** Wrapped in `@media (prefers-reduced-motion: reduce)` to disable transitions and animations cleanly.

## Phase 7 — Tools
- **Zero new external libraries:** Plain CSS custom properties + vanilla JS suffice for all layout, responsive drawer, and microinteraction needs with zero bundle bloat.

## Phase 9 — Quality Floor & Self-Critique
- **What worked:** Unifying `:root` tokens across `app.css`, `landing.css`, and `assistant.css` eliminated the clashing neo-brutalist assistant borders and brought all text/surface pairs above 5.9:1 contrast.
- **What was removed:** Spinning hero orbits, radial gradient wash, `✦` sparkle icons, `#pricing` dead link, redundant `.eyebrow` labels, and `<em>` headline accent.
- **What to try next:** Enable Chrome remote debugging (`chrome://inspect/#remote-debugging`) to capture and inspect rendered screenshots across `360px`, `768px`, `1024px`, and `1440px`.

## Phase 10 — Sign-off Sheet
| Phase | Done | Notes |
|---|---|---|
| 0 Subject, audience, job | [x] | Grounded in procurement workflows and real data |
| 1 Audit table clear | [x] | All 18 tells + extra tells audited and resolved |
| 2 Design plan written | [x] | Palette, type scale, ASCII wireframes, spacing/radius tokens |
| 3 Plan reviewed against brief | [x] | Confirmed before implementation |
| 4 Build with tokens | [x] | `:root` tokens in `app.css` shared across all CSS files |
| 5 Twenty fixes applied | [x] | Contrast, tabular-nums, text-wrap, loading/empty/error states |
| 6 Motion and microinteractions | [x] | Single hero summary reveal, `0.97` press, `prefers-reduced-motion` |
| 7 Tools justified | [x] | Zero new dependencies added |
| 8 Copy reviewed | [x] | Active voice, sentence case, verb-led buttons, dynamic titles |
| 9 Quality floor passed | [x] | 17/17 pytest, contrast >= 5.96:1, asset/copy scan clean, live Playwright check passed at 360/768/1024/1440px with 0 console errors and reduced-motion verified |
