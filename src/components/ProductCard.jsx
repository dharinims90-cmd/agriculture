import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Calendar, Gavel, MapPin, Package } from 'lucide-react';
import { formatINR, resolveAssetUrl } from '../services/api';

export default function ProductCard({ product }) {
  const highest = product.current_highest_bid;
  const imgSrc = resolveAssetUrl(product.primary_image);

  return (
    <div className="card-hover flex flex-col overflow-hidden">
      <div className="relative h-48 w-full overflow-hidden bg-emerald-50">
        <img
          src={imgSrc}
          alt={product.crop_name}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = '/images/crop-default.svg';
          }}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="badge bg-white/95 text-[#105C36] shadow-sm">{product.quality}</span>
          {product.is_demo && (
            <span className="badge bg-amber-100/95 text-amber-800 shadow-sm">Demo</span>
          )}
        </div>
        <div className="absolute right-3 top-3">
          <span
            className={`badge shadow-sm ${
              product.status === 'ACTIVE'
                ? 'bg-[#16834A] text-white'
                : 'bg-slate-700 text-white'
            }`}
          >
            {product.status}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#16834A]">
              {product.category}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-slate-900 line-clamp-1">
              {product.crop_name}
            </h3>
          </div>
          <span className="flex items-center gap-1 rounded-lg bg-[#F2FAF4] px-2 py-1 text-xs font-semibold text-[#105C36]">
            <Gavel className="h-3.5 w-3.5" />
            {product.bid_count || 0}
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{product.farmer_name}</span>
          {product.farmer_verified && <BadgeCheck className="h-3.5 w-3.5 text-[#16834A]" />}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {product.district}, {product.state}
          </span>
          <span className="flex items-center gap-1">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            {product.quantity} {product.unit}
          </span>
          {product.harvest_date && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {product.harvest_date}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F7FAF7] p-2.5">
          <div>
            <p className="text-[10px] font-semibold uppercase text-slate-500">Expected</p>
            <p className="text-sm font-bold text-slate-800">
              {formatINR(product.expected_price)}
              <span className="text-[10px] font-normal text-slate-500">/{product.unit}</span>
            </p>
          </div>
          <div className="border-l border-slate-200 pl-2">
            <p className="text-[10px] font-semibold uppercase text-[#16834A]">Highest Bid</p>
            <p className="text-sm font-extrabold text-[#105C36]">
              {highest ? (
                <>
                  {formatINR(highest)}
                  <span className="text-[10px] font-normal text-slate-500">/{product.unit}</span>
                </>
              ) : (
                <span className="text-xs font-medium text-slate-400">No bids yet</span>
              )}
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Link to={`/products/${product.id}`} className="btn-secondary flex-1 py-2 text-xs">
            View Details
          </Link>
          <Link
            to={`/products/${product.id}/bid`}
            className="btn-primary flex-1 py-2 text-xs"
          >
            {product.status === 'ACTIVE' ? 'Live Bid' : 'Bid Log'}
          </Link>
        </div>
      </div>
    </div>
  );
}
