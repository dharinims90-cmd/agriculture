import React from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatINR } from '../services/api';

// Fix default Leaflet marker icons in Vite builds
const marketIcon = new L.DivIcon({
  className: 'custom-agri-marker',
  html: `<div style="background:#16834A;color:#fff;width:28px;height:28px;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.25);font-size:12px;font-weight:700;">₹</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export default function MarketMap({ markets = [], height = '360px' }) {
  const valid = markets.filter((m) => m.latitude && m.longitude);
  const center = valid.length ? [valid[0].latitude, valid[0].longitude] : [20.5937, 78.9629];

  return (
    <div style={{ height }} className="w-full overflow-hidden rounded-2xl border border-slate-200">
      <MapContainer center={center} zoom={5} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {valid.map((m, idx) => (
          <Marker key={`${m.market || m.crop_name}-${idx}`} position={[m.latitude, m.longitude]} icon={marketIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-bold text-[#105C36]">{m.market || m.best_market || m.crop_name}</p>
                <p className="text-slate-600">{m.district}, {m.state}</p>
                <p className="mt-1 font-semibold">
                  Modal: {formatINR(m.modal_price || m.best_modal_price || m.expected_price)}
                </p>
                <p className="text-[10px] text-amber-700">Sample / Historical Data</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
