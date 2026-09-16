# PRD.md — Product Requirements Document

## 1. Product Name
**AgriLink** *(placeholder — rename to your team's branding)*
Tagline idea: "Sell smart. Sell fair."

## 2. Problem Statement
> Strengthening market linkages and price discovery for farmers.

Indian farmers, especially small and marginal ones, frequently sell produce with incomplete information about prevailing prices, lack access to buyers beyond their local mandi, and have no reliable way to prove produce quality remotely — leading to lower realized prices and continued dependency on middlemen, despite existing platforms like eNAM.

## 3. Goals & Objectives
- Give farmers **transparent, real-time price information** before they sell.
- Enable **direct, trust-verified connections** between farmers and buyers/exporters beyond the local mandi.
- Reduce information asymmetry using **AI-based quality grading** and **price prediction**.
- Keep the platform **accessible to low-digital-literacy, low-connectivity users**.

## 4. Non-Goals (for MVP / hackathon scope)
- Not building a full logistics/transport booking system (can be stubbed/mocked).
- Not handling government subsidy or MSP procurement workflows directly.
- Not replacing APMC/eNAM legally — this is a complementary discovery + linkage layer.

## 5. Target Users / Personas

| Persona | Description | Key Need |
|---|---|---|
| **Ramesh, 45, small farmer (2 acres)** | Grows wheat & soybean, owns a basic Android phone, moderate literacy | Wants to know "what price should I sell at, and to whom" without traveling to multiple mandis |
| **Priya, 32, trader/buyer** | Sources produce for a regional distribution business | Wants verified quality listings without physically inspecting every farm |
| **FPO Manager (Farmer Producer Org)** | Manages ~50–200 farmers' collective sales | Wants to aggregate demand and negotiate bulk deals on behalf of members |

## 6. Core Features (MVP)

| # | Feature | Priority |
|---|---|---|
| 1 | Farmer registration & OTP login | P0 |
| 2 | Crop listing submission (crop, quantity, location, photo) | P0 |
| 3 | AI quality grading from photo | P0 |
| 4 | Price prediction/advisory using Agmarknet data | P0 |
| 5 | Buyer marketplace browse + filter | P0 |
| 6 | Offer/negotiation flow | P1 |
| 7 | SMS/WhatsApp notifications | P1 |
| 8 | Price trend visualization page | P1 |
| 9 | Multilingual UI (Hindi + 1 regional language) | P1 |
| 10 | Demand-aggregation / group-selling engine | P2 (stretch) |
| 11 | Voice/IVR bot for non-smartphone farmers | P2 (stretch) |
| 12 | Blockchain transaction ledger | P2 (stretch) |

## 7. User Stories

- *As a farmer,* I want to see today's price for my crop across nearby mandis, so I can decide where to sell.
- *As a farmer,* I want my crop photo to be graded automatically, so buyers trust my listing without visiting my farm.
- *As a farmer,* I want a suggested price range before I list, so I don't undersell out of not knowing the market.
- *As a buyer,* I want to filter listings by grade/location/price, so I can source quality produce efficiently.
- *As a buyer,* I want to make an offer directly to a farmer, so I can negotiate without a middleman.
- *As an FPO manager,* I want to see aggregated listings from my member farmers, so I can negotiate bulk deals.

## 8. Success Metrics (for pitch/demo narrative)
- % improvement in price realized vs local mandi average (simulate with demo data)
- Number of mandis/crops covered by price prediction
- Grading accuracy (%) on test images
- Time-to-list (how fast a farmer can go from photo to live listing)
- Buyer-farmer match rate

## 9. Assumptions & Constraints
- Agmarknet data is publicly accessible and sufficiently granular for the crops/mandis chosen for the demo.
- ML grading model can be a fine-tuned/pre-trained lightweight model — training a production-grade grader from scratch is out of scope for hackathon timeline.
- Internet connectivity assumed intermittent, not absent — PWA offline caching, not full offline-first architecture.

## 10. Risks

| Risk | Mitigation |
|---|---|
| Agmarknet data incomplete for chosen crops/mandis | Pick 3–5 well-covered crops for the demo; mention roadmap for full coverage |
| ML grading inaccurate on real photos | Use controlled demo images; clearly frame as "MVP model, roadmap to improve with more training data" |
| Judges compare directly to eNAM | Prepare a clear differentiation slide (grading, prediction, vernacular access, demand-aggregation) |
| Live demo network failure | Have a recorded backup demo video |

## 11. Roadmap (Post-Hackathon, for "future scope" slide)
- Partner with FPOs for real farmer onboarding & feedback loop
- Expand ML grading to more crop types with real field data
- Integrate real payment/escrow and logistics partners
- Government scheme (MSP/PM-Kisan) eligibility check integration
