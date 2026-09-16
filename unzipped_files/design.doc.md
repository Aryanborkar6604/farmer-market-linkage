# Design.doc.md — UI/UX & Animation Design

## 1. Design Principles

1. **Farmer-first, not developer-first** — large touch targets, minimal text-per-screen, icon + vernacular label pairing, works on low-end Android devices.
2. **Trust through clarity** — every price shown must be explainable (source: Agmarknet, date, mandi). No black-box numbers.
3. **Motion with purpose** — animation is used to *guide attention and confirm actions*, never as decoration that slows down a low-bandwidth user.
4. **Progressive disclosure** — complex features (price prediction, grading confidence) revealed step-by-step, not dumped on one screen.

---

## 2. Visual Language

| Element | Choice | Rationale |
|---|---|---|
| Primary color | Earthy green (`#2E7D32`) | Agriculture association, calm/trustworthy |
| Accent color | Warm amber (`#F9A825`) | Highlights price/CTA, evokes harvest/wheat |
| Background | Off-white / soft cream (`#FAF7F0`) | Warmer than pure white, easier on rural outdoor screen glare |
| Typography | Rounded sans-serif (e.g., Poppins/Inter) + Noto Sans for regional scripts | Legibility across scripts (Devanagari, Tamil, etc.) |
| Iconography | Outlined, filled-on-active | Simple recognition for low-literacy users |
| Cards | Rounded corners (12–16px), soft shadow | Approachable, mobile-app feel |

---

## 3. Animation & Interaction Guidelines

Animation is used **functionally** — each one below should have a clear reason for existing.

### 3.1 Micro-interactions
- **Button press:** scale down to 0.96 with 100ms ease-out on tap — tactile confirmation.
- **Form field focus:** border color animates from grey → green (200ms) + subtle label float-up.
- **OTP input:** each digit box pulses briefly on entry to confirm the keystroke registered.

### 3.2 Page/Flow transitions
- **Route changes:** slide-in from right (mobile-style) using Framer Motion `AnimatePresence`, 250–300ms, ease-in-out. Keeps navigation feeling like a native app.
- **Multi-step crop form:** progress bar animates fill on each step; current step card slides in, previous step fades + slides out.
- **Dashboard load:** listing cards stagger-fade-in (50ms delay between cards) instead of popping in all at once — reduces perceived load jank.

### 3.3 Meaningful "reveal" animations
- **Quality Grading result:** after photo upload, show a scanning-line animation over the image (1.5–2s) while the ML call runs, then the grade badge (A/B/C) animates in with a scale+fade "stamp" effect — reinforces that real analysis happened.
- **Price Prediction reveal:** the suggested price range animates as a counting-up number (0 → final value, ~800ms ease-out) inside a price-range bar that fills left to right — makes the number feel "discovered" rather than static text.
- **Trend indicator:** small animated arrow (↑/↓) with color (green/red) and a subtle bounce when price trend is shown.

### 3.4 Feedback & status
- **Listing goes live:** confetti-lite or checkmark-draw animation (SVG path animation, ~600ms) on successful listing submission.
- **New buyer offer received:** notification bell icon does a short shake/pulse animation + badge count animates in.
- **Loading states:** skeleton screens with shimmer effect (not spinners) for listing feeds and price data — feels faster on slow connections.

### 3.5 Landing/marketing page (if built for judges' first impression)
- Hero section: subtle parallax on scroll (crop illustration layers moving at different speeds).
- Stats counters (e.g., "2,700+ mandis," "X farmers empowered") animate count-up when scrolled into view.
- CTA button has a soft pulsing glow to draw the eye without being distracting.

**Implementation note:** Use **Framer Motion** (React) for component-level animation and **Lottie** for any illustrated/vector animations (e.g., scanning, confetti) — both are lightweight and demo well live during SIH presentations.

---

## 4. Key Screens

### 4.1 Landing Page
- Hero: tagline + animated illustration of farmer → data → fair price.
- "How it works" 3-step animated scroll section.
- Live ticker of sample mandi prices (auto-scrolling, real data).

### 4.2 Registration/Login
- Single mobile-number field → OTP screen (auto-read OTP where possible).
- Language selector as first screen (flags/regional script buttons), not buried in settings.

### 4.3 Farmer Dashboard
- Top: "Today's best price for your crops" card (animated, personalized).
- Quick action: "+ Add New Listing" (floating action button, pulsing on first use).
- List of active listings with status chips (Live / Sold / Expired).

### 4.4 Add Crop Listing (multi-step)
1. Select crop (searchable grid with icons)
2. Quantity & harvest date
3. Location (auto-detected, editable)
4. Photo upload → grading animation → grade result
5. Price prediction reveal → farmer sets final asking price (pre-filled with suggestion, editable)
6. Review & Publish (confetti on success)

### 4.5 Buyer Marketplace View
- Filterable grid of listings (crop, grade, location, price).
- Card hover/tap reveals grading confidence + seller rating.
- "Place Offer" modal with slide-up animation.

### 4.6 Price Trends Page
- Interactive line chart (crop price over time, per mandi) — animated draw-in of the line on load.
- Toggle between mandis animates the line morphing between datasets.

---

## 5. Accessibility & Performance Notes
- All animations respect `prefers-reduced-motion` — fallback to instant state changes.
- Animations capped at ~300ms for transitions, ~1-2s for reveal/feedback moments — never block user action.
- Icons + color are never the *only* signal (colorblind-safe: pair color with icon/text for price trend up/down).
