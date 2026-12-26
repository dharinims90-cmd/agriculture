import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  Edit3,
  Gavel,
  Gift,
  LayoutDashboard,
  Loader2,
  Package,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { toast } from 'react-toastify';
import DashboardLayout from '../layouts/DashboardLayout';
import AIAssistantWidget from '../components/AIAssistantWidget';
import api, { formatINR, resolveAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const farmerNavItems = [
  { label: 'Dashboard', to: '/farmer/dashboard', icon: LayoutDashboard },
  { label: 'My Products', to: '/farmer/products', icon: Package },
  { label: 'Add New Product', to: '/farmer/add-product', icon: PlusCircle },
  { label: 'Live Bidding', to: '/farmer/bids', icon: Gavel },
  { label: 'My Transactions', to: '/farmer/transactions', icon: Receipt },
  { label: 'Market Intelligence', to: '/market-intelligence', icon: BarChart3 },
  { label: 'AI Assistant', to: '/farmer/ai-assistant', icon: Bot },
  { label: 'Rewards', to: '/farmer/rewards', icon: Award },
  { label: 'Equipment Marketplace', to: '/equipment', icon: ShoppingBag },
  { label: 'Notifications', to: '/farmer/notifications', icon: Bell },
  { label: 'My Profile', to: '/farmer/profile', icon: User },
];

export function FarmerDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/farmers/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Farmer Dashboard" navItems={farmerNavItems}>
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#16834A]" /></div>
      </DashboardLayout>
    );
  }

  const s = data?.summary || {};
  const cards = [
    { label: 'Total Products Listed', value: s.total_products ?? 0, sub: `${s.active_products ?? 0} active`, icon: Package },
    { label: 'Active Bids', value: s.active_bids ?? 0, sub: 'Across your crops', icon: Gavel },
    { label: 'Highest Received Bid', value: formatINR(s.highest_received_bid), sub: 'Best live offer', icon: BarChart3 },
    { label: 'Completed Sales', value: s.completed_sales ?? 0, sub: 'Closed deals', icon: CheckCircle2 },
    { label: 'Total Earnings', value: formatINR(s.total_earnings), sub: 'Simulated/Demo total', icon: Receipt },
    { label: 'Reward Points', value: `${s.reward_points ?? 0} pts`, sub: 'Loyalty credits', icon: Award },
  ];

  return (
    <DashboardLayout
      title="Farmer Dashboard"
      subtitle="FREE forever account • Manage crops, live bids, earnings, and rewards."
      navItems={farmerNavItems}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{c.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{c.value}</p>
                <p className="mt-0.5 text-xs text-[#16834A]">{c.sub}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2FAF4] text-[#16834A]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/farmer/add-product" className="btn-primary"><PlusCircle className="h-4 w-4" /> Add New Crop Listing</Link>
        <Link to="/farmer/rewards" className="btn-secondary"><Gift className="h-4 w-4" /> Redeem Reward Points</Link>
        <Link to="/farmer/ai-assistant" className="btn-secondary"><Bot className="h-4 w-4" /> Ask AI Assistant</Link>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Recent Bids on Your Crops</h2>
          <Link to="/farmer/bids" className="text-xs font-bold text-[#16834A] hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Bid Amount</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.recent_bids || []).length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No bids received yet.</td></tr>
              ) : (
                data.recent_bids.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{b.crop_name}</td>
                    <td className="px-4 py-3 text-slate-600">{b.buyer_name}</td>
                    <td className="px-4 py-3 font-bold text-[#105C36]">{formatINR(b.bid_amount)}</td>
                    <td className="px-4 py-3">{b.quantity_offered}</td>
                    <td className="px-4 py-3"><span className="badge bg-[#F2FAF4] text-[#105C36]">{b.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/products/${b.product_id}/bid`} className="text-xs font-bold text-[#16834A] hover:underline">Review</Link>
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

export function FarmerProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.get('/api/products', { params: { mine: true, status: 'ALL', page_size: 50 } })
      .then((r) => setProducts(r.data.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete or deactivate this listing?')) return;
    try {
      const { data } = await api.delete(`/api/products/${id}`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not remove listing.');
    }
  };

  const toggleStatus = async (p) => {
    const next = p.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.put(`/api/products/${p.id}`, { status: next });
      toast.success(`Listing marked ${next}.`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed.');
    }
  };

  return (
    <DashboardLayout title="My Products" subtitle="Track all your agricultural listings and live bids." navItems={farmerNavItems}>
      <div className="mb-4 flex justify-end">
        <Link to="/farmer/add-product" className="btn-primary"><PlusCircle className="h-4 w-4" /> Add New Product</Link>
      </div>
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-[#16834A]" /></div>
      ) : products.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="font-bold text-slate-800">You haven’t listed any crops yet.</p>
          <Link to="/farmer/add-product" className="btn-primary mt-4">Create Your First Listing</Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {products.map((p) => (
            <div key={p.id} className="card flex flex-col overflow-hidden sm:flex-row">
              <img
                src={resolveAssetUrl(p.primary_image)}
                alt={p.crop_name}
                className="h-44 w-full object-cover sm:h-auto sm:w-36"
                onError={(e) => { e.currentTarget.src = '/images/crop-default.svg'; }}
              />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{p.crop_name}</h3>
                    <p className="text-xs text-slate-500">{p.quantity} {p.unit} • {p.quality}</p>
                  </div>
                  <span className={`badge ${p.status === 'ACTIVE' ? 'bg-[#16834A] text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {p.status}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <span className="text-slate-500">Expected</span>
                    <p className="font-bold">{formatINR(p.expected_price)}/{p.unit}</p>
                  </div>
                  <div className="rounded-lg bg-[#F2FAF4] p-2">
                    <span className="text-[#16834A]">Highest Bid</span>
                    <p className="font-bold text-[#105C36]">{p.current_highest_bid ? formatINR(p.current_highest_bid) : 'None'}</p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">{p.unique_bidders} bidder(s) • {p.bid_count} bid(s)</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <Link to={`/products/${p.id}/bid`} className="btn-primary px-3 py-1.5 text-xs">View Bids</Link>
                  {p.status !== 'CLOSED' && (
                    <>
                      <button onClick={() => navigate(`/farmer/edit-product/${p.id}`)} className="btn-secondary px-2.5 py-1.5 text-xs">
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button onClick={() => toggleStatus(p)} className="btn-secondary px-2.5 py-1.5 text-xs">
                        {p.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="rounded-xl bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export function FarmerAddProductPage({ editId = null }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    crop_name: '',
    category: 'Grains',
    quantity: '',
    unit: 'quintal',
    quality: 'Grade A',
    harvest_date: new Date().toISOString().split('T')[0],
    expected_price: '',
    min_acceptable_price: '',
    pickup_location: user?.farmer_profile?.village || '',
    district: user?.farmer_profile?.district || '',
    state: user?.farmer_profile?.state || '',
    description: '',
    bid_end_time: '',
    image_url: '',
  });

  useEffect(() => {
    if (editId) {
      api.get(`/api/products/${editId}`).then(({ data }) => {
        setForm({
          crop_name: data.crop_name,
          category: data.category,
          quantity: data.quantity,
          unit: data.unit,
          quality: data.quality,
          harvest_date: data.harvest_date,
          expected_price: data.expected_price,
          min_acceptable_price: data.min_acceptable_price || data.expected_price,
          pickup_location: data.pickup_location,
          district: data.district,
          state: data.state,
          description: data.description,
          bid_end_time: data.bid_end_time ? data.bid_end_time.slice(0, 16) : '',
          image_url: data.primary_image || '',
        });
      });
    }
  }, [editId]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const { data } = await api.post('/api/products/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, image_url: data.image_url }));
      toast.success('Crop image uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        expected_price: Number(form.expected_price),
        min_acceptable_price: Number(form.min_acceptable_price),
        bid_end_time: form.bid_end_time ? new Date(form.bid_end_time).toISOString() : null,
        image_url: form.image_url || undefined,
      };
      if (editId) {
        await api.put(`/api/products/${editId}`, payload);
        toast.success('Listing updated!');
      } else {
        await api.post('/api/products', payload);
        toast.success('Product listed live! You earned +50 Reward Points.');
      }
      navigate('/farmer/products');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not save listing.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title={editId ? 'Edit Product Listing' : 'Add New Product'}
      subtitle="List your produce for free and invite competitive live bids."
      navItems={farmerNavItems}
    >
      <form onSubmit={handleSubmit} className="card space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Crop Name *</label>
            <input required value={form.crop_name} onChange={(e) => setForm({ ...form, crop_name: e.target.value })} className="input-field" placeholder="e.g. Basmati Rice, Organic Tomato" />
          </div>
          <div>
            <label className="label-field">Category *</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              <option>Grains</option><option>Vegetables</option><option>Cash Crops</option>
              <option>Oilseeds</option><option>Pulses</option><option>Fruits</option><option>Others</option>
            </select>
          </div>
          <div>
            <label className="label-field">Quantity *</label>
            <input required type="number" step="0.5" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="input-field" placeholder="e.g. 50" />
          </div>
          <div>
            <label className="label-field">Unit *</label>
            <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input-field">
              <option value="kg">kg</option><option value="quintal">quintal</option><option value="tonne">tonne</option>
            </select>
          </div>
          <div>
            <label className="label-field">Quality Grade *</label>
            <select value={form.quality} onChange={(e) => setForm({ ...form, quality: e.target.value })} className="input-field">
              <option>Premium</option><option>Organic</option><option>Grade A</option><option>Grade B</option><option>Standard</option>
            </select>
          </div>
          <div>
            <label className="label-field">Harvest Date *</label>
            <input required type="date" value={form.harvest_date} onChange={(e) => setForm({ ...form, harvest_date: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">Expected Price (₹ / {form.unit}) *</label>
            <input required type="number" min="1" value={form.expected_price} onChange={(e) => setForm({ ...form, expected_price: e.target.value })} className="input-field" placeholder="e.g. 2800" />
          </div>
          <div>
            <label className="label-field">Minimum Acceptable Price (₹ / {form.unit}) *</label>
            <input required type="number" min="1" value={form.min_acceptable_price} onChange={(e) => setForm({ ...form, min_acceptable_price: e.target.value })} className="input-field" placeholder="Protected floor price" />
          </div>
          <div>
            <label className="label-field">Pickup Location *</label>
            <input required value={form.pickup_location} onChange={(e) => setForm({ ...form, pickup_location: e.target.value })} className="input-field" placeholder="Farm gate / local mandi yard" />
          </div>
          <div>
            <label className="label-field">District *</label>
            <input required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">State *</label>
            <input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">Auction End Time (Optional)</label>
            <input type="datetime-local" value={form.bid_end_time} onChange={(e) => setForm({ ...form, bid_end_time: e.target.value })} className="input-field" />
          </div>
        </div>

        <div>
          <label className="label-field">Crop Image (Optional — auto-assigns local photo if omitted)</label>
          <div className="flex flex-wrap items-center gap-4">
            <label className="btn-secondary cursor-pointer">
              <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload Photo'}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            {form.image_url && (
              <img src={resolveAssetUrl(form.image_url)} alt="Preview" className="h-16 w-20 rounded-xl object-cover border" />
            )}
          </div>
        </div>

        <div>
          <label className="label-field">Description</label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" placeholder="Describe moisture, packaging, harvest freshness, transport access..." />
        </div>

        <button type="submit" disabled={saving} className="btn-primary px-8 py-3">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {editId ? 'Save Changes' : 'Publish Crop Listing (+50 Points)'}
        </button>
      </form>
    </DashboardLayout>
  );
}

export function FarmerBidsPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/api/bids/my-bids').then((r) => setBids(r.data || [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  return (
    <DashboardLayout title="Live Bidding Overview" subtitle="Compare incoming buyer offers and jump into live auction rooms." navItems={farmerNavItems}>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Bid / Unit</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total Value</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-[#16834A]" /></td></tr>
              ) : bids.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-500">No incoming bids yet.</td></tr>
              ) : (
                bids.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold">{b.crop_name}</td>
                    <td className="px-4 py-3">{b.buyer_name}</td>
                    <td className="px-4 py-3 font-extrabold text-[#105C36]">{formatINR(b.bid_amount)}/{b.unit}</td>
                    <td className="px-4 py-3">{b.quantity_offered}</td>
                    <td className="px-4 py-3">{formatINR(b.total_value)}</td>
                    <td className="px-4 py-3"><span className="badge bg-[#F2FAF4] text-[#105C36]">{b.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/products/${b.product_id}/bid`} className="btn-primary px-3 py-1.5 text-xs">Open Room</Link>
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

export function FarmerTransactionsPage() {
  const [txs, setTxs] = useState([]);
  useEffect(() => { api.get('/api/transactions').then((r) => setTxs(r.data || [])); }, []);
  return (
    <DashboardLayout title="My Transactions" subtitle="Completed direct sales recorded from accepted bids." navItems={farmerNavItems}>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ref Code</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txs.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-500">No completed sales yet.</td></tr>
              ) : (
                txs.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold">{t.reference_code}</td>
                    <td className="px-4 py-3 font-semibold">{t.crop_name}</td>
                    <td className="px-4 py-3">{t.buyer_name}</td>
                    <td className="px-4 py-3">{t.quantity} {t.unit}</td>
                    <td className="px-4 py-3 font-extrabold text-[#105C36]">{formatINR(t.total_amount)}</td>
                    <td className="px-4 py-3"><span className="badge bg-emerald-100 text-emerald-800">{t.payment_status}</span></td>
                    <td className="px-4 py-3"><span className="badge bg-slate-100 text-slate-700">{t.delivery_status}</span></td>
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

export function FarmerRewardsPage() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);

  const load = async () => {
    const [r1, r2] = await Promise.all([api.get('/api/rewards'), api.get('/api/rewards/history')]);
    setData(r1.data);
    setHistory(r2.data || []);
  };
  useEffect(() => { load(); }, []);

  const redeem = async (offer) => {
    try {
      const { data: res } = await api.post('/api/rewards/redeem', { offer_id: offer.id });
      toast.success(`Redeemed! Promo Code: ${res.promo_code}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not redeem offer.');
    }
  };

  return (
    <DashboardLayout
      title="Farmer Rewards & Loyalty Points"
      subtitle="Platform loyalty credits for discounts on seeds, tools, and equipment (NOT loans or cash credit)."
      navItems={farmerNavItems}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card bg-gradient-to-br from-[#105C36] to-[#16834A] p-5 text-white">
          <p className="text-xs font-bold uppercase text-emerald-100">Available Balance</p>
          <p className="mt-2 text-3xl font-extrabold">{data?.available_balance ?? 0} pts</p>
          <p className="mt-1 text-xs text-emerald-100">1 pt ≈ ₹1 discount on eligible items</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Total Earned</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{data?.total_earned ?? 0}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Total Redeemed</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{data?.total_redeemed ?? 0}</p>
        </div>
      </div>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Sponsored Reward Catalogue (Demo Offers)</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {(data?.offers || []).map((o) => (
          <div key={o.id} className="card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="badge bg-amber-100 text-amber-800">{o.discount_label}</span>
                <span className="text-xs font-semibold text-slate-500">{o.sponsor_name}</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{o.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{o.description}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-sm font-extrabold text-[#105C36]">{o.points_required} pts</span>
              <button
                onClick={() => redeem(o)}
                disabled={(data?.available_balance || 0) < o.points_required}
                className="btn-primary px-4 py-1.5 text-xs"
              >
                Redeem Offer
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-8 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-bold text-slate-900">Points Ledger History</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {history.map((h) => (
            <div key={h.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <div>
                <p className="font-semibold text-slate-800">{h.description}</p>
                <p className="text-xs text-slate-400">{h.tx_type} • {new Date(h.created_at).toLocaleString()}</p>
              </div>
              <span className={`font-extrabold ${h.points >= 0 ? 'text-[#16834A]' : 'text-red-600'}`}>
                {h.points >= 0 ? `+${h.points}` : h.points} pts
              </span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function FarmerAIPage() {
  return (
    <DashboardLayout title="AgriConnect AI Assistant" subtitle="Voice-enabled multilingual trading & crop market assistant." navItems={farmerNavItems}>
      <AIAssistantWidget embedded />
    </DashboardLayout>
  );
}

export function FarmerProfilePage() {
  const { user, refreshUser } = useAuth();
  const { languages, setLang } = useLanguage();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    preferred_language: user?.preferred_language || 'en',
    village: user?.farmer_profile?.village || '',
    district: user?.farmer_profile?.district || '',
    state: user?.farmer_profile?.state || '',
    farming_experience: user?.farmer_profile?.farming_experience || 0,
    main_crops: user?.farmer_profile?.main_crops || '',
    bio: user?.farmer_profile?.bio || '',
  });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/api/farmers/profile', { ...form, farming_experience: Number(form.farming_experience || 0) });
      setLang(form.preferred_language);
      await refreshUser();
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="My Farmer Profile" subtitle="Keep your location and crop details updated for buyer trust." navItems={farmerNavItems}>
      <form onSubmit={save} className="card grid gap-4 p-6 sm:grid-cols-2">
        <div><label className="label-field">Full Name</label><input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-field" /></div>
        <div><label className="label-field">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" /></div>
        <div><label className="label-field">Village</label><input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="input-field" /></div>
        <div><label className="label-field">District</label><input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="input-field" /></div>
        <div><label className="label-field">State</label><input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-field" /></div>
        <div>
          <label className="label-field">Preferred Language</label>
          <select value={form.preferred_language} onChange={(e) => setForm({ ...form, preferred_language: e.target.value })} className="input-field">
            {languages.map((l) => <option key={l.code} value={l.code}>{l.native} ({l.name})</option>)}
          </select>
        </div>
        <div><label className="label-field">Experience (Years)</label><input type="number" value={form.farming_experience} onChange={(e) => setForm({ ...form, farming_experience: e.target.value })} className="input-field" /></div>
        <div><label className="label-field">Main Crops</label><input value={form.main_crops} onChange={(e) => setForm({ ...form, main_crops: e.target.value })} className="input-field" /></div>
        <div className="sm:col-span-2"><label className="label-field">Bio</label><textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field" /></div>
        <div className="sm:col-span-2"><button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Profile'}</button></div>
      </form>
    </DashboardLayout>
  );
}

export function NotificationsView({ navItems, title = 'Notifications' }) {
  const [items, setItems] = useState([]);
  const load = () => api.get('/api/notifications').then((r) => setItems(r.data.items || []));
  useEffect(() => { load(); }, []);

  return (
    <DashboardLayout title={title} subtitle="Stay updated on bids, sales, rewards, wallet credits, and orders." navItems={navItems}>
      <div className="mb-4 flex justify-end">
        <button onClick={async () => { await api.post('/api/notifications/read-all'); load(); toast.success('All marked read.'); }} className="btn-secondary text-xs">
          Mark All Read
        </button>
      </div>
      <div className="card divide-y divide-slate-100">
        {items.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No notifications yet.</p>
        ) : (
          items.map((n) => (
            <div key={n.id} className={`flex items-start justify-between gap-4 p-4 ${!n.is_read ? 'bg-[#F2FAF4]/70' : ''}`}>
              <div>
                <p className="text-sm font-bold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                <p className="mt-1 text-[10px] text-slate-400">{n.category} • {new Date(n.created_at).toLocaleString()}</p>
              </div>
              {!n.is_read && (
                <button
                  onClick={async () => { await api.post(`/api/notifications/${n.id}/read`); load(); }}
                  className="text-xs font-bold text-[#16834A] hover:underline"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
