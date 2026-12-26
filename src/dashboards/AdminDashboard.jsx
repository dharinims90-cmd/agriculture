import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BadgeCheck,
  BarChart3,
  Gavel,
  LayoutDashboard,
  Loader2,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react';
import { toast } from 'react-toastify';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { formatINR } from '../services/api';

const PIE_COLORS = ['#16834A', '#105C36', '#4BB477', '#D97706', '#64748B'];

export const adminNavItems = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Market Intelligence', to: '/market-intelligence', icon: BarChart3 },
  { label: 'Equipment Store', to: '/equipment', icon: ShoppingBag },
  { label: 'Marketplace', to: '/marketplace', icon: Package },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState({ listings_by_category: [], listings_by_status: [] });
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [bids, setBids] = useState([]);
  const [txs, setTxs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [d, u, p, b, t, o, of] = await Promise.all([
        api.get('/api/admin/dashboard'),
        api.get('/api/admin/users'),
        api.get('/api/admin/products'),
        api.get('/api/admin/bids'),
        api.get('/api/admin/transactions'),
        api.get('/api/orders'),
        api.get('/api/admin/offers'),
      ]);
      setSummary(d.data.summary);
      setCharts(d.data.charts);
      setUsers(u.data || []);
      setProducts(p.data || []);
      setBids(b.data || []);
      setTxs(t.data || []);
      setOrders(o.data || []);
      setOffers(of.data || []);
    } catch {
      toast.error('Failed to load admin console data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const verifyBuyer = async (userId, status) => {
    try {
      await api.patch(`/api/admin/users/${userId}`, { verification_status: status });
      toast.success(`Buyer status updated to ${status}.`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed.');
    }
  };

  const toggleUserActive = async (u) => {
    try {
      await api.patch(`/api/admin/users/${u.id}`, { is_active: !u.is_active });
      toast.success(`User ${!u.is_active ? 'activated' : 'deactivated'}.`);
      loadAll();
    } catch {
      toast.error('Action failed.');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/api/admin/orders/${orderId}/status`, { status });
      toast.success(`Order updated to ${status}.`);
      loadAll();
    } catch {
      toast.error('Update failed.');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'products', label: `Listings (${products.length})` },
    { id: 'bids', label: `Bids (${bids.length})` },
    { id: 'transactions', label: `Transactions (${txs.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'offers', label: `Offers (${offers.length})` },
  ];

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Manage farmers, buyer verifications, listings, bids, orders, and platform analytics."
      navItems={adminNavItems}
    >
      {/* Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === tb.id
                ? 'bg-[#16834A] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-[#F2FAF4]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#16834A]" /></div>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Farmers', value: summary?.total_farmers, icon: Users },
                  { label: 'Total Buyers', value: summary?.total_buyers, icon: ShieldCheck },
                  { label: 'Total Listings', value: summary?.total_listings, sub: `${summary?.active_listings} active`, icon: Package },
                  { label: 'Active Bids', value: summary?.active_bids, icon: Gavel },
                  { label: 'Completed Deals', value: summary?.completed_transactions, icon: Receipt },
                  { label: 'Trade Volume (Demo)', value: formatINR(summary?.total_transaction_volume), icon: BarChart3 },
                  { label: 'Equipment Orders', value: summary?.total_orders, icon: ShoppingBag },
                  { label: 'Wallet Txs (Demo)', value: summary?.total_wallet_transactions, icon: Wallet },
                ].map((c) => {
                  const Icon = c.icon;
                  return (
                    <div key={c.label} className="card flex items-start justify-between p-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase text-slate-500">{c.label}</p>
                        <p className="mt-1 text-2xl font-extrabold text-slate-900">{c.value ?? 0}</p>
                        {c.sub && <p className="text-[11px] text-[#16834A]">{c.sub}</p>}
                      </div>
                      <Icon className="h-5 w-5 text-[#16834A]" />
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-5">
                  <h3 className="text-sm font-bold text-slate-900">Listings by Category</h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={charts.listings_by_category}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#16834A" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="card p-5">
                  <h3 className="text-sm font-bold text-slate-900">Listings by Status</h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={charts.listings_by_status} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                          {charts.listings_by_status.map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Mobile / Email</th>
                      <th className="px-4 py-3">Verification</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-bold text-slate-900">{u.full_name} {u.is_demo && <span className="ml-1 badge bg-amber-50 text-amber-700 text-[10px]">Demo</span>}</td>
                        <td className="px-4 py-3"><span className="badge bg-[#F2FAF4] text-[#105C36]">{u.role}</span></td>
                        <td className="px-4 py-3 text-xs text-slate-600">{u.mobile}<br />{u.email || '—'}</td>
                        <td className="px-4 py-3 text-xs">
                          {u.role === 'BUYER' ? (
                            <span className="flex items-center gap-1 font-semibold">
                              <BadgeCheck className={`h-4 w-4 ${u.buyer_profile?.verification_status === 'VERIFIED' ? 'text-[#16834A]' : 'text-amber-500'}`} />
                              {u.buyer_profile?.verification_status || 'PENDING'}
                            </span>
                          ) : u.is_verified ? 'Verified' : 'Standard'}
                        </td>
                        <td className="px-4 py-3"><span className={`badge ${u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>{u.is_active ? 'ACTIVE' : 'DISABLED'}</span></td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          {u.role === 'BUYER' && u.buyer_profile?.verification_status !== 'VERIFIED' && (
                            <button onClick={() => verifyBuyer(u.id, 'VERIFIED')} className="rounded-lg bg-[#16834A] px-2.5 py-1 text-xs font-bold text-white">Verify</button>
                          )}
                          {u.role !== 'ADMIN' && (
                            <button onClick={() => toggleUserActive(u)} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                              {u.is_active ? 'Disable' : 'Enable'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                  <tr><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Farmer</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Expected</th><th className="px-4 py-3">Highest Bid</th><th className="px-4 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-bold">{p.crop_name}</td>
                      <td className="px-4 py-3">{p.farmer_name}</td>
                      <td className="px-4 py-3">{p.quantity} {p.unit}</td>
                      <td className="px-4 py-3">{formatINR(p.expected_price)}</td>
                      <td className="px-4 py-3 font-bold text-[#105C36]">{p.current_highest_bid ? formatINR(p.current_highest_bid) : '—'}</td>
                      <td className="px-4 py-3"><span className="badge bg-[#F2FAF4] text-[#105C36]">{p.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'bids' && (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                  <tr><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bids.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-semibold">{b.crop_name}</td>
                      <td className="px-4 py-3">{b.buyer_name}</td>
                      <td className="px-4 py-3 font-bold text-[#105C36]">{formatINR(b.bid_amount)}/{b.unit}</td>
                      <td className="px-4 py-3">{b.quantity_offered}</td>
                      <td className="px-4 py-3"><span className="badge bg-slate-100 text-slate-700">{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'transactions' && (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                  <tr><th className="px-4 py-3">Ref</th><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Farmer</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Payment</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {txs.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3 font-mono text-xs">{t.reference_code}</td>
                      <td className="px-4 py-3 font-semibold">{t.crop_name}</td>
                      <td className="px-4 py-3">{t.farmer_name}</td>
                      <td className="px-4 py-3">{t.buyer_name}</td>
                      <td className="px-4 py-3 font-bold text-[#105C36]">{formatINR(t.total_amount)}</td>
                      <td className="px-4 py-3"><span className="badge bg-emerald-100 text-emerald-800">{t.payment_status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'orders' && (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                  <tr><th className="px-4 py-3">Order #</th><th className="px-4 py-3">Subtotal</th><th className="px-4 py-3">Reward Disc.</th><th className="px-4 py-3">Final</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Update</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-500">No equipment orders yet.</td></tr>
                  ) : orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-mono text-xs font-bold">{o.order_number}</td>
                      <td className="px-4 py-3">{formatINR(o.subtotal)}</td>
                      <td className="px-4 py-3 text-[#16834A]">-{formatINR(o.reward_discount)}</td>
                      <td className="px-4 py-3 font-bold">{formatINR(o.final_amount)}</td>
                      <td className="px-4 py-3"><span className="badge bg-slate-100">{o.status}</span></td>
                      <td className="px-4 py-3 text-right">
                        <select
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        >
                          {['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'offers' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {offers.map((o) => (
                <div key={o.id} className="card p-5">
                  <div className="flex items-center justify-between">
                    <span className="badge bg-amber-100 text-amber-800">{o.discount_label}</span>
                    <Award className="h-4 w-4 text-[#16834A]" />
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{o.title}</h3>
                  <p className="text-xs text-slate-500">{o.sponsor_name} • Code: <code className="font-bold">{o.promo_code}</code> • {o.points_required} pts</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
