import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-900/10 bg-[#0D4A2B] text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Sprout className="h-5 w-5 text-emerald-200" />
            </div>
            <span className="text-lg font-extrabold text-white">AgriConnect AI</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-emerald-100/80">
            Grow More. Earn More. Trade Directly. Empowering farmers with transparent competitive bidding, AI market intelligence, and zero registration fees.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-200">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/80">
            <li><Link to="/marketplace" className="hover:text-white">Crop Marketplace</Link></li>
            <li><Link to="/market-intelligence" className="hover:text-white">Market Intelligence</Link></li>
            <li><Link to="/equipment" className="hover:text-white">Equipment Store</Link></li>
            <li><Link to="/register" className="hover:text-white">Farmer Free Registration</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-200">Portals</h4>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/80">
            <li><Link to="/farmer/dashboard" className="hover:text-white">Farmer Dashboard</Link></li>
            <li><Link to="/buyer/dashboard" className="hover:text-white">Buyer Dashboard</Link></li>
            <li><Link to="/buyer/wallet" className="hover:text-white">Buyer Sandbox Wallet</Link></li>
            <li><Link to="/admin/dashboard" className="hover:text-white">Admin Console</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-200">Contact (Demo)</h4>
          <ul className="mt-3 space-y-2.5 text-sm text-emerald-100/80">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-emerald-300" /> support@agriconnect.local</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-300" /> +91 1800-000-AGRI (Demo)</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-300" /> Bengaluru & New Delhi, India</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#08331E]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-emerald-200/75 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} AgriConnect AI. Local prototype for demonstration.</p>
          <p>Demo mode: Simulated wallet, dev OTP, sample market prices & fallback AI active.</p>
        </div>
      </div>
    </footer>
  );
}
