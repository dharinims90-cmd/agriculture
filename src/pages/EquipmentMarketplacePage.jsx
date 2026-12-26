import React, { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Package,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api, { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EquipmentMarketplacePage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState({ items: [], subtotal: 0, max_redeemable_points: 0 });
  const [orders, setOrders] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [address, setAddress] = useState(
    user?.farmer_profile ? `${user.farmer_profile.village}, ${user.farmer_profile.district}, ${user.farmer_profile.state}` : ''
  );
  const [rewardBalance, setRewardBalance] = useState(0);
  const [tab, setTab] = useState('shop'); // shop | orders

  const loadCatalog = async () => {
    const params = {};
    if (search) params.search = search;
    if (category !== 'All') params.category = category;
    const { data } = await api.get('/api/equipment', { params });
    setItems(data || []);
  };

  const loadUserData = async () => {
    if (!user) return;
    try {
      const [c, o] = await Promise.all([api.get('/api/cart'), api.get('/api/orders')]);
      setCart(c.data);
      setOrders(o.data || []);
      if (user.role === 'FARMER') {
        const r = await api.get('/api/rewards');
        setRewardBalance(r.data.available_balance || 0);
      }
    } catch {
      // silent
    }
  };

  useEffect(() => { loadCatalog(); }, [category]);
  useEffect(() => { loadUserData(); }, [user]);

  const addToCart = async (item) => {
    if (!user) {
      toast.info('Please sign in to add items to your cart.');
      return;
    }
    try {
      await api.post('/api/cart', { equipment_id: item.id, quantity: 1 });
      toast.success(`Added ${item.name} to cart!`);
      loadUserData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not add to cart.');
    }
  };

  const removeFromCart = async (eqId) => {
    await api.delete(`/api/cart/${eqId}`);
    loadUserData();
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.warning('Enter a delivery address.');
      return;
    }
    try {
      const { data } = await api.post('/api/orders', {
        shipping_address: address,
        reward_points_to_use: user?.role === 'FARMER' ? Number(pointsToUse || 0) : 0,
      });
      toast.success(`Order ${data.order_number} confirmed (simulated)!`);
      setCartOpen(false);
      setPointsToUse(0);
      setTab('orders');
      loadCatalog();
      loadUserData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Order placement failed.');
    }
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const comparedItems = items.filter((i) => compareIds.includes(i.id));
  const maxAllowedPts = Math.min(rewardBalance, cart.max_redeemable_points || 0);

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="badge bg-amber-100 text-amber-800">Sample Demo Offers • Reward Points Eligible</span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Agricultural Equipment Marketplace</h1>
            <p className="mt-1 text-sm text-slate-600">
              Seeds, fertilizers, drip irrigation, sprayers & farm tools with partner discounts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTab('shop')} className={tab === 'shop' ? 'btn-primary py-2 text-xs' : 'btn-secondary py-2 text-xs'}>
              Browse Store
            </button>
            {user && (
              <>
                <button onClick={() => setTab('orders')} className={tab === 'orders' ? 'btn-primary py-2 text-xs' : 'btn-secondary py-2 text-xs'}>
                  <Package className="h-4 w-4" /> My Orders ({orders.length})
                </button>
                <button onClick={() => setCartOpen(true)} className="btn-secondary relative py-2 text-xs">
                  <ShoppingCart className="h-4 w-4" /> Cart ({cart.items.length})
                </button>
              </>
            )}
          </div>
        </div>

        {tab === 'shop' ? (
          <>
            {/* Search & Categories */}
            <div className="card mt-6 flex flex-col gap-3 p-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadCatalog()}
                  placeholder="Search seeds, sprayers, irrigation, brands..."
                  className="input-field pl-9"
                />
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field sm:w-56">
                <option value="All">All Categories</option>
                <option value="Seeds">Seeds</option>
                <option value="Fertilizers">Fertilizers</option>
                <option value="Irrigation">Irrigation</option>
                <option value="Sprayers">Sprayers</option>
                <option value="Farming Tools">Farming Tools</option>
                <option value="Tractors & Machinery">Tractors & Machinery</option>
                <option value="Harvesting Equipment">Harvesting Equipment</option>
              </select>
              <button onClick={loadCatalog} className="btn-primary">Search</button>
            </div>

            {/* Product Comparison Bar */}
            {comparedItems.length > 0 && (
              <div className="card mt-5 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Product Comparison ({comparedItems.length}/3)</h3>
                  <button onClick={() => setCompareIds([])} className="text-xs font-semibold text-red-600 hover:underline">Clear</button>
                </div>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  {comparedItems.map((it) => (
                    <div key={it.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                      <p className="font-bold text-slate-900">{it.name}</p>
                      <p className="text-slate-500">{it.brand} • {it.category}</p>
                      <p className="mt-1 font-extrabold text-[#105C36]">{formatINR(it.discounted_price)} <span className="line-through text-slate-400 font-normal">{formatINR(it.original_price)}</span></p>
                      <p className="mt-1 text-slate-600">Max Reward Use: {it.max_reward_points} pts</p>
                      {Object.entries(it.specs || {}).map(([k, v]) => (
                        <p key={k} className="text-slate-600"><strong>{k}:</strong> {v}</p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Catalog Grid */}
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item) => (
                <div key={item.id} className="card-hover flex flex-col overflow-hidden">
                  <div className="relative h-44 bg-emerald-50">
                    <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = '/images/equip-tools.svg'; }} />
                    {item.is_sponsored && (
                      <span className="badge absolute left-2.5 top-2.5 bg-amber-400 text-slate-900">
                        <Sparkles className="h-3 w-3" /> Sponsored
                      </span>
                    )}
                    {item.discount_percent > 0 && (
                      <span className="badge absolute right-2.5 top-2.5 bg-[#16834A] text-white">
                        {item.discount_percent}% OFF
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-bold uppercase text-[#16834A]">{item.category} • {item.brand}</p>
                    <h3 className="mt-0.5 text-sm font-bold text-slate-900">{item.name}</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{item.description}</p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-[#105C36]">{formatINR(item.discounted_price)}</span>
                      {item.original_price > item.discounted_price && (
                        <span className="text-xs text-slate-400 line-through">{formatINR(item.original_price)}</span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Stock: {item.stock} • {item.reward_eligible ? `Use up to ${item.max_reward_points} pts` : 'No pts discount'}
                    </p>

                    <div className="mt-auto flex gap-2 pt-4">
                      <button onClick={() => addToCart(item)} disabled={item.stock <= 0} className="btn-primary flex-1 py-2 text-xs">
                        <ShoppingCart className="h-3.5 w-3.5" /> Add
                      </button>
                      <button
                        onClick={() => toggleCompare(item.id)}
                        className={`btn-secondary px-2.5 py-2 text-xs ${compareIds.includes(item.id) ? 'border-[#16834A] bg-[#F2FAF4]' : ''}`}
                      >
                        {compareIds.includes(item.id) ? <Check className="h-3.5 w-3.5" /> : 'Compare'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <div className="card p-12 text-center text-slate-500">No equipment orders placed yet.</div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-slate-900">{o.order_number}</p>
                      <p className="text-xs text-slate-500">{new Date(o.created_at).toLocaleString()} • Simulated Sandbox Order</p>
                    </div>
                    <span className="badge bg-[#16834A]/15 text-[#105C36]">{o.status}</span>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-700">
                    {o.items.map((it) => (
                      <p key={it.id} className="flex justify-between">
                        <span>{it.product_name} × {it.quantity}</span>
                        <span className="font-semibold">{formatINR(it.total_price)}</span>
                      </p>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between border-t border-slate-100 pt-3 text-sm">
                    <span className="text-xs text-slate-500">Ship to: {o.shipping_address}</span>
                    <div className="text-right">
                      {o.reward_discount > 0 && (
                        <p className="text-xs font-semibold text-[#16834A]">Reward discount: -{formatINR(o.reward_discount)}</p>
                      )}
                      <p className="font-extrabold text-slate-900">Final: {formatINR(o.final_amount)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setCartOpen(false)} />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-lg font-bold text-slate-900">Shopping Cart</h2>
              <button onClick={() => setCartOpen(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {cart.items.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-500">Your cart is empty.</p>
              ) : (
                <div className="space-y-3">
                  {cart.items.map((ci) => (
                    <div key={ci.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{ci.equipment.name}</p>
                        <p className="text-xs text-slate-500">Qty {ci.quantity} × {formatINR(ci.equipment.discounted_price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#105C36]">{formatINR(ci.line_total)}</span>
                        <button onClick={() => removeFromCart(ci.equipment_id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {cart.items.length > 0 && (
              <form onSubmit={placeOrder} className="space-y-3 border-t border-slate-200 bg-[#F7FAF7] p-5">
                {user?.role === 'FARMER' && maxAllowedPts > 0 && (
                  <div className="rounded-xl border border-emerald-200 bg-white p-3">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#105C36]">
                      <Award className="h-4 w-4" /> Apply Reward Points (Avail: {rewardBalance} | Max: {maxAllowedPts})
                    </p>
                    <input
                      type="number"
                      min={0}
                      max={maxAllowedPts}
                      value={pointsToUse}
                      onChange={(e) => setPointsToUse(Math.min(maxAllowedPts, Math.max(0, Number(e.target.value))))}
                      className="input-field mt-2 py-1.5 text-xs"
                    />
                  </div>
                )}
                <div>
                  <label className="label-field">Delivery Address</label>
                  <input required value={address} onChange={(e) => setAddress(e.target.value)} className="input-field" placeholder="Village / Street, District, State" />
                </div>
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span><span className="font-semibold">{formatINR(cart.subtotal)}</span>
                </div>
                {pointsToUse > 0 && (
                  <div className="flex justify-between text-sm text-[#16834A]">
                    <span>Reward Discount</span><span>-{formatINR(pointsToUse)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-slate-900">
                  <span>Total (Simulated Demo)</span><span>{formatINR(Math.max(0, cart.subtotal - pointsToUse))}</span>
                </div>
                <button type="submit" className="btn-primary w-full py-3">Place Simulated Order</button>
              </form>
            )}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}
