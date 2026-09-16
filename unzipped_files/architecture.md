# Architecture.md — Farmer Market Linkage & Price Discovery Platform

## 1. Overview

The system connects **farmers**, **buyers/traders**, and **government price data (Agmarknet/eNAM)** on a single platform so that:
- Farmers get transparent, real-time price info + AI-assisted recommendations before they sell.
- Buyers can discover verified, quality-graded produce listings directly from farmers.
- Middlemen dependency and information asymmetry are reduced.

High-level style: **3-tier architecture** — Client (Web/PWA) → API Layer (Node/Express) → Data + ML Layer (MongoDB/Postgres + Python ML microservices).

---

## 2. Core User Flow — Farmer Journey

This is the backbone flow the whole architecture is built around.

```
┌──────────────┐     ┌──────────────┐     ┌────────────────┐     ┌───────────────┐
│  Farmer opens │ ──▶ │  Register /  │ ──▶ │  OTP / Auth     │ ──▶ │  Farmer        │
│  App/Website  │     │  Login       │     │  Verification   │     │  Dashboard     │
└──────────────┘     └──────────────┘     └────────────────┘     └───────┬───────┘
                                                                          │
                                                                          ▼
                                                          ┌───────────────────────────┐
                                                          │  Add Crop Listing          │
                                                          │  - Crop name, variety      │
                                                          │  - Quantity, unit          │
                                                          │  - Harvest date            │
                                                          │  - Location (mandi/village)│
                                                          │  - Upload crop photo       │
                                                          └───────────┬───────────────┘
                                                                      ▼
                                                    ┌──────────────────────────────────┐
                                                    │  ML Quality Grading Service       │
                                                    │  (CV model grades photo → grade   │
                                                    │  A/B/C + confidence score)        │
                                                    └───────────┬────────────────────────┘
                                                                ▼
                                                    ┌──────────────────────────────────┐
                                                    │  Price Prediction Service          │
                                                    │  (uses Agmarknet historical data   │
                                                    │  + crop + mandi + grade)           │
                                                    │  → suggested price range + best     │
                                                    │  time/mandi to sell                 │
                                                    └───────────┬────────────────────────┘
                                                                ▼
                                                    ┌──────────────────────────────────┐
                                                    │  Listing goes LIVE on marketplace  │
                                                    │  → visible to buyers + matched to  │
                                                    │  demand-aggregation engine          │
                                                    └───────────┬────────────────────────┘
                                                                ▼
                                        ┌────────────────────────────────────────────────┐
                                        │  Buyer views listing → places bid/offer          │
                                        │  Farmer accepts/negotiates → Order confirmed      │
                                        │  → Payment via UPI/escrow → Transaction logged    │
                                        └────────────────────────────────────────────────┘
```

### Step-by-step (detailed)

1. **Registration**
   - Farmer signs up with mobile number (primary key for rural accessibility — no email required).
   - Fields: Name, mobile number, village/district/state, land size (optional), preferred language, Aadhaar-linked ID (optional, for scheme eligibility later).
   - OTP-based verification via SMS gateway (Twilio/MSG91) — no password required for low-literacy usability.

2. **Login**
   - OTP login (default) or PIN-based login for repeat users.
   - JWT token issued on successful auth, stored in app for session persistence.
   - Role-based access: `farmer`, `buyer`, `admin`/`FPO-manager`.

3. **Crop Information Submission**
   - Farmer fills a guided, multi-step form (voice-assist optional):
     - Crop type & variety (dropdown, searchable, vernacular labels)
     - Quantity available + unit (quintal/kg)
     - Expected harvest / ready date
     - Location (auto-detected GPS + nearest mandi suggestion)
     - Photo upload (mandatory — triggers ML grading)
   - Data validated on client + server before persisting.

4. **AI Quality Grading**
   - Image sent to `ml-services/quality_grading` FastAPI endpoint.
   - Returns grade (A/B/C), defect flags, confidence %.
   - Stored against the listing; visible to buyers as a trust signal.

5. **Price Prediction & Advisory**
   - `ml-services/price_prediction` pulls recent Agmarknet data for that crop + nearby mandis.
   - Model (time-series/regression) outputs: suggested price range, price trend (rising/falling), best mandi to target, and a "sell now vs wait" recommendation.
   - Shown to farmer **before** they finalize the listing price — this is the "price discovery" moment.

6. **Listing Goes Live**
   - Listing pushed to the marketplace feed + matched against active buyer demand requests (demand-aggregation engine).
   - Notifications (SMS/WhatsApp) sent to relevant buyers in range.

7. **Negotiation & Transaction**
   - Buyer places an offer; farmer can accept, counter, or reject.
   - On acceptance: order record created, payment via UPI/escrow service, delivery/logistics status tracked.
   - Transaction data feeds back into the price-prediction model (continuous learning loop).

---

## 3. System Components

| Layer | Component | Responsibility |
|---|---|---|
| Client | React PWA (mobile-first) | Farmer/buyer UI, offline-friendly caching, multilingual UI |
| API Gateway | Node/Express (or FastAPI) | Auth, routing, request validation, rate limiting |
| Core Services | Listing, Order, Notification services | Business logic for listings, transactions, alerts |
| ML Services | Quality Grading, Price Prediction | Python FastAPI microservices, independently scalable |
| Data Sync | Agmarknet Sync Service | Scheduled job pulling govt mandi price data (cron, every 6–24h) |
| Database | MongoDB (listings/users) + Postgres (transactional/price data) | Persistent storage |
| Messaging | SMS/WhatsApp Gateway (Twilio/Gupshup) | OTP, notifications, vernacular bot |
| Storage | Cloud object storage (S3/Cloudinary) | Crop images |
| Auth | JWT + OTP | Stateless, mobile-first auth |

---

## 4. Data Flow Diagram (textual)

```
Farmer Device ──▶ API Gateway ──▶ Auth Service ──▶ Farmer DB
                        │
                        ├──▶ Listing Service ──▶ Image → Quality Grading ML
                        │                     └──▶ Crop + Grade → Price Prediction ML ◀── Agmarknet Sync
                        │
                        └──▶ Notification Service ──▶ Buyer Devices
Buyer Device ──▶ API Gateway ──▶ Order Service ──▶ Payment Gateway ──▶ Transaction DB
```

---

## 5. Tech Stack Summary

- **Frontend:** React + Tailwind CSS + Framer Motion (animations) — PWA-enabled for offline/low-connectivity use.
- **Backend:** Node.js/Express (core API) — or Python FastAPI if team prefers single-language stack.
- **ML Services:** Python (scikit-learn/XGBoost for price prediction, PyTorch/TensorFlow + OpenCV for grading), served via FastAPI.
- **Database:** MongoDB (flexible listing/user schemas) + PostgreSQL (structured price/transaction history).
- **Messaging:** Twilio/MSG91/Gupshup for SMS & WhatsApp OTP + alerts.
- **Deployment:** Docker Compose for local/demo; Render/Railway/AWS free-tier for hosted demo.
- **Data Source:** Agmarknet public API/CSV data dumps for historical mandi prices.

---

## 6. Non-Functional Requirements

- **Low-bandwidth resilience:** PWA with offline caching for price data already fetched.
- **Multilingual:** UI + notifications in at least Hindi + 1 regional language (expandable).
- **Security:** OTP-based auth, JWT expiry, encrypted storage of Aadhaar/bank details if collected.
- **Scalability:** ML services stateless and horizontally scalable independent of core API.
