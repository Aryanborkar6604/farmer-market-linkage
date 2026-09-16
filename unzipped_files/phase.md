# Phase.md — Execution Plan

Assumes a typical SIH-style timeline (internal hackathon build sprint + grand finale prep). Adjust day counts to your actual dates.

---

## Phase 0 — Setup (Day 0–1)
- [ ] Finalize tech stack & repo structure (see `architecture.md`)
- [ ] Set up GitHub repo, branch protection, project board (Kanban: Todo/In Progress/Review/Done)
- [ ] Assign roles: Frontend, Backend, ML, Design/UX, Presentation lead
- [ ] Collect Agmarknet historical data sample (CSV/API) for at least 3–5 crops, 2–3 states
- [ ] Set up Docker Compose / local dev environment for all members

**Deliverable:** working repo skeleton, everyone can run project locally.

---

## Phase 1 — Core Auth + Farmer Onboarding (Day 2–3)
- [ ] Registration + OTP login flow (frontend + backend)
- [ ] Farmer profile schema & DB setup
- [ ] Basic dashboard shell (empty state)
- [ ] Language selector (at least Hindi + English)

**Deliverable:** a farmer can register, log in, and land on a dashboard.

---

## Phase 2 — Crop Listing + ML Integration (Day 3–5)
- [ ] Multi-step "Add Crop" form (frontend)
- [ ] Backend listing API + image upload to storage
- [ ] Quality Grading ML service (start with a pre-trained/fine-tuned lightweight CV model — don't train from scratch under time pressure)
- [ ] Price Prediction ML service using Agmarknet historical data (start simple: moving average / regression before trying anything fancy)
- [ ] Wire grading + price prediction into the listing flow

**Deliverable:** farmer can submit a crop, get a quality grade, and see a suggested price range.

---

## Phase 3 — Marketplace + Buyer Side (Day 5–7)
- [ ] Buyer registration/login (can reuse farmer auth flow with role flag)
- [ ] Marketplace feed with filters (crop, location, grade, price)
- [ ] Offer/negotiation flow (place offer → accept/reject/counter)
- [ ] Notification stub (SMS/WhatsApp mock or real Twilio sandbox)

**Deliverable:** end-to-end flow — farmer lists, buyer discovers, offer is made, order confirmed.

---

## Phase 4 — Polish, Animation & Design Pass (Day 7–8)
- [ ] Apply animation guidelines from `design.doc.md` (page transitions, grading reveal, price counter, listing success)
- [ ] Responsive check (mobile-first, since farmers primarily use phones)
- [ ] Price Trends page with chart visualization
- [ ] Landing/marketing page for judges (first impression matters a lot in SIH demos)

**Deliverable:** demo-ready, visually polished build.

---

## Phase 5 — Testing & Data Validation (Day 8–9)
- [ ] Seed database with realistic demo data (sample farmers, listings, transactions)
- [ ] Cross-browser/device test
- [ ] Validate ML outputs aren't obviously wrong on demo data (sanity-check grading + price predictions)
- [ ] Fix critical bugs, freeze feature scope ("code freeze")

**Deliverable:** stable build, no last-minute feature additions after this point.

---

## Phase 6 — Presentation Prep (Day 9–10)
- [ ] Build pitch deck (`docs/PPT/`) — problem, solution, architecture, demo, impact, feasibility, roadmap
- [ ] Record a backup demo video (in case live wifi/demo fails — very common at SIH venues)
- [ ] Prepare answers for likely judge questions (see below)
- [ ] Rehearse full demo walkthrough at least twice as a team, timed

**Deliverable:** polished pitch, rehearsed demo, backup video.

---

## Anticipated Judge Questions (prep answers in advance)
1. How is this different from eNAM, which already exists?
2. How do you handle farmers without smartphones/data connectivity?
3. What happens if your ML grading is wrong — any human fallback/dispute process?
4. How would you actually get farmers to trust and adopt this over local mandis?
5. What's your data source for price prediction, and how accurate is it really?
6. What's the business/sustainability model post-hackathon (who pays for this)?

---

## Stretch Goals (only if core flow is stable early)
- Vernacular voice/IVR bot for non-smartphone users
- Demand-aggregation engine (group-selling for better bargaining power)
- Blockchain-based transaction ledger for trust
- FPO (Farmer Producer Organization) admin panel for bulk listing management
