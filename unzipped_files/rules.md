# Rules.md — Team & Engineering Guidelines

## 1. Git Workflow
- **Branch naming:** `feature/<short-desc>`, `fix/<short-desc>`, `ui/<short-desc>` (e.g. `feature/otp-login`, `ui/price-reveal-animation`)
- **Never push directly to `main`.** All changes go through a PR, even solo work — keeps history clean for judges who may review the repo.
- **Commit messages:** imperative mood, short — `Add OTP verification endpoint`, not `added stuff` or `fix`.
- **PR review:** at least 1 teammate approval before merge where possible; solo-approve only if truly blocked on time.
- **Merge conflicts:** whoever opens the PR resolves conflicts before requesting re-review.

## 2. Code Structure Rules
- Follow the folder structure defined in the project's file structure — don't create ad-hoc top-level folders without team agreement.
- One component/module = one responsibility. If a React component exceeds ~200 lines, consider splitting it.
- Environment variables (`.env`) — **never commit real keys.** Use `.env.example` with placeholder values, add `.env` to `.gitignore`.
- API keys for SMS/ML/cloud services go through environment variables only, never hardcoded.

## 3. Naming Conventions
- **Files:** `camelCase.js` for JS files, `PascalCase.jsx` for React components.
- **Variables/functions:** `camelCase`.
- **DB collections/tables:** `snake_case`, plural (`farmers`, `crop_listings`, `transactions`).
- **API routes:** RESTful, plural nouns — `/api/farmers`, `/api/listings/:id`, `/api/orders`.

## 4. Design & Animation Rules (ties to `design.doc.md`)
- Any new animation must serve a purpose (confirm action, guide attention, show progress) — no animation "just because it looks cool."
- Respect `prefers-reduced-motion` in every animated component.
- Keep transition durations within the 150–350ms range; reveal/feedback animations within 600ms–2s max.
- Reuse the shared color/typography tokens from `design.doc.md` — no ad-hoc hex codes in components.

## 5. ML Service Rules
- All model files/weights go in `ml-services/<service>/model/` — **do not commit large weight files to git** if they exceed GitHub's size limits; use Git LFS or a shared drive link in `README.md`.
- Every ML endpoint must handle failure gracefully (e.g., grading service down → listing still allows manual grade selection as fallback) — judges will test edge cases.
- Log model confidence scores alongside predictions for transparency in the demo.

## 6. Data Handling Rules
- Treat all Agmarknet-sourced data as **read-only reference data** — never mutate it, only cache/sync it locally.
- Any farmer personal data (Aadhaar, bank info) collected for the demo must use dummy/mock data only — do not use real personal data in a public hackathon repo.
- Clearly cite Agmarknet/eNAM as the data source in the UI and in the pitch deck (transparency builds judge trust).

## 7. Communication Rules
- Daily 15-min standup (in person or group chat): what you did, what you're doing next, any blockers.
- Blockers get flagged immediately in the team channel — don't sit on a blocker for hours before mentioning it.
- Any scope change (adding/removing a feature) must be agreed by the full team, especially after `phase.md` Phase 4 (feature freeze).

## 8. Presentation Rules
- Every team member should be able to explain the architecture end-to-end, not just their own module — judges ask random members questions.
- Demo script should be rehearsed with a timer; know exactly what to skip if running short on time.
- Always have the backup demo video ready and tested on the presentation laptop beforehand.
