import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  Gavel,
  LayoutDashboard,
  Loader2,
  Plus,
  Receipt,
  ShoppingBag,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { toast } from 'react-toastify';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const buyerNavItems = [
  { label: 'Dashboard', to: '/buyer/dashboard', icon: LayoutDashboard },
  { label: 'Browse Marketplace', to: '/marketplace', icon: Store },
  { label: 'My Bids', to: '/buyer/bids', icon: Gavel },
  { label: 'My Purchases', to: '/buyer/purchases', icon: CheckCircle2 },
  { label: 'Wallet', to: '/buyer/wallet', icon: Wallet },
  { label: 'Transaction History', to: '/buyer/purchases', icon: Receipt },
  { label: 'Agricultural Products', to: '/equipment', icon: ShoppingBag },
  { label: 'Notifications', to: '/buyer/notifications', icon: Bell },
  { label: 'Buyer Profile', to: '/buyer/profile', icon: User },
];

export function BuyerDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/api/buyers/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Buyer Dashboard" navItems={buyerNavItems}>
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#16834A]" /></div>
      </DashboardLayout>
    );
  }

  const s = data?.summary || {};
  const cards = [
    { label: 'Active Bids', value: s.active_bids ?? 0, icon: Gavel },
    { label: 'Won Bids', value: s.won_bids ?? 0, icon: CheckCircle2 },
    { label: 'Total Purchases', value: formatINR(s.total_purchases), icon: Receipt },
    { label: 'Wallet Balance (Demo)', value: formatINR(s.wallet_balance), icon: Wallet },
    { label: 'Pending Payments', value: formatINR(s.pending_payments), icon: Clock },
  ];

  return (
    <DashboardLayout
      title="Buyer Dashboard"
      subtitle={`Verification Status: ${s.verification_status || 'PENDING'} • Direct farm-gate procurement.`}
      navItems={buyerNavItems}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{c.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{c.value}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2FAF4] text-[#16834A]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/marketplace" className="btn-primary"><Store className="h-4 w-4" /> Browse Crops & Bid</Link>
        <Link to="/buyer/wallet" className="btn-secondary"><Wallet className="h-4 w-4" /> Manage Sandbox Wallet</Link>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Recent Bids Placed</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Your Bid</th>
                <th className="px-4 py-3">Highest Bid</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.recent_bids || []).length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-slate-500">No bids placed yet.</td></tr>
              ) : (
                data.recent_bids.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-semibold">{b.crop_name}</td>
                    <td className="px-4 py-3 font-bold text-[#105C36]">{formatINR(b.bid_amount)}</td>
                    <td className="px-4 py-3">{formatINR(b.current_highest_bid)}</td>
                    <td className="px-4 py-3"><span className="badge bg-[#F2FAF4] text-[#105C36]">{b.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/products/${b.product_id}/bid`} className="text-xs font-bold text-[#16834A] hover:underline">Open Room</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function BuyerBidsPage() {
  const [bids, setBids] = useState([]);
  useEffect(() => { api.get('/api/bids/my-bids').then((r) => setBids(r.data || [])); }, []);
  return (
    <DashboardLayout title="My Bids" subtitle="Track active, outbid, accepted, and rejected bids." navItems={buyerNavItems}>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">My Bid</th>
                <th className="px-4 py-3">Current High</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bids.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-500">You haven’t placed any bids yet.</td></tr>
              ) : (
                bids.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold">{b.crop_name}</td>
                    <td className="px-4 py-3 font-extrabold text-[#105C36]">{formatINR(b.bid_amount)}/{b.unit}</td>
                    <td className="px-4 py-3">{formatINR(b.current_highest_bid)}/{b.unit}</td>
                    <td className="px-4 py-3">{b.quantity_offered}</td>
                    <td className="px-4 py-3"><span className={`badge ${b.status === 'ACCEPTED' ? 'bg-emerald-600 text-white' : b.status === 'OUTBID' ? 'bg-amber-100 text-amber-800' : 'bg-[#F2FAF4] text-[#105C36]'}`}>{b.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/products/${b.product_id}/bid`} className="btn-secondary px-3 py-1.5 text-xs">
                        {b.product_status === 'ACTIVE' ? 'Update Bid' : 'View Log'}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function BuyerPurchasesPage() {
  const [txs, setTxs] = useState([]);
  const load = () => api.get('/api/transactions').then((r) => setTxs(r.data || []));
  useEffect(() => { load(); }, []);

  const payNow = async (txId) => {
    try {
      const { data } = await api.post(`/api/transactions/${txId}/pay-with-wallet`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Payment failed.');
    }
  };

  return (
    <DashboardLayout title="My Purchases & Transactions" subtitle="Settle accepted bids using your simulated prepaid wallet." navItems={buyerNavItems}>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ref Code</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Farmer</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txs.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-500">No won bids or transactions yet.</td></tr>
              ) : (
                txs.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold">{t.reference_code}</td>
                    <td className="px-4 py-3 font-semibold">{t.crop_name}</td>
                    <td className="px-4 py-3">{t.farmer_name}</td>
                    <td className="px-4 py-3">{t.quantity} {t.unit}</td>
                    <td className="px-4 py-3 font-extrabold text-[#105C36]">{formatINR(t.total_amount)}</td>
                    <td className="px-4 py-3"><span className={`badge ${t.payment_status === 'PAID' ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-800'}`}>{t.payment_status}</span></td>
                    <td className="px-4 py-3 text-right">
                      {t.payment_status === 'PENDING' ? (
                        <button onClick={() => payNow(t.id)} className="btn-primary px-3 py-1.5 text-xs">
                          Pay via Wallet (Demo)
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700">Paid</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function BuyerWalletPage() {
  const [wallet, setWallet] = useState(null);
  const [txs, setTxs] = useState([]);
  const [amount, setAmount] = useState('25000');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [w, t] = await Promise.all([api.get('/api/wallet'), api.get('/api/wallet/transactions')]);
    setWallet(w.data);
    setTxs(t.data.transactions || []);
  };
  useEffect(() => { load(); }, []);

  const addFunds = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const idemKey = `SIM-TOPUP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { data } = await api.post('/api/wallet/add-funds', {
        amount: Number(amount),
        idempotency_key: idemKey,
        payment_method: 'SIMULATED_SANDBOX_UPI',
      });
      toast.success(`Added ${formatINR(amount)} simulated demo funds! Receipt: ${data.transaction.receipt_number}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not add demo funds.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Buyer Prepaid Wallet (Sandbox Demo)"
      subtitle="Simulated payment sandbox exclusive to buyers. Never enter real card or bank credentials."
      navItems={buyerNavItems}
    >
      <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <strong>SIMULATED SANDBOX NOTICE:</strong> This wallet operates strictly with demonstration credits for testing transactions. No real money is charged and no payment credentials are stored.
      </div>

      {wallet?.is_low_balance && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800">
          <AlertTriangle className="h-4 w-4" /> Low wallet balance alert! Add demo funds to settle won bids.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card bg-gradient-to-br from-[#105C36] to-[#16834A] p-6 text-white">
          <p className="text-xs font-bold uppercase text-emerald-100">Available Demo Balance</p>
          <p className="mt-2 text-4xl font-extrabold">{formatINR(wallet?.balance)}</p>
          <p className="mt-3 text-xs text-emerald-100/80">Currency: INR • Mode: SANDBOX_SIMULATED</p>
        </div>

        <form onSubmit={addFunds} className="card p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CreditCard className="h-5 w-5 text-[#16834A]" /> Add Simulated Demo Funds
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {[10000, 25000, 50000, 100000].map((v) => (
              <button key={v} type="button" onClick={() => setAmount(String(v))} className="btn-secondary px-3 py-1.5 text-xs">
                + {formatINR(v)}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="number"
              min="100"
              max="1000000"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field font-bold"
              placeholder="Enter demo amount"
            />
            <button type="submit" disabled={loading} className="btn-primary shrink-0 px-6">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Demo Funds
            </button>
          </div>
        </form>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-bold text-slate-900">Wallet Transaction Ledger & Receipts</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Balance After</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txs.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-mono text-xs">{t.receipt_number || '—'}</td>
                  <td className="px-4 py-3"><span className={`badge ${t.tx_type === 'CREDIT' || t.tx_type === 'REFUND' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>{t.tx_type}</span></td>
                  <td className="px-4 py-3 text-xs text-slate-600">{t.description}</td>
                  <td className={`px-4 py-3 font-extrabold ${t.tx_type === 'DEBIT' ? 'text-red-600' : 'text-[#16834A]'}`}>
                    {t.tx_type === 'DEBIT' ? '-' : '+'}{formatINR(t.amount)}
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatINR(t.balance_after)}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{new Date(t.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function BuyerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    company_name: user?.buyer_profile?.company_name || '',
    business_type: user?.buyer_profile?.business_type || 'Wholesaler',
    business_address: user?.buyer_profile?.business_address || '',
    preferred_crops: user?.buyer_profile?.preferred_crops || '',
    gst_number: user?.buyer_profile?.gst_number || '',
  });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/api/buyers/profile', form);
      await refreshUser();
      toast.success('Buyer profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Buyer Profile" subtitle="Manage company information and check verification status." navItems={buyerNavItems}>
      <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-[#F2FAF4] p-4 text-sm font-semibold text-[#105C36]">
        <BadgeCheck className="h-5 w-5 text-[#16834A]" />
        Verification Status: {user?.buyer_profile?.verification_status || 'PENDING'}
      </div>
      <form onSubmit={save} className="card grid gap-4 p-6 sm:grid-cols-2">
        <div><label className="label-field">Contact Name</label><input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-field" /></div>
        <div><label className="label-field">Company Name</label><input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className="input-field" /></div>
        <div>
          <label className="label-field">Business Type</label>
          <select value={form.business_type} onChange={(e) => setForm({ ...form, business_type: e.target.value })} className="input-field">
            <option>Wholesaler</option><option>Retailer</option><option>Exporter</option><option>Processor</option><option>Consumer</option>
          </select>
        </div>
        <div><label className="label-field">GST Number</label><input value={form.gst_number} onChange={(e) => setForm({ ...form, gst_number: e.target.value })} className="input-field" /></div>
        <div className="sm:col-span-2"><label className="label-field">Business Address</label><input value={form.business_address} onChange={(e) => setForm({ ...form, business_address: e.target.value })} className="input-field" /></div>
        <div className="sm:col-span-2"><label className="label-field">Preferred Crops</label><input value={form.preferred_crops} onChange={(e) => setForm({ ...form, preferred_crops: e.target.value })} className="input-field" /></div>
        <div className="sm:col-span-2"><button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Profile'}</button></div>
      </form>
    </DashboardLayout>
  );
}
