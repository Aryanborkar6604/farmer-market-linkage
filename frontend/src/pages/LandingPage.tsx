import React, { useState, useEffect, useRef, useCallback } from "react";
import type { MouseEvent, RefObject } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Sprout, Menu, X, TrendingUp, TrendingDown, Search, MapPin,
  Users, Layers3, EyeOff, ArrowRight, ClipboardList, LineChart as LineChartIcon,
  Handshake, BadgeCheck, Wheat, Package, BarChart3,
  Brain, Target, Sparkles, Mail,
  ShieldCheck, Database, UsersRound,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Market Prices", href: "#prices" },
  { label: "Find Buyers", href: "#buyers" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

const PROBLEMS = [
  {
    icon: EyeOff,
    title: "Uncertain Market Prices",
    body: "Limited access to timely and reliable price information leaves selling decisions to guesswork.",
  },
  {
    icon: Users,
    title: "Limited Buyer Access",
    body: "Difficulty discovering buyers beyond traditional local markets narrows every negotiation.",
  },
  {
    icon: Layers3,
    title: "Multiple Intermediaries",
    body: "Long supply chains add handling costs at every step, and reduce what reaches the farmer.",
  },
  {
    icon: BarChart3,
    title: "Lack of Transparency",
    body: "Fragmented market information across mandis and regions makes it hard to compare offers.",
  },
];

const STEPS = [
  { n: "01", icon: ClipboardList, title: "List Your Produce", body: "Add crop, quantity, quality grade, location, and your expected price." },
  { n: "02", icon: LineChartIcon, title: "Discover Prices", body: "Compare current mandi prices and recent trends before you decide." },
  { n: "03", icon: Handshake, title: "Find Buyers", body: "Connect with wholesalers, retailers, and businesses looking for your crop." },
  { n: "04", icon: BadgeCheck, title: "Make Better Decisions", body: "Weigh every opportunity side by side and choose the right market." },
];

const CROPS = [
  { name: "Wheat", unit: "q", price: 2450, change: 4.2, dir: "up", avg: 2380, min: 2210, max: 2520,
    trend: [2260, 2290, 2310, 2340, 2360, 2400, 2380, 2410, 2430, 2420, 2440, 2450] },
  { name: "Soybean", unit: "q", price: 4850, change: 2.8, dir: "up", avg: 4700, min: 4520, max: 4920,
    trend: [4600, 4620, 4640, 4590, 4650, 4680, 4700, 4720, 4760, 4790, 4820, 4850] },
  { name: "Cotton", unit: "q", price: 7200, change: -1.4, dir: "down", avg: 7320, min: 7080, max: 7550,
    trend: [7450, 7500, 7480, 7420, 7400, 7380, 7350, 7300, 7260, 7230, 7210, 7200] },
  { name: "Onion", unit: "q", price: 2100, change: 5.1, dir: "up", avg: 1980, min: 1750, max: 2180,
    trend: [1820, 1840, 1860, 1900, 1890, 1930, 1960, 1990, 2020, 2050, 2080, 2100] },
];

const MARKETS = ["Nagpur APMC", "Amravati Mandi", "Pune Market Yard", "Nashik APMC"];

const BUYERS = [
  { name: "ABC Agro Traders", crop: "Wheat", qty: "500 Quintals", location: "Nagpur", price: "₹2,500 / Quintal", verified: true },
  { name: "Vidarbha Fresh Foods", crop: "Onion", qty: "300 Quintals", location: "Amravati", price: "₹2,150 / Quintal", verified: true },
  { name: "Sahyadri Textiles Co-op", crop: "Cotton", qty: "800 Quintals", location: "Pune", price: "₹7,150 / Quintal", verified: false },
];

const BENEFITS = [
  { icon: LineChartIcon, title: "Better Price Discovery", body: "Real-time and historical prices, side by side, before you commit to a sale." },
  { icon: MapPin, title: "Wider Market Reach", body: "Look beyond the nearest mandi to buyers across regions." },
  { icon: ShieldCheck, title: "Transparent Buyer Offers", body: "Verified buyer profiles with clear quantity, price, and location." },
  { icon: BarChart3, title: "Data-Driven Decisions", body: "Trends and comparisons that turn scattered numbers into a clear picture." },
  { icon: Layers3, title: "Reduced Dependency on Intermediaries", body: "Reach buyers directly and keep more of what your produce is worth." },
  { icon: Handshake, title: "Improved Market Confidence", body: "Sell knowing where your price stands against the wider market." },
];

const JOURNEY = ["Register", "List Produce", "Check Prices", "Find Buyers", "Compare Offers", "Sell"];

const AI_CARDS = [
  { icon: LineChartIcon, title: "Market Price Prediction", body: "Short-term price outlooks built from historical mandi data, planned for upcoming release." },
  { icon: TrendingUp, title: "Demand Trend Analysis", body: "Surfaces which crops are seeing rising buyer interest, region by region." },
  { icon: Sparkles, title: "Crop Price Forecasting", body: "Forecasting models trained on seasonal price patterns to guide selling timing." },
  { icon: Target, title: "Farmer-Buyer Matching", body: "Matches listed produce with buyer requirements by crop, quantity, and location." },
  { icon: Brain, title: "Market Opportunity Recommendations", body: "Highlights markets worth a closer look, based on current price spreads." },
];

const STATS = [
  { value: 10000, suffix: "+", label: "Farmers Connected" },
  { value: 2500, suffix: "+", label: "Buyers" },
  { value: 500, suffix: "+", label: "Markets" },
  { value: 50, suffix: "Cr+", label: "Produce Value" },
];

const TRUST = [
  { icon: Sprout, title: "Farmer First", body: "Every feature starts with what makes a farmer's selling decision easier." },
  { icon: Database, title: "Data Driven", body: "Prices and trends drawn from real mandi records, not guesswork." },
  { icon: UsersRound, title: "Transparent Connections", body: "Clear buyer details, upfront, before any conversation begins." },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function useOnScreen(ref: RefObject<Element | null>, threshold = 0.35) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return visible;
}

interface CounterProps {
  target: number;
  suffix: string;
  active: boolean;
}

function Counter({ target, suffix, active }: CounterProps) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let frame: number | null = null;
    const duration = 1400;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [active, target]);
  return (
    <span className="stat-num">
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export const LandingPage = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [activeCrop, setActiveCrop] = useState(CROPS[0]);
  const [market, setMarket] = useState(MARKETS[0]);
  const [query, setQuery] = useState("");

  const statsRef = useRef<HTMLElement | null>(null);
  const statsVisible = useOnScreen(statsRef, 0.3);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredCrops = CROPS.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleNavClick = useCallback((e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const chartData = activeCrop.trend.map((v, i) => ({ i, price: v }));

  return (
    <div className="fml-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700;800&display=swap');

        .fml-root {
          --deep: #163326;
          --deep-2: #0f2419;
          --green: #4c8c5b;
          --green-soft: #7bab7f;
          --sage: #e7ede1;
          --cream: #faf8f2;
          --paper: #fffdf8;
          --gold: #c69a3d;
          --gold-soft: #e7cd8f;
          --ink: #1b2119;
          --ink-soft: #566053;
          --line: #ddd6c3;
          --radius-lg: 28px;
          --radius-md: 18px;
          --radius-sm: 12px;
          font-family: 'Manrope', sans-serif;
          color: var(--ink);
          background: var(--cream);
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }
        .fml-root * { box-sizing: border-box; }
        .fml-root h1, .fml-root h2, .fml-root h3, .fml-root .serif {
          font-family: 'Fraunces', serif;
          letter-spacing: -0.01em;
        }
        .fml-root a { text-decoration: none; color: inherit; }
        .fml-root button { font-family: inherit; cursor: pointer; }
        .wrap { max-width: 1180px; margin: 0 auto; padding: 0 28px; }
        @media (max-width: 640px) { .wrap { padding: 0 20px; } }

        /* ---------- Navbar ---------- */
        .navbar {
          position: sticky; top: 0; z-index: 50;
          background: rgba(250, 248, 242, 0.7);
          border-bottom: 1px solid transparent;
          transition: background .3s ease, border-color .3s ease, box-shadow .3s ease;
        }
        .navbar.scrolled {
          background: rgba(250, 248, 242, 0.86);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--line);
          box-shadow: 0 8px 24px -20px rgba(22, 51, 38, 0.35);
        }
        .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 76px; }
        .brand { display: flex; align-items: center; gap: 10px; font-family: 'Fraunces', serif; font-weight: 600; font-size: 1.18rem; color: var(--deep); }
        .brand-mark {
          width: 38px; height: 38px; border-radius: 11px;
          background: linear-gradient(155deg, var(--green) 0%, var(--deep) 100%);
          display: flex; align-items: center; justify-content: center; color: var(--cream);
          flex-shrink: 0;
        }
        .nav-links { display: flex; align-items: center; gap: 34px; }
        .nav-links a { font-size: 0.95rem; color: var(--ink-soft); font-weight: 500; position: relative; padding: 4px 0; transition: color .2s ease; }
        .nav-links a:hover { color: var(--deep); }
        .nav-links a::after {
          content: ""; position: absolute; left: 0; bottom: -2px; height: 2px; width: 0%;
          background: var(--gold); transition: width .25s ease;
        }
        .nav-links a:hover::after { width: 100%; }
        .nav-actions { display: flex; align-items: center; gap: 18px; }
        .link-btn { font-size: 0.92rem; font-weight: 600; color: var(--deep); }
        .btn-primary {
          background: var(--deep); color: var(--cream); font-weight: 600; font-size: 0.92rem;
          padding: 11px 22px; border-radius: 999px; border: none;
          transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
          box-shadow: 0 10px 24px -12px rgba(22, 51, 38, 0.55);
        }
        .btn-primary:hover { transform: translateY(-2px); background: var(--deep-2); box-shadow: 0 14px 28px -12px rgba(22, 51, 38, 0.6); }
        .btn-secondary {
          background: transparent; color: var(--deep); font-weight: 600; font-size: 0.92rem;
          padding: 11px 22px; border-radius: 999px; border: 1.5px solid var(--deep);
          transition: background .2s ease, color .2s ease;
        }
        .btn-secondary:hover { background: var(--deep); color: var(--cream); }
        .btn-gold {
          background: var(--gold); color: var(--deep-2); font-weight: 700; font-size: 0.92rem;
          padding: 11px 22px; border-radius: 999px; border: none;
          transition: transform .2s ease, box-shadow .2s ease;
          box-shadow: 0 10px 24px -12px rgba(198, 154, 61, 0.6);
        }
        .btn-gold:hover { transform: translateY(-2px); }
        .hamburger { display: none; background: none; border: none; color: var(--deep); padding: 6px; }
        .mobile-menu {
          display: none; flex-direction: column; gap: 4px; padding: 10px 0 22px;
          border-top: 1px solid var(--line);
        }
        .mobile-menu a, .mobile-menu .link-btn { padding: 12px 4px; font-weight: 600; color: var(--deep); border-bottom: 1px solid var(--line); }
        .mobile-menu .btn-primary { margin-top: 10px; text-align: center; }

        @media (max-width: 900px) {
          .nav-links, .nav-actions { display: none; }
          .hamburger { display: block; }
          .mobile-menu.open { display: flex; }
        }

        /* ---------- Hero ---------- */
        .hero { position: relative; padding: 84px 0 96px; overflow: hidden; }
        .hero::before {
          content: ""; position: absolute; inset: 0; z-index: -1;
          background:
            radial-gradient(720px 420px at 88% 8%, rgba(198,154,61,0.14), transparent 60%),
            radial-gradient(900px 600px at -10% 30%, rgba(76,140,91,0.14), transparent 55%);
        }
        .hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 56px; align-items: center; }
        @media (max-width: 980px) { .hero-grid { grid-template-columns: 1fr; gap: 48px; } }
        .eyebrow-tag {
          display: inline-flex; align-items: center; gap: 8px;
          background: var(--sage); color: var(--deep); font-weight: 600; font-size: 0.82rem;
          padding: 7px 16px; border-radius: 999px; margin-bottom: 22px;
          border: 1px solid rgba(76,140,91,0.25);
        }
        .hero h1 {
          font-size: clamp(2.5rem, 4.6vw, 3.6rem); font-weight: 600; line-height: 1.08;
          color: var(--deep-2); margin: 0 0 22px;
        }
        .hero p.sub {
          font-size: 1.12rem; line-height: 1.6; color: var(--ink-soft); max-width: 520px; margin: 0 0 34px;
        }
        .hero-cta-row { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 30px; }
        .hero-cta-row button { display: inline-flex; align-items: center; gap: 8px; }
        .trust-line {
          display: flex; align-items: center; gap: 10px; font-size: 0.92rem; color: var(--ink-soft);
          padding-top: 22px; border-top: 1px solid var(--line); max-width: 520px;
        }
        .trust-line svg { color: var(--green); flex-shrink: 0; }

        /* Hero visual */
        .hero-visual { position: relative; height: 480px; }
        .hv-field {
          position: absolute; inset: 6% 4% 8% 4%; border-radius: var(--radius-lg);
          background: linear-gradient(160deg, var(--deep) 0%, #234a35 55%, var(--green) 130%);
          overflow: hidden;
          box-shadow: 0 40px 60px -30px rgba(15, 36, 25, 0.55);
        }
        .hv-field::after {
          content: ""; position: absolute; inset: 0;
          background: repeating-linear-gradient(115deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 34px);
        }
        .hv-sun {
          position: absolute; top: 10%; right: 12%; width: 86px; height: 86px; border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, var(--gold-soft), var(--gold) 70%);
          box-shadow: 0 0 50px 6px rgba(198,154,61,0.45);
        }
        .hv-rows { position: absolute; left: 8%; right: 8%; bottom: 8%; height: 46%; }
        .hv-row { position: absolute; bottom: 0; width: 8px; background: rgba(122, 180, 122, 0.5); border-radius: 4px 4px 0 0; }

        .float-card {
          position: absolute; background: var(--paper); border-radius: var(--radius-sm);
          box-shadow: 0 24px 40px -18px rgba(15,36,25,0.35); padding: 14px 16px;
          border: 1px solid rgba(255,255,255,0.6);
        }
        .fc-price { top: 6%; left: -4%; display: flex; align-items: center; gap: 10px; animation: float1 6s ease-in-out infinite; }
        .fc-price .ic { width: 36px; height: 36px; border-radius: 10px; background: var(--sage); display: flex; align-items: center; justify-content: center; color: var(--deep); }
        .fc-price .lbl { font-size: 0.72rem; color: var(--ink-soft); font-weight: 600; }
        .fc-price .val { font-family: 'Fraunces', serif; font-size: 1.05rem; color: var(--deep-2); font-weight: 600; }
        .fc-price .val .up { color: #3f7d4b; font-size: 0.78rem; font-weight: 700; margin-left: 6px; }

        .fc-buyer { bottom: 20%; left: -6%; width: 190px; animation: float2 7s ease-in-out infinite; }
        .fc-buyer .row { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; font-weight: 600; color: var(--deep-2); margin-bottom: 6px; }
        .fc-buyer .badge { display: inline-flex; align-items: center; gap: 4px; font-size: 0.68rem; color: #3f7d4b; font-weight: 700; }

        .fc-graph { top: 44%; right: -8%; width: 172px; animation: float3 6.5s ease-in-out infinite; }
        .fc-graph svg { display: block; }

        .fc-loc { bottom: 6%; right: 4%; display: flex; align-items: center; gap: 8px; font-size: 0.78rem; font-weight: 600; color: var(--deep-2); animation: float1 6.4s ease-in-out infinite reverse; }

        @keyframes float1 { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes float2 { 0%,100% { transform: translateY(0); } 50% { transform: translateY(10px); } }
        @keyframes float3 { 0%,100% { transform: translateY(-6px); } 50% { transform: translateY(8px); } }

        @media (max-width: 980px) {
          .hero-visual { height: 380px; }
          .fc-price, .fc-buyer, .fc-graph, .fc-loc { transform: none !important; }
        }
        @media (max-width: 560px) {
          .float-card { padding: 10px 12px; }
          .fc-buyer { width: 160px; }
          .fc-graph { width: 140px; }
        }

        /* ---------- Section shells ---------- */
        section { padding: 92px 0; }
        .section-head { max-width: 640px; margin-bottom: 52px; }
        .section-head.center { margin-left: auto; margin-right: auto; text-align: center; }
        .section-head h2 { font-size: clamp(1.9rem, 3.2vw, 2.5rem); font-weight: 600; color: var(--deep-2); line-height: 1.18; margin: 0 0 14px; }
        .section-head p { color: var(--ink-soft); font-size: 1.04rem; line-height: 1.6; }

        .band-sage { background: var(--sage); }
        .band-paper { background: var(--paper); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }

        /* ---------- Problem cards ---------- */
        .problem-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
        @media (max-width: 980px) { .problem-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 600px) { .problem-grid { grid-template-columns: 1fr; } }
        .problem-card {
          background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius-md);
          padding: 28px 24px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }
        .problem-card:hover { transform: translateY(-6px); box-shadow: 0 26px 40px -26px rgba(22,51,38,0.3); border-color: rgba(76,140,91,0.35); }
        .problem-card .ic {
          width: 46px; height: 46px; border-radius: 13px; background: var(--sage); color: var(--deep);
          display: flex; align-items: center; justify-content: center; margin-bottom: 18px;
        }
        .problem-card h3 { font-size: 1.08rem; font-weight: 600; margin: 0 0 8px; color: var(--deep-2); }
        .problem-card p { font-size: 0.92rem; color: var(--ink-soft); line-height: 1.55; margin: 0; }

        /* ---------- Solution steps ---------- */
        .steps-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; position: relative; }
        @media (max-width: 900px) { .steps-row { grid-template-columns: repeat(2, 1fr); gap: 28px 20px; } }
        @media (max-width: 560px) { .steps-row { grid-template-columns: 1fr; gap: 28px; } }
        .step-item { position: relative; padding: 0 20px 0 0; }
        .step-item:not(:last-child)::after {
          content: ""; position: absolute; top: 26px; right: -6px; width: calc(100% - 20px); height: 1px;
          background: repeating-linear-gradient(90deg, var(--line) 0 6px, transparent 6px 11px);
        }
        @media (max-width: 900px) { .step-item:not(:last-child)::after { display: none; } }
        .step-num { font-family: 'Fraunces', serif; font-size: 0.85rem; color: var(--gold); font-weight: 700; margin-bottom: 14px; }
        .step-item .ic { width: 48px; height: 48px; border-radius: 14px; background: var(--deep); color: var(--cream); display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
        .step-item h3 { font-size: 1.06rem; font-weight: 600; color: var(--deep-2); margin: 0 0 8px; }
        .step-item p { font-size: 0.9rem; color: var(--ink-soft); line-height: 1.55; margin: 0; max-width: 220px; }

        /* ---------- Market dashboard ---------- */
        .dash-shell {
          background: var(--deep-2); border-radius: var(--radius-lg); padding: 40px;
          box-shadow: 0 40px 70px -35px rgba(15,36,25,0.6);
        }
        @media (max-width: 640px) { .dash-shell { padding: 26px 20px; } }
        .dash-top { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between; margin-bottom: 28px; }
        .dash-top h3 { color: var(--cream); font-size: 1.1rem; font-weight: 600; margin: 0; }
        .dash-controls { display: flex; gap: 10px; flex-wrap: wrap; }
        .dash-search, .dash-select {
          background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14); border-radius: 999px;
          padding: 9px 16px; color: var(--cream); font-size: 0.86rem; display: flex; align-items: center; gap: 8px;
        }
        .dash-search input, .dash-select select { background: transparent; border: none; color: var(--cream); font-size: 0.86rem; outline: none; font-family: inherit; }
        .dash-search input::placeholder { color: rgba(250,248,242,0.5); }
        .dash-select select option { color: var(--ink); }

        .price-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 28px; }
        @media (max-width: 900px) { .price-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px) { .price-grid { grid-template-columns: 1fr; } }
        .price-card {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: var(--radius-sm);
          padding: 18px; cursor: pointer; transition: background .2s ease, border-color .2s ease, transform .2s ease;
        }
        .price-card:hover { transform: translateY(-3px); background: rgba(255,255,255,0.08); }
        .price-card.active { border-color: var(--gold); background: rgba(198,154,61,0.12); }
        .price-card .name { color: var(--cream); font-weight: 600; font-size: 0.95rem; margin-bottom: 4px; }
        .price-card .amt { font-family: 'Fraunces', serif; color: var(--cream); font-size: 1.28rem; font-weight: 600; }
        .price-card .unit { color: rgba(250,248,242,0.55); font-size: 0.78rem; }
        .price-card .chg { display: inline-flex; align-items: center; gap: 4px; font-size: 0.8rem; font-weight: 700; margin-top: 8px; }
        .chg.up { color: #7fd394; }
        .chg.down { color: #e59a8a; }

        .dash-bottom { display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px; }
        @media (max-width: 800px) { .dash-bottom { grid-template-columns: 1fr; } }
        .chart-box { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: var(--radius-sm); padding: 20px 20px 6px; }
        .chart-box .chart-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }
        .chart-box .chart-head span { color: var(--cream); font-weight: 600; font-size: 0.94rem; }
        .stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .stat-box { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: var(--radius-sm); padding: 18px; text-align: center; }
        .stat-box .lbl { color: rgba(250,248,242,0.55); font-size: 0.76rem; margin-bottom: 8px; }
        .stat-box .num { font-family: 'Fraunces', serif; color: var(--cream); font-size: 1.15rem; font-weight: 600; }
        .dash-cta { margin-top: 26px; display: flex; justify-content: flex-end; }

        /* ---------- Buyer cards ---------- */
        .buyer-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        @media (max-width: 900px) { .buyer-grid { grid-template-columns: 1fr; max-width: 460px; margin: 0 auto; } }
        .buyer-card {
          background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius-md);
          padding: 26px; transition: transform .25s ease, box-shadow .25s ease;
        }
        .buyer-card:hover { transform: translateY(-6px); box-shadow: 0 26px 42px -26px rgba(22,51,38,0.32); }
        .buyer-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; }
        .buyer-top h3 { font-size: 1.06rem; font-weight: 600; color: var(--deep-2); margin: 0 0 6px; }
        .verified-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 0.72rem; font-weight: 700; color: #3f7d4b; background: #e7f3e6; padding: 4px 10px; border-radius: 999px; }
        .unverified-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 0.72rem; font-weight: 700; color: var(--ink-soft); background: var(--sage); padding: 4px 10px; border-radius: 999px; }
        .buyer-detail { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; color: var(--ink-soft); margin-bottom: 10px; }
        .buyer-detail svg { color: var(--green); flex-shrink: 0; }
        .buyer-price { font-family: 'Fraunces', serif; font-size: 1.1rem; color: var(--deep-2); font-weight: 600; margin: 14px 0 18px; }
        .buyer-card .btn-secondary { width: 100%; justify-content: center; display: flex; }

        /* ---------- Benefits ---------- */
        .benefit-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px 28px; }
        @media (max-width: 900px) { .benefit-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .benefit-grid { grid-template-columns: 1fr; } }
        .benefit-item { display: flex; gap: 16px; align-items: flex-start; }
        .benefit-item .ic { width: 42px; height: 42px; border-radius: 12px; background: var(--deep); color: var(--cream); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .benefit-item h3 { font-size: 1rem; font-weight: 600; color: var(--deep-2); margin: 2px 0 6px; }
        .benefit-item p { font-size: 0.89rem; color: var(--ink-soft); line-height: 1.5; margin: 0; }

        /* ---------- Journey timeline ---------- */
        .journey-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; overflow-x: auto; padding-bottom: 6px; }
        .journey-step { display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 108px; text-align: center; }
        .journey-dot { width: 46px; height: 46px; border-radius: 50%; background: var(--paper); border: 2px solid var(--green); display: flex; align-items: center; justify-content: center; font-family: 'Fraunces', serif; font-weight: 700; color: var(--deep); }
        .journey-step span.lbl { font-size: 0.84rem; font-weight: 600; color: var(--ink-soft); }
        .journey-line { flex: 1; height: 2px; background: repeating-linear-gradient(90deg, var(--green-soft) 0 8px, transparent 8px 14px); min-width: 20px; margin-top: -30px; }
        @media (max-width: 700px) { .journey-line { display: none; } .journey-row { flex-wrap: wrap; justify-content: center; } }

        /* ---------- AI section ---------- */
        .ai-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        @media (max-width: 900px) { .ai-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .ai-grid { grid-template-columns: 1fr; } }
        .ai-card { background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius-md); padding: 24px; transition: border-color .2s ease, transform .2s ease; }
        .ai-card:hover { transform: translateY(-4px); border-color: var(--gold-soft); }
        .ai-card .ic { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(150deg, var(--gold-soft), var(--gold)); color: var(--deep-2); display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
        .ai-card h3 { font-size: 0.98rem; font-weight: 600; color: var(--deep-2); margin: 0 0 8px; }
        .ai-card p { font-size: 0.87rem; color: var(--ink-soft); line-height: 1.5; margin: 0; }
        .ai-note { font-size: 0.82rem; color: var(--ink-soft); margin-top: 26px; font-style: italic; }

        /* ---------- Stats ---------- */
        .stats-section { background: linear-gradient(160deg, var(--deep-2) 0%, var(--deep) 100%); padding: 84px 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
        @media (max-width: 800px) { .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 36px 24px; } }
        .stat-tile { text-align: center; }
        .stat-num { font-family: 'Fraunces', serif; font-size: clamp(2.1rem, 3.6vw, 2.7rem); font-weight: 600; color: var(--gold-soft); display: block; }
        .stat-tile .lbl { color: rgba(250,248,242,0.75); font-size: 0.92rem; margin-top: 8px; }

        /* ---------- Trust ---------- */
        .trust-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        @media (max-width: 800px) { .trust-grid { grid-template-columns: 1fr; max-width: 420px; margin: 0 auto; } }
        .trust-card { text-align: center; padding: 34px 24px; border-radius: var(--radius-md); background: var(--sage); }
        .trust-card .ic { width: 52px; height: 52px; border-radius: 15px; background: var(--paper); color: var(--deep); display: flex; align-items: center; justify-content: center; margin: 0 auto 18px; }
        .trust-card h3 { font-size: 1.02rem; font-weight: 600; color: var(--deep-2); margin: 0 0 8px; }
        .trust-card p { font-size: 0.89rem; color: var(--ink-soft); line-height: 1.5; margin: 0; }

        /* ---------- Final CTA ---------- */
        .final-cta { position: relative; padding: 100px 0; overflow: hidden; }
        .final-cta::before {
          content: ""; position: absolute; inset: 0; z-index: -1;
          background:
            linear-gradient(155deg, rgba(15,36,25,0.92), rgba(22,51,38,0.86)),
            repeating-linear-gradient(120deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 40px);
        }
        .final-cta-inner { text-align: center; max-width: 620px; margin: 0 auto; }
        .final-cta h2 { color: var(--cream); font-size: clamp(1.9rem, 3.4vw, 2.5rem); font-weight: 600; margin: 0 0 16px; }
        .final-cta p { color: rgba(250,248,242,0.78); font-size: 1.04rem; line-height: 1.6; margin: 0 0 34px; }
        .final-cta-row { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

        /* ---------- Footer ---------- */
        footer { background: var(--deep-2); padding: 64px 0 28px; }
        .footer-top { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 40px; margin-bottom: 44px; }
        @media (max-width: 700px) { .footer-top { grid-template-columns: 1fr; gap: 32px; } }
        .footer-brand { display: flex; align-items: center; gap: 10px; font-family: 'Fraunces', serif; font-weight: 600; font-size: 1.1rem; color: var(--cream); margin-bottom: 14px; }
        footer p.tag { color: rgba(250,248,242,0.6); font-size: 0.9rem; line-height: 1.6; max-width: 320px; }
        .footer-col h4 { color: var(--cream); font-size: 0.88rem; font-weight: 700; margin: 0 0 16px; }
        .footer-col a { display: block; color: rgba(250,248,242,0.62); font-size: 0.9rem; margin-bottom: 12px; transition: color .2s ease; }
        .footer-col a:hover { color: var(--gold-soft); }
        .social-row { display: flex; gap: 12px; margin-top: 4px; }
        .social-row a { width: 38px; height: 38px; border-radius: 10px; background: rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; color: var(--cream); transition: background .2s ease; }
        .social-row a:hover { background: var(--green); }
        .footer-bottom { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 24px; text-align: center; color: rgba(250,248,242,0.5); font-size: 0.84rem; }

        @media (prefers-reduced-motion: reduce) {
          .float-card { animation: none !important; }
        }

        :focus-visible { outline: 2.5px solid var(--gold); outline-offset: 3px; }
      `}</style>

      {/* ---------------- Navbar ---------------- */}
      <header className={`navbar ${scrolled ? "scrolled" : ""}`} id="home">
        <div className="wrap nav-inner">
          <a href="#home" className="brand" onClick={(e) => handleNavClick(e, "#home")}>
            <span className="brand-mark"><Sprout size={20} /></span>
            Farmer Market Linkage
          </a>

          <nav className="nav-links">
            {NAV_LINKS.map((l) => (
              <a key={l.label} href={l.href} onClick={(e) => handleNavClick(e, l.href)}>{l.label}</a>
            ))}
          </nav>

          <div className="nav-actions">
            <select 
              className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer text-sm mr-2" 
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
              <option value="te">తెలుగు</option>
              <option value="pa">ਪੰਜਾਬੀ</option>
            </select>
            <button onClick={() => navigate('/login')} className="link-btn" style={{background: 'none', border: 'none'}}>{t('Sign In')}</button>
            <button onClick={() => navigate('/login')} className="btn-primary">{t('Get Started')}</button>
            
          </div>
          <button className="hamburger" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
        <div className={`wrap mobile-menu ${menuOpen ? "open" : ""}`}>
          {NAV_LINKS.map((l) => (
            <a key={l.label} href={l.href} onClick={(e) => handleNavClick(e, l.href)}>{l.label}</a>
          ))}
          <div className="py-3 border-b border-[#ddd6c3]">
            <select 
              className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer w-full text-base" 
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
            >
              <option value="en">Language: English</option>
              <option value="hi">Language: हिंदी</option>
              <option value="mr">Language: मराठी</option>
              <option value="te">Language: తెలుగు</option>
              <option value="pa">Language: ਪੰਜਾਬੀ</option>
            </select>
          </div>
          <button onClick={() => navigate('/login')} className="link-btn" style={{background: 'none', border: 'none', textAlign: 'left', padding: '12px 4px'}}>{t('Sign In')}</button>
          <button onClick={() => navigate('/login')} className="btn-primary">{t('Get Started')}</button>
        </div>
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow-tag"><Sprout size={15} /> AgriTech Market Platform</span>
            <h1>Connecting farmers to better markets.</h1>
            <p className="sub">
              Discover fair market prices, connect directly with buyers, and make smarter selling
              decisions with transparent market information.
            </p>
            <div className="hero-cta-row">
              <button className="btn-primary" onClick={() => navigate('/login')}>
                Explore Market Prices <ArrowRight size={16} />
              </button>
              <button className="btn-secondary" onClick={() => navigate('/login')}>
                Connect With Buyers <ArrowRight size={16} />
              </button>
            </div>
            <div className="trust-line">
              <ShieldCheck size={20} />
              Empowering farmers with better market access, transparent prices, and data-driven decisions.
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hv-field">
              <div className="hv-sun" />
              <div className="hv-rows">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="hv-row" style={{ left: `${i * 6.4}%`, height: `${30 + (i % 5) * 12}%` }} />
                ))}
              </div>
            </div>

            <div className="float-card fc-price">
              <span className="ic"><Wheat size={18} /></span>
              <div>
                <div className="lbl">Wheat · Nagpur</div>
                <div className="val">₹2,450 <span className="up">↑ 4.2%</span></div>
              </div>
            </div>

            <div className="float-card fc-buyer">
              <div className="row"><Handshake size={16} color="#4c8c5b" /> ABC Agro Traders</div>
              <div className="badge"><BadgeCheck size={13} /> Verified Buyer</div>
            </div>

            <div className="float-card fc-graph">
              <svg viewBox="0 0 140 56" width="100%" height="56">
                <polyline points="0,44 20,38 40,40 60,28 80,30 100,16 120,20 140,6"
                  fill="none" stroke="#4c8c5b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="140" cy="6" r="4" fill="#c69a3d" />
              </svg>
            </div>

            <div className="float-card fc-loc">
              <MapPin size={16} color="#4c8c5b" /> 500+ Markets Live
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Problem ---------------- */}
      <section id="problems">
        <div className="wrap">
          <div className="section-head">
            <h2>Farmers face challenges beyond the field.</h2>
            <p>The harvest is only half the work — selling it well is the other half, and it's often the harder one.</p>
          </div>
          <div className="problem-grid">
            {PROBLEMS.map((p) => (
              <div className="problem-card" key={p.title}>
                <span className="ic"><p.icon size={22} /></span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Solution ---------------- */}
      <section className="band-sage" id="about">
        <div className="wrap">
          <div className="section-head">
            <h2>One platform. Better market connections.</h2>
            <p>Farmer Market Linkage connects farmers with buyers while providing transparent market prices and useful market insights.</p>
          </div>
          <div className="steps-row">
            {STEPS.map((s) => (
              <div className="step-item" key={s.n}>
                <div className="step-num">{s.n}</div>
                <span className="ic"><s.icon size={20} /></span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Market Prices Dashboard ---------------- */}
      <section id="prices">
        <div className="wrap">
          <div className="section-head">
            <h2>Know the market. Know your price.</h2>
            <p>Live-style price cards, trend history, and market range — everything you need before you agree to a sale.</p>
          </div>

          <div className="dash-shell">
            <div className="dash-top">
              <h3>Today's Market Snapshot</h3>
              <div className="dash-controls">
                <div className="dash-search">
                  <Search size={15} color="rgba(250,248,242,0.6)" />
                  <input
                    placeholder="Search crop..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search crop"
                  />
                </div>
                <div className="dash-select">
                  <MapPin size={15} color="rgba(250,248,242,0.6)" />
                  <select value={market} onChange={(e) => setMarket(e.target.value)} aria-label="Select market">
                    {MARKETS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="price-grid">
              {filteredCrops.map((c) => (
                <div
                  key={c.name}
                  className={`price-card ${activeCrop.name === c.name ? "active" : ""}`}
                  onClick={() => setActiveCrop(c)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") setActiveCrop(c); }}
                >
                  <div className="name">{c.name}</div>
                  <div className="amt">₹{c.price.toLocaleString("en-IN")} <span className="unit">/{c.unit}</span></div>
                  <div className={`chg ${c.dir}`}>
                    {c.dir === "up" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {Math.abs(c.change)}%
                  </div>
                </div>
              ))}
              {filteredCrops.length === 0 && (
                <p style={{ color: "rgba(250,248,242,0.6)", fontSize: "0.9rem" }}>No crop matches "{query}".</p>
              )}
            </div>

            <div className="dash-bottom">
              <div className="chart-box">
                <div className="chart-head">
                  <span>{activeCrop.name} · 12-week trend · {market}</span>
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 6, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#c69a3d" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#c69a3d" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis dataKey="i" hide />
                    <YAxis tick={{ fill: "rgba(250,248,242,0.5)", fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                    <Tooltip
                      contentStyle={{ background: "#0f2419", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, fontSize: 12 }}
                      labelFormatter={() => activeCrop.name}
                      formatter={(v) => [`₹${v}`, "Price"]}
                    />
                    <Area type="monotone" dataKey="price" stroke="#c69a3d" strokeWidth={2.5} fill="url(#priceFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="stat-row" style={{ alignContent: "start" }}>
                <div className="stat-box">
                  <div className="lbl">Average</div>
                  <div className="num">₹{activeCrop.avg.toLocaleString("en-IN")}</div>
                </div>
                <div className="stat-box">
                  <div className="lbl">Minimum</div>
                  <div className="num">₹{activeCrop.min.toLocaleString("en-IN")}</div>
                </div>
                <div className="stat-box">
                  <div className="lbl">Maximum</div>
                  <div className="num">₹{activeCrop.max.toLocaleString("en-IN")}</div>
                </div>
              </div>
            </div>

            <div className="dash-cta">
              <button onClick={() => navigate('/login')} className="btn-gold">View Market Prices →</button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Buyers ---------------- */}
      <section className="band-paper" id="buyers">
        <div className="wrap">
          <div className="section-head">
            <h2>Connect directly with potential buyers.</h2>
            <p>Every listed buyer includes crop needs, quantity, and offered price, so you know exactly what's on the table.</p>
          </div>
          <div className="buyer-grid">
            {BUYERS.map((b) => (
              <div className="buyer-card" key={b.name}>
                <div className="buyer-top">
                  <h3>{b.name}</h3>
                  {b.verified
                    ? <span className="verified-badge"><BadgeCheck size={14} /> Verified</span>
                    : <span className="unverified-badge">Standard</span>}
                </div>
                <div className="buyer-detail"><Package size={15} /> Required: {b.qty}</div>
                <div className="buyer-detail"><MapPin size={15} /> {b.location}</div>
                <div className="buyer-price">{b.price}</div>
                <button onClick={() => navigate('/login')} className="btn-secondary">View Buyer</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Benefits ---------------- */}
      <section>
        <div className="wrap">
          <div className="section-head">
            <h2>Built to create better opportunities for farmers.</h2>
            <p>Every part of the platform is designed around one question: does this help a farmer sell better?</p>
          </div>
          <div className="benefit-grid">
            {BENEFITS.map((b) => (
              <div className="benefit-item" key={b.title}>
                <span className="ic"><b.icon size={19} /></span>
                <div>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- How It Works ---------------- */}
      <section className="band-sage" id="how-it-works">
        <div className="wrap">
          <div className="section-head center">
            <h2>How it works</h2>
            <p>Six steps from registering to closing a sale.</p>
          </div>
          <div className="journey-row">
            {JOURNEY.map((step, i) => (
              <React.Fragment key={step}>
                <div className="journey-step">
                  <div className="journey-dot">{i + 1}</div>
                  <span className="lbl">{step}</span>
                </div>
                {i < JOURNEY.length - 1 && <div className="journey-line" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- AI & Data Intelligence ---------------- */}
      <section>
        <div className="wrap">
          <div className="section-head">
            <h2>Smarter market decisions with data.</h2>
            <p>Data intelligence features designed to give farmers an edge — some live today, others planned as the platform grows.</p>
          </div>
          <div className="ai-grid">
            {AI_CARDS.map((c) => (
              <div className="ai-card" key={c.title}>
                <span className="ic"><c.icon size={20} /></span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
          <p className="ai-note">Features marked as forecasting or prediction are planned platform capabilities, built on historical mandi price data as it becomes available.</p>
        </div>
      </section>

      {/* ---------------- Stats ---------------- */}
      <section className="stats-section" ref={statsRef}>
        <div className="wrap">
          <div className="stats-grid">
            {STATS.map((s) => (
              <div className="stat-tile" key={s.label}>
                <Counter target={s.value} suffix={s.suffix} active={statsVisible} />
                <div className="lbl">{s.label}</div>
              </div>
            ))}
          </div>
          <p style={{ textAlign: "center", color: "rgba(250,248,242,0.45)", fontSize: "0.78rem", marginTop: "36px" }}>
            Demonstration figures shown for illustration.
          </p>
        </div>
      </section>

      {/* ---------------- Trust ---------------- */}
      <section>
        <div className="wrap">
          <div className="section-head center">
            <h2>A more transparent agricultural marketplace.</h2>
          </div>
          <div className="trust-grid">
            {TRUST.map((t) => (
              <div className="trust-card" key={t.title}>
                <span className="ic"><t.icon size={24} /></span>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Final CTA ---------------- */}
      <section className="final-cta">
        <div className="wrap final-cta-inner">
          <h2>Build a better connection to the market.</h2>
          <p>Discover better opportunities, understand market prices, and connect with buyers through one simple platform.</p>
          <div className="final-cta-row">
            <button onClick={() => navigate('/login')} className="btn-gold">Join as Farmer</button>
            <button onClick={() => navigate('/login')} className="btn-secondary" style={{ borderColor: "#faf8f2", color: "#faf8f2" }}>Join as Buyer</button>
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer>
        <div className="wrap">
          <div className="footer-top">
            <div>
              <div className="footer-brand">
                <span className="brand-mark"><Sprout size={18} /></span>
                Farmer Market Linkage
              </div>
              <p className="tag">Strengthening market linkages and price discovery for farmers through technology.</p>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <a href="#prices" onClick={(e) => handleNavClick(e, "#prices")}>Market Prices</a>
              <a href="#buyers" onClick={(e) => handleNavClick(e, "#buyers")}>Find Buyers</a>
              <a href="#how-it-works" onClick={(e) => handleNavClick(e, "#how-it-works")}>How It Works</a>
              <a href="#about" onClick={(e) => handleNavClick(e, "#about")}>About</a>
            </div>
            <div className="footer-col">
              <h4>Connect</h4>
              <a href="#contact">Contact</a>
              <a href="#privacy">Privacy Policy</a>
              <div className="social-row">
                <a href="#email" aria-label="Email"><Mail size={17} /></a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">© 2026 Farmer Market Linkage. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
