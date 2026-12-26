import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  CheckCircle2,
  Gavel,
  Globe,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function LandingPage() {
  const { t } = useLanguage();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api
      .get('/api/products', { params: { page: 1, page_size: 4, sort: 'highest_bid' } })
      .then(({ data }) => setFeatured(data.items || []))
      .catch(() => {});
  }, []);

  const features = [
    { icon: Gavel, title: 'Live Stock-Style Bidding', desc: 'Real-time competitive bids broadcast instantly with Socket.IO so farmers always get the strongest offer.' },
    { icon: Bot, title: 'AI Agricultural Assistant', desc: 'Voice-ready multilingual chatbot grounded in platform listings, market history, and reward offers.' },
    { icon: BarChart3, title: 'Market Intelligence & ML', desc: 'Compare historical mandi rates and explore scikit-learn statistical price range forecasts.' },
    { icon: Globe, title: '22 Indian Languages', desc: 'Localization architecture designed for all constitutionally scheduled Indian languages with Web Speech support.' },
    { icon: Award, title: 'Farmer Loyalty Rewards', desc: 'Earn free points on profiles, listings, and sales. Redeem for discounts on seeds, sprayers, and tools.' },
    { icon: Wallet, title: 'Buyer Prepaid Wallet', desc: 'Simulated sandbox wallet for buyers with receipts, low-balance alerts, and atomic ledger integrity.' },
  ];

  const steps = [
    { num: '01', title: 'Register Free', desc: 'Farmers join 100% free forever. Buyers register and get verified by admins.' },
    { num: '02', title: 'List or Discover Produce', desc: 'Upload crop photos, quality grade, harvest date, expected and minimum price.' },
    { num: '03', title: 'Compete in Live Bids', desc: 'Verified buyers place real-time rising bids. Farmers compare every offer transparently.' },
    { num: '04', title: 'Close & Earn Rewards', desc: 'Farmer accepts the best bid, records a transaction, and receives loyalty reward points.' },
  ];

  const testimonials = [
    {
      name: 'Ramesh Kumar (Sample)',
      role: 'Wheat & Basmati Farmer, Ludhiana',
      quote: 'Seeing three buyers compete live for my Pusa 1121 harvest helped me earn far better rates without paying any middleman commission.',
    },
    {
      name: 'Priya Sharma (Sample)',
      role: 'Wholesaler, Navi Mumbai',
      quote: 'AgriConnect gives our procurement team verified crop quality details, clean digital receipts, and direct access to farm-gate lots.',
    },
    {
      name: 'Lakshmi Devi (Sample)',
      role: 'Organic Vegetable Grower, Bengaluru',
      quote: 'The voice button and regional language interface make checking live bids and market trends simple right from the field.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-farm.jpg"
            alt="Lush green Indian farmland at golden sunrise"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08331E]/90 via-[#105C36]/75 to-[#08331E]/40" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-white/10 px-4 py-1.5 text-xs font-bold text-emerald-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {t('farmerFreeBadge')} • Direct Farm-to-Market Bidding
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t('tagline')}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              {t('heroSubtitle')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#105C36] shadow-lg transition hover:bg-emerald-50"
              >
                {t('getStarted')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                {t('exploreMarketplace')}
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/20 pt-6 text-white">
              <div>
                <p className="text-2xl font-extrabold">₹0</p>
                <p className="text-xs text-emerald-100/80">Farmer Registration Fee</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold">22+</p>
                <p className="text-xs text-emerald-100/80">Indian Languages Ready</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold">Live</p>
                <p className="text-xs text-emerald-100/80">Real-Time Socket Bids</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#16834A]">Simple 4-Step Flow</p>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">{t('howItWorks')}</h2>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.num} className="card p-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2FAF4] text-lg font-extrabold text-[#16834A]">
                {s.num}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Marketplace Preview */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge bg-amber-100 text-amber-800">{t('demoDataBadge')}</span>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Live Marketplace Preview</h2>
              <p className="mt-1 text-sm text-slate-600">
                Real database listings accepting live competitive bids right now.
              </p>
            </div>
            <Link to="/marketplace" className="btn-secondary">
              View All Crops <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#16834A]">Platform Capabilities</p>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            Built for Modern Indian Agriculture
          </h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-hover p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#16834A] to-[#105C36] text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Farmer vs Buyer Benefits */}
      <section className="bg-emerald-950 py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-emerald-700/50 bg-emerald-900/50 p-8">
            <span className="badge bg-emerald-400/20 text-emerald-200">For Farmers — 100% Free</span>
            <h3 className="mt-3 text-2xl font-extrabold">Higher Realizations. Zero Subscriptions.</h3>
            <ul className="mt-5 space-y-3 text-sm text-emerald-100">
              {[
                'Always free registration and listing — zero commission traps.',
                'Set your own expected and minimum acceptable price floor.',
                'Compare competitive offers side-by-side and choose the winner.',
                'Earn loyalty reward points for discounts on seeds, sprayers & kits.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link to="/register?role=FARMER" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#105C36] hover:bg-emerald-50">
              Join as Farmer Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl border border-emerald-700/50 bg-white/5 p-8">
            <span className="badge bg-amber-300/20 text-amber-200">For Buyers & Agribusiness</span>
            <h3 className="mt-3 text-2xl font-extrabold">Direct Farm-Gate Sourcing at Scale.</h3>
            <ul className="mt-5 space-y-3 text-sm text-emerald-100">
              {[
                'Filter crops by state, district, quality grade, harvest date & quantity.',
                'Transparent real-time auction room with complete bid history.',
                'Admin-verified buyer trust badges boost farmer confidence.',
                'Prepaid simulated wallet with digital receipts and transaction logs.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link to="/register?role=BUYER" className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-300/50 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10">
              Register as Buyer <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* AI Assistant Promo */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="card flex flex-col items-center justify-between gap-8 overflow-hidden bg-gradient-to-br from-[#F2FAF4] to-white p-8 lg:flex-row lg:p-12">
          <div className="max-w-xl">
            <span className="badge bg-[#16834A]/15 text-[#105C36]">
              <Bot className="h-3.5 w-3.5" /> Meet AgriConnect AI Assistant
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
              Voice-Enabled Farming & Trading Guidance
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Tap the microphone or chat widget in the bottom-right corner anytime to ask how to list crops, understand bidding rules, check historical sample crop prices, or redeem reward discounts.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/market-intelligence" className="btn-primary">
                <TrendingUp className="h-4 w-4" /> Explore Market Intelligence
              </Link>
              <Link to="/equipment" className="btn-secondary">
                <ShoppingBag className="h-4 w-4" /> Visit Equipment Store
              </Link>
            </div>
          </div>
          <div className="grid w-full max-w-sm gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold text-[#16834A]">Sample Question</p>
              <p className="mt-1 text-sm font-medium text-slate-800">“What is the recent historical wheat price trend?”</p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-[#16834A] p-4 text-white shadow-md">
              <p className="text-xs font-bold text-emerald-100">AgriConnect AI (Estimate)</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-50">
                Sample historical modal price averages ~₹2,520/quintal. See Market Intelligence for our 14-day scikit-learn forecast range!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="badge bg-amber-100 text-amber-800">Sample Demonstration Testimonials</span>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Trusted by Farmers & Buyers</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((tm) => (
              <div key={tm.name} className="card p-6">
                <Users className="h-6 w-6 text-[#16834A]" />
                <p className="mt-4 text-sm italic leading-relaxed text-slate-700">“{tm.quote}”</p>
                <div className="mt-5 border-t border-slate-100 pt-3">
                  <p className="text-sm font-bold text-slate-900">{tm.name}</p>
                  <p className="text-xs text-slate-500">{tm.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
