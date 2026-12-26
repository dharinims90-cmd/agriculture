import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Gavel,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  User,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MarketMap from '../components/MarketMap';
import api, { formatINR, resolveAssetUrl } from '../services/api';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/api/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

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
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Product listing not found</h1>
          <Link to="/marketplace" className="btn-primary mt-4">Back to Marketplace</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/marketplace" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#105C36] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Marketplace
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-5">
          {/* Image */}
          <div className="lg:col-span-3">
            <div className="card overflow-hidden">
              <img
                src={resolveAssetUrl(product.primary_image)}
                alt={product.crop_name}
                className="h-[360px] w-full object-cover sm:h-[420px]"
                onError={(e) => { e.currentTarget.src = '/images/crop-default.svg'; }}
              />
            </div>

            <div className="card mt-6 p-6">
              <h2 className="text-lg font-bold text-slate-900">Crop Description</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>

              <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-500">Pickup Location Map</h3>
              <div className="mt-3">
                <MarketMap
                  markets={[{
                    crop_name: product.crop_name,
                    district: product.district,
                    state: product.state,
                    expected_price: product.expected_price,
                    latitude: product.latitude || 20.5937,
                    longitude: product.longitude || 78.9629,
                  }]}
                  height="260px"
                />
              </div>
            </div>
          </div>

          {/* Info & CTA */}
          <div className="space-y-5 lg:col-span-2">
            <div className="card p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge bg-[#F2FAF4] text-[#105C36]">{product.category}</span>
                <span className="badge bg-slate-100 text-slate-700">{product.quality}</span>
                <span className={`badge ${product.status === 'ACTIVE' ? 'bg-[#16834A] text-white' : 'bg-slate-700 text-white'}`}>
                  {product.status}
                </span>
                {product.is_demo && <span className="badge bg-amber-100 text-amber-800">Demo Listing</span>}
              </div>

              <h1 className="mt-3 text-2xl font-extrabold text-slate-900">{product.crop_name}</h1>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#F7FAF7] p-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Expected Price</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    {formatINR(product.expected_price)}
                    <span className="text-xs font-normal text-slate-500">/{product.unit}</span>
                  </p>
                </div>
                <div className="border-l border-slate-200 pl-3">
                  <p className="text-xs font-semibold uppercase text-[#16834A]">Highest Live Bid</p>
                  <p className="mt-1 text-xl font-extrabold text-[#105C36]">
                    {product.current_highest_bid ? formatINR(product.current_highest_bid) : 'None yet'}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-sm text-slate-600">
                <p className="flex items-center gap-2"><Package className="h-4 w-4 text-[#16834A]" /> <strong>Available:</strong> {product.quantity} {product.unit}</p>
                <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-[#16834A]" /> <strong>Harvest Date:</strong> {product.harvest_date}</p>
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#16834A]" /> <strong>Pickup:</strong> {product.pickup_location}, {product.district}, {product.state}</p>
                <p className="flex items-center gap-2"><Gavel className="h-4 w-4 text-[#16834A]" /> <strong>Bids:</strong> {product.bid_count} bids from {product.unique_bidders} bidder(s)</p>
              </div>

              {product.min_acceptable_price && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-[#F2FAF4] p-3 text-xs font-semibold text-[#105C36]">
                  Owner-Only Minimum Acceptable Price: {formatINR(product.min_acceptable_price)}/{product.unit}
                </div>
              )}

              <Link to={`/products/${product.id}/bid`} className="btn-primary mt-6 w-full py-3.5 text-base">
                <Gavel className="h-5 w-5" />
                {product.status === 'ACTIVE' ? 'Open Live Bidding Room' : 'View Final Bid History'}
              </Link>
            </div>

            {/* Farmer card */}
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Seller Information</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2FAF4] text-[#105C36]">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <p className="flex items-center gap-1.5 font-bold text-slate-900">
                    {product.farmer_name}
                    {product.farmer_verified && <BadgeCheck className="h-4 w-4 text-[#16834A]" />}
                  </p>
                  <p className="text-xs text-slate-500">
                    {product.farmer_village ? `${product.farmer_village}, ` : ''}{product.district}, {product.state}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-[#105C36]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Direct farmer listing — zero intermediary commission fees.
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
