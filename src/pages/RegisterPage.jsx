import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Sprout, Store } from 'lucide-react';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function RegisterPage() {
  const [params] = useSearchParams();
  const { register } = useAuth();
  const { languages } = useLanguage();
  const navigate = useNavigate();

  const initialRole = params.get('role') === 'BUYER' ? 'BUYER' : 'FARMER';
  const [role, setRole] = useState(initialRole);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    mobile: '',
    email: '',
    password: '',
    preferred_language: 'en',
    // Farmer
    village: '',
    district: '',
    state: '',
    farming_experience: 0,
    main_crops: '',
    land_area_acres: '',
    // Buyer
    company_name: '',
    business_type: 'Wholesaler',
    business_address: '',
    preferred_crops: '',
    gst_number: '',
  });

  const update = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        full_name: form.full_name,
        mobile: form.mobile,
        email: form.email || undefined,
        password: form.password,
        role,
        preferred_language: form.preferred_language,
        village: form.village || undefined,
        district: form.district || undefined,
        state: form.state || undefined,
        farming_experience: Number(form.farming_experience || 0),
        main_crops: form.main_crops,
        land_area_acres: form.land_area_acres ? Number(form.land_area_acres) : undefined,
        company_name: form.company_name || undefined,
        business_type: form.business_type,
        business_address: form.business_address || undefined,
        preferred_crops: form.preferred_crops,
        gst_number: form.gst_number || undefined,
      };
      const user = await register(payload);
      toast.success(
        role === 'FARMER'
          ? 'Welcome! Your FREE Farmer account is active.'
          : 'Buyer account created! Verification is pending admin review.'
      );
      navigate(user.role === 'FARMER' ? '/farmer/dashboard' : '/buyer/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed. Please check all fields.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="card overflow-hidden p-6 sm:p-8">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-slate-900">Create Your Account</h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Choose your role below. Farmer accounts are <strong>always 100% FREE</strong>.
            </p>
          </div>

          {/* Role Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('FARMER')}
              className={`flex flex-col items-center rounded-2xl border-2 p-4 transition ${
                role === 'FARMER'
                  ? 'border-[#16834A] bg-[#F2FAF4] text-[#105C36]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Sprout className="h-7 w-7" />
              <span className="mt-2 text-sm font-extrabold">I am a Farmer</span>
              <span className="mt-0.5 text-[11px] font-semibold text-[#16834A]">FREE Forever • Zero Fees</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('BUYER')}
              className={`flex flex-col items-center rounded-2xl border-2 p-4 transition ${
                role === 'BUYER'
                  ? 'border-[#16834A] bg-[#F2FAF4] text-[#105C36]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Store className="h-7 w-7" />
              <span className="mt-2 text-sm font-extrabold">I am a Buyer</span>
              <span className="mt-0.5 text-[11px] text-slate-500">Wholesaler, Retailer, Exporter</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-field">
                  {role === 'BUYER' ? 'Full Name / Contact Person *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => update('full_name', e.target.value)}
                  className="input-field"
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label className="label-field">Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={form.mobile}
                  onChange={(e) => update('mobile', e.target.value)}
                  className="input-field"
                  placeholder="10-digit mobile number"
                />
              </div>
              <div>
                <label className="label-field">
                  Email Address {role === 'BUYER' ? '*' : '(Optional)'}
                </label>
                <input
                  type="email"
                  required={role === 'BUYER'}
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  className="input-field"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="label-field">Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  className="input-field"
                  placeholder="Minimum 6 characters"
                />
              </div>
            </div>

            {role === 'FARMER' ? (
              <div className="grid gap-4 rounded-2xl border border-emerald-100 bg-[#F7FAF7] p-4 sm:grid-cols-2">
                <div>
                  <label className="label-field">Village *</label>
                  <input required value={form.village} onChange={(e) => update('village', e.target.value)} className="input-field" placeholder="Village name" />
                </div>
                <div>
                  <label className="label-field">District *</label>
                  <input required value={form.district} onChange={(e) => update('district', e.target.value)} className="input-field" placeholder="District" />
                </div>
                <div>
                  <label className="label-field">State *</label>
                  <input required value={form.state} onChange={(e) => update('state', e.target.value)} className="input-field" placeholder="State" />
                </div>
                <div>
                  <label className="label-field">Preferred Language</label>
                  <select value={form.preferred_language} onChange={(e) => update('preferred_language', e.target.value)} className="input-field">
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>{l.native} ({l.name})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-field">Farming Experience (Years)</label>
                  <input type="number" min="0" value={form.farming_experience} onChange={(e) => update('farming_experience', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="label-field">Main Crops *</label>
                  <input required value={form.main_crops} onChange={(e) => update('main_crops', e.target.value)} className="input-field" placeholder="e.g. Wheat, Rice, Cotton" />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-[#105C36]">
                  <CheckCircle2 className="h-4 w-4 text-[#16834A]" />
                  Complete your profile now to automatically earn +100 Welcome Reward Points!
                </div>
              </div>
            ) : (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
                <div>
                  <label className="label-field">Company / Business Name *</label>
                  <input required value={form.company_name} onChange={(e) => update('company_name', e.target.value)} className="input-field" placeholder="Business name" />
                </div>
                <div>
                  <label className="label-field">Business Type *</label>
                  <select value={form.business_type} onChange={(e) => update('business_type', e.target.value)} className="input-field">
                    <option>Wholesaler</option>
                    <option>Retailer</option>
                    <option>Exporter</option>
                    <option>Processor</option>
                    <option>Agricultural Company</option>
                    <option>Consumer</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="label-field">Business Address *</label>
                  <input required value={form.business_address} onChange={(e) => update('business_address', e.target.value)} className="input-field" placeholder="Full market yard / business address" />
                </div>
                <div>
                  <label className="label-field">Preferred Crops</label>
                  <input value={form.preferred_crops} onChange={(e) => update('preferred_crops', e.target.value)} className="input-field" placeholder="e.g. Tomato, Onion, Wheat" />
                </div>
                <div>
                  <label className="label-field">GST Number (Optional)</label>
                  <input value={form.gst_number} onChange={(e) => update('gst_number', e.target.value)} className="input-field" placeholder="Optional GSTIN" />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {role === 'FARMER' ? 'Register Free as Farmer' : 'Register as Buyer'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#16834A] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
