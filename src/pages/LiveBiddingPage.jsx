import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Clock,
  Gavel,
  Loader2,
  Radio,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Navbar from '../components/Navbar';
import api, { formatINR, resolveAssetUrl } from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

export default function LiveBiddingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [bids, setBids] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState('');

  const [bidForm, setBidForm] = useState({
    bid_amount: '',
    quantity_offered: '',
    delivery_requirements: 'Farm-gate pickup within 48 hours',
    notes: '',
  });

  const loadData = async () => {
    try {
      const [pRes, bRes] = await Promise.all([
        api.get(`/api/products/${id}`),
        api.get(`/api/bids/product/${id}`),
      ]);
      setProduct(pRes.data);
      setBids(bRes.data.bids || []);
      setHistory(bRes.data.history || []);
      const baseNext = Number(pRes.data.current_highest_bid || pRes.data.expected_price) + 50;
      setBidForm((prev) => ({
        ...prev,
        bid_amount: prev.bid_amount || String(baseNext),
        quantity_offered: prev.quantity_offered || String(pRes.data.quantity),
      }));
    } catch {
      toast.error('Unable to load bidding room.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const socket = getSocket();
    socket.emit('join_product', { product_id: Number(id) });

    const onBidUpdate = (payload) => {
      if (Number(payload.product_id) === Number(id)) {
        toast.info(`Live Bid Update: ${formatINR(payload.current_highest_bid)}`);
        loadData();
      }
    };
    const onClosed = (payload) => {
      if (Number(payload.product_id) === Number(id)) {
        toast.success(`Listing closed! Winning price: ${formatINR(payload.final_price)}`);
        loadData();
      }
    };

    socket.on('bid_updated', onBidUpdate);
    socket.on('listing_closed', onClosed);
    return () => {
      socket.emit('leave_product', { product_id: Number(id) });
      socket.off('bid_updated', onBidUpdate);
      socket.off('listing_closed', onClosed);
    };
  }, [id]);

  // Real countdown timer strictly from backend bid_end_time
  useEffect(() => {
    if (!product?.bid_end_time || product.status !== 'ACTIVE') {
      setCountdown('');
      return;
    }
    const tick = () => {
      const diff = new Date(product.bid_end_time).getTime() - Date.now();
      if (diff <= 0) {
        setCountdown('Ended');
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${d}d ${h}h ${m}m ${s}s`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [product?.bid_end_time, product?.status]);

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning('Please login as a buyer to place a bid.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/bids', {
        product_id: Number(id),
        bid_amount: Number(bidForm.bid_amount),
        quantity_offered: Number(bidForm.quantity_offered),
        delivery_requirements: bidForm.delivery_requirements,
        notes: bidForm.notes || undefined,
      });
      toast.success('Competitive bid submitted live!');
      setBidForm((prev) => ({
        ...prev,
        bid_amount: String(Number(prev.bid_amount) + 50),
        notes: '',
      }));
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Bid rejected.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAccept = async (bidId) => {
    try {
      const { data } = await api.post(`/api/bids/${bidId}/accept`);
      toast.success(data.message || 'Bid accepted! Listing closed.');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not accept bid.');
    }
  };

  const handleReject = async (bidId) => {
    try {
      await api.post(`/api/bids/${bidId}/reject`);
      toast.info('Bid rejected.');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not reject bid.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7FAF7]">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#16834A]" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F7FAF7]">
        <Navbar />
        <div className="p-16 text-center">Listing not found.</div>
      </div>
    );
  }

  const isOwner = user && (user.id === product.farmer_id || user.role === 'ADMIN');
  const chartData = [...history]
    .reverse()
    .filter((h) => h.action !== 'REJECTED')
    .map((h, i) => ({
      step: `#${i + 1}`,
      amount: h.amount,
      buyer: h.buyer_name,
    }));

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to={`/products/${id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#105C36] hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Product Details
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-[#105C36]">
            <Radio className="h-3.5 w-3.5 animate-pulse text-[#16834A]" />
            {product.status === 'ACTIVE' ? 'LIVE AUCTION ROOM (Socket.IO)' : 'AUCTION CLOSED'}
          </span>
        </div>

        {/* Top Ticker Header */}
        <div className="card mt-4 grid gap-4 p-5 lg:grid-cols-5">
          <div className="flex items-center gap-4 lg:col-span-2">
            <img
              src={resolveAssetUrl(product.primary_image)}
              alt={product.crop_name}
              className="h-20 w-20 rounded-2xl object-cover"
              onError={(e) => { e.currentTarget.src = '/images/crop-default.svg'; }}
            />
            <div>
              <p className="text-xs font-bold uppercase text-[#16834A]">{product.category} • {product.quality}</p>
              <h1 className="text-xl font-extrabold text-slate-900">{product.crop_name}</h1>
              <p className="text-xs text-slate-500">
                {product.quantity} {product.unit} • {product.district}, {product.state}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F2FAF4] p-3">
            <p className="text-[11px] font-bold uppercase text-[#16834A]">Current Highest Bid</p>
            <p className="mt-1 text-2xl font-extrabold text-[#105C36]">
              {product.current_highest_bid ? formatINR(product.current_highest_bid) : '—'}
            </p>
            <p className="text-[10px] text-slate-500">per {product.unit}</p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-bold uppercase text-slate-500">Expected Price</p>
            <p className="mt-1 text-xl font-bold text-slate-800">{formatINR(product.expected_price)}</p>
            <p className="text-[10px] text-slate-500">
              <Users className="mr-1 inline h-3 w-3" /> {product.unique_bidders} bidder(s) • {bids.length} offers
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-3">
            <p className="text-[11px] font-bold uppercase text-amber-800">
              <Clock className="mr-1 inline h-3.5 w-3.5" /> Time Remaining
            </p>
            <p className="mt-1 font-mono text-lg font-extrabold text-amber-900">
              {product.status !== 'ACTIVE' ? 'CLOSED' : countdown || 'Open-ended'}
            </p>
            <p className="text-[10px] text-amber-700">
              {product.bid_end_time ? `Ends ${new Date(product.bid_end_time).toLocaleDateString()}` : 'Manual farmer close'}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Bid Form / Owner Notice */}
          <div className="space-y-6 lg:col-span-1">
            {product.status === 'ACTIVE' && user?.role === 'BUYER' ? (
              <form onSubmit={handlePlaceBid} className="card p-5">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Gavel className="h-5 w-5 text-[#16834A]" /> Place / Increase Bid
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Must be strictly higher than{' '}
                  <strong>{formatINR(product.current_highest_bid || 0)}</strong>/{product.unit}.
                </p>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="label-field">Bid Amount (₹ / {product.unit})</label>
                    <input
                      type="number"
                      step="1"
                      required
                      min={(product.current_highest_bid || 0) + 1}
                      value={bidForm.bid_amount}
                      onChange={(e) => setBidForm({ ...bidForm, bid_amount: e.target.value })}
                      className="input-field font-bold text-[#105C36]"
                    />
                  </div>
                  <div>
                    <label className="label-field">Quantity Offered (max {product.quantity} {product.unit})</label>
                    <input
                      type="number"
                      step="0.5"
                      required
                      min="1"
                      max={product.quantity}
                      value={bidForm.quantity_offered}
                      onChange={(e) => setBidForm({ ...bidForm, quantity_offered: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Delivery Requirements</label>
                    <input
                      type="text"
                      value={bidForm.delivery_requirements}
                      onChange={(e) => setBidForm({ ...bidForm, delivery_requirements: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Notes (Optional)</label>
                    <textarea
                      rows={2}
                      value={bidForm.notes}
                      onChange={(e) => setBidForm({ ...bidForm, notes: e.target.value })}
                      className="input-field"
                      placeholder="Quality checks, bagging preferences..."
                    />
                  </div>

                  <div className="rounded-xl bg-[#F2FAF4] p-3 text-xs font-semibold text-[#105C36]">
                    Total Offer Value: {formatINR(Number(bidForm.bid_amount || 0) * Number(bidForm.quantity_offered || 0))}
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gavel className="h-4 w-4" />}
                    Submit Live Bid
                  </button>
                </div>
              </form>
            ) : (
              <div className="card p-5">
                <h2 className="text-lg font-bold text-slate-900">Bidding Controls</h2>
                {product.status !== 'ACTIVE' ? (
                  <p className="mt-2 text-sm text-slate-600">
                    This listing is <strong>CLOSED</strong>. No further bids can be placed.
                  </p>
                ) : isOwner ? (
                  <div className="mt-2 space-y-2 text-sm text-slate-600">
                    <p>You are the listing owner. Compare buyer offers on the right and click <strong>Accept</strong> or <strong>Reject</strong>.</p>
                    <p className="rounded-xl bg-[#F2FAF4] p-3 text-xs font-semibold text-[#105C36]">
                      Minimum Acceptable Price: {formatINR(product.min_acceptable_price)}/{product.unit}
                    </p>
                  </div>
                ) : (
                  <div className="mt-2 space-y-3">
                    <p className="text-sm text-slate-600">
                      Only authenticated <strong>BUYER</strong> accounts can submit competitive bids.
                    </p>
                    {!user && (
                      <Link to="/login" className="btn-primary w-full">Sign In as Buyer</Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Price Progression Chart */}
            {chartData.length > 0 && (
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <TrendingUp className="h-4 w-4 text-[#16834A]" /> Bid Progression
                </h3>
                <div className="mt-3 h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                      <Tooltip formatter={(v) => formatINR(v)} />
                      <Area type="monotone" dataKey="amount" stroke="#16834A" fill="#BCE6CC" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Live Bids Table & History */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="text-lg font-bold text-slate-900">Live Competitive Bids ({bids.length})</h2>
                <span className="text-xs font-medium text-slate-500">Sorted highest first</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Buyer</th>
                      <th className="px-4 py-3">Bid / {product.unit}</th>
                      <th className="px-4 py-3">Qty</th>
                      <th className="px-4 py-3">Delivery</th>
                      <th className="px-4 py-3">Status</th>
                      {isOwner && product.status === 'ACTIVE' && <th className="px-4 py-3 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bids.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                          No bids yet. Be the first buyer to bid!
                        </td>
                      </tr>
                    ) : (
                      bids.map((b, idx) => (
                        <tr key={b.id} className={idx === 0 && product.status === 'ACTIVE' ? 'bg-[#F2FAF4]/60' : ''}>
                          <td className="px-4 py-3">
                            <p className="flex items-center gap-1 font-bold text-slate-900">
                              {b.buyer_name}
                              {b.buyer_verified && <BadgeCheck className="h-3.5 w-3.5 text-[#16834A]" />}
                            </p>
                            <p className="text-xs text-slate-500">{b.buyer_business_type}</p>
                          </td>
                          <td className="px-4 py-3 font-extrabold text-[#105C36]">
                            {formatINR(b.bid_amount)}
                            <p className="text-[10px] font-normal text-slate-500">Total {formatINR(b.total_value)}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-700">{b.quantity_offered} {product.unit}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{b.delivery_requirements || 'Standard'}</td>
                          <td className="px-4 py-3">
                            <span className={`badge ${
                              b.status === 'ACCEPTED'
                                ? 'bg-emerald-600 text-white'
                                : b.status === 'PENDING'
                                ? 'bg-[#16834A]/15 text-[#105C36]'
                                : b.status === 'OUTBID'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {b.status}
                            </span>
                          </td>
                          {isOwner && product.status === 'ACTIVE' && (
                            <td className="px-4 py-3 text-right">
                              {b.status !== 'REJECTED' && (
                                <div className="inline-flex gap-1.5">
                                  <button
                                    onClick={() => handleAccept(b.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#16834A] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#105C36]"
                                  >
                                    <Check className="h-3.5 w-3.5" /> Accept
                                  </button>
                                  <button
                                    onClick={() => handleReject(b.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                                  >
                                    <X className="h-3.5 w-3.5" /> Reject
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Complete Bid Audit History */}
            <div className="card p-5">
              <h3 className="text-sm font-bold text-slate-900">Complete Bid Audit History</h3>
              <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500">No activity recorded yet.</p>
                ) : (
                  history.map((h) => (
                    <div key={h.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs">
                      <span>
                        <strong className="text-slate-800">{h.buyer_name}</strong>{' '}
                        <span className="font-semibold text-[#16834A]">{h.action}</span>{' '}
                        <strong>{formatINR(h.amount)}</strong>
                      </span>
                      <span className="text-slate-400">
                        {h.created_at ? new Date(h.created_at).toLocaleString() : ''}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
