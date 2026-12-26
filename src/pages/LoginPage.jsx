import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, LogIn, ShieldCheck, Smartphone } from 'lucide-react';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('password'); // password | otp
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const redirectAfterLogin = (user) => {
    const from = location.state?.from?.pathname;
    if (from && from !== '/login' && from !== '/register') {
      navigate(from, { replace: true });
      return;
    }
    if (user.role === 'FARMER') navigate('/farmer/dashboard', { replace: true });
    else if (user.role === 'BUYER') navigate('/buyer/dashboard', { replace: true });
    else navigate('/admin/dashboard', { replace: true });
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(identifier, password);
      toast.success(`Welcome back, ${user.full_name}!`);
      redirectAfterLogin(user);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async () => {
    if (mobile.replace(/\D/g, '').length < 10) {
      toast.warning('Enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/request-otp', { mobile });
      setOtpSent(true);
      if (data.dev_otp) {
        setDevOtpHint(data.dev_otp);
        toast.info(`Development OTP generated: ${data.dev_otp}`);
      } else {
        toast.success('OTP sent successfully.');
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not generate OTP.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/verify-otp', { mobile, otp });
      if (data.access_token && data.user) {
        setSession(data.access_token, data.user);
        toast.success('Verified and logged in!');
        redirectAfterLogin(data.user);
      } else {
        toast.info('Mobile verified. Please register if you do not have an account yet.');
        navigate('/register');
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, pwd) => {
    setMode('password');
    setIdentifier(email);
    setPassword(pwd);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
        <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card md:grid-cols-5">
          {/* Left Panel */}
          <div className="bg-gradient-to-br from-[#105C36] to-[#16834A] p-8 text-white md:col-span-2">
            <h2 className="text-2xl font-extrabold">Sign in to AgriConnect AI</h2>
            <p className="mt-2 text-sm text-emerald-100">
              Access your dashboard, manage crop listings, compete in live auctions, or review AI insights.
            </p>

            <div className="mt-8 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                <ShieldCheck className="h-4 w-4" /> Local Demo Accounts
              </p>
              <div className="mt-3 space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => fillDemo('ramesh.farmer@agriconnect.local', 'Farmer@123')}
                  className="flex w-full items-center justify-between rounded-xl bg-white/15 px-3 py-2 text-left transition hover:bg-white/25"
                >
                  <span className="font-semibold">Farmer (Ramesh)</span>
                  <span className="text-emerald-200">Fill</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('priya.buyer@agriconnect.local', 'Buyer@123')}
                  className="flex w-full items-center justify-between rounded-xl bg-white/15 px-3 py-2 text-left transition hover:bg-white/25"
                >
                  <span className="font-semibold">Buyer (Priya)</span>
                  <span className="text-emerald-200">Fill</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@agriconnect.local', 'Admin@123')}
                  className="flex w-full items-center justify-between rounded-xl bg-white/15 px-3 py-2 text-left transition hover:bg-white/25"
                >
                  <span className="font-semibold">Admin Console</span>
                  <span className="text-emerald-200">Fill</span>
                </button>
              </div>
              <p className="mt-2.5 text-[10px] text-emerald-100/80">
                For local prototype testing only.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="p-8 md:col-span-3">
            <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode('password')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'password' ? 'bg-white text-[#105C36] shadow-sm' : 'text-slate-600'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" /> Password Login
              </button>
              <button
                type="button"
                onClick={() => setMode('otp')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'otp' ? 'bg-white text-[#105C36] shadow-sm' : 'text-slate-600'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> OTP (Dev Mode)
              </button>
            </div>

            {mode === 'password' ? (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="label-field">Mobile Number or Email</label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 9876543210 or email@example.com"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                  Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={verifyOtp} className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <strong>Development OTP Mode:</strong> No live SMS gateway configured. The OTP is displayed here for local testing.
                </div>
                <div>
                  <label className="label-field">Registered Mobile Number</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="input-field"
                    />
                    <button type="button" onClick={requestOtp} disabled={loading} className="btn-secondary shrink-0">
                      Send OTP
                    </button>
                  </div>
                </div>
                {devOtpHint && (
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#105C36]">
                    Dev OTP Code: <span className="font-mono text-sm">{devOtpHint}</span>
                  </p>
                )}
                {otpSent && (
                  <>
                    <div>
                      <label className="label-field">Enter 6-Digit OTP</label>
                      <input
                        type="text"
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter OTP"
                        className="input-field font-mono"
                      />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      Verify & Sign In
                    </button>
                  </>
                )}
              </form>
            )}

            <p className="mt-6 text-center text-sm text-slate-600">
              Don’t have an account?{' '}
              <Link to="/register" className="font-bold text-[#16834A] hover:underline">
                Register Free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
