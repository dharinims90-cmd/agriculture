import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, BarChart3, Loader2, MapPin, TrendingDown, TrendingUp } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MarketMap from '../components/MarketMap';
import api, { formatINR } from '../services/api';

const CROPS = ['Rice', 'Wheat', 'Tomato', 'Onion', 'Cotton', 'Sugarcane', 'Maize'];

export default function MarketIntelligencePage() {
  const [crop, setCrop] = useState('Wheat');
  const [days, setDays] = useState(45);
  const [trends, setTrends] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/api/market/trends', { params: { crop, days } }),
      api.get('/api/market/forecast', { params: { crop, horizon_days: 14 } }),
      api.get('/api/market/recommendations'),
    ])
      .then(([t, f, r]) => {
        setTrends(t.data);
        setForecast(f.data);
        setRecs(r.data.items || []);
      })
      .finally(() => setLoading(false));
  }, [crop, days]);

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="badge bg-amber-100 text-amber-800">
              Historical Demo Dataset • scikit-learn Estimates
            </span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">AI Market Intelligence</h1>
            <p className="mt-1 text-sm text-slate-600">
              Historical price analysis, market comparisons, demand trends, and baseline ML forecast ranges.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="input-field w-36 py-2 text-xs font-semibold">
              <option value={15}>Last 15 days</option>
              <option value={30}>Last 30 days</option>
              <option value={45}>Last 45 days</option>
              <option value={60}>Last 60 days</option>
            </select>
          </div>
        </div>

        {/* Honesty disclaimer banner */}
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Source Transparency:</strong> Data shown comes from <code>{trends?.source || 'DEMO_HISTORICAL_DATASET'}</code>{' '}
            (last recorded: <strong>{trends?.last_updated || '—'}</strong>). These are historical demonstration prices and statistical forecasts — NOT live mandi quotes. Configure <code>DATA_GOV_IN_API_KEY</code> in backend <code>.env</code> to integrate Agmarknet / data.gov.in / eNAM.
          </div>
        </div>

        {/* Crop selector chips */}
        <div className="mt-5 flex flex-wrap gap-2">
          {CROPS.map((c) => (
            <button
              key={c}
              onClick={() => setCrop(c)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                crop === c
                  ? 'bg-[#16834A] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-[#F2FAF4]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#16834A]" />
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* KPI Row */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card p-5">
                <p className="text-xs font-bold uppercase text-slate-500">Latest Sample Modal Price</p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {formatINR(forecast?.last_observed_modal_price)}
                </p>
                <p className="mt-1 text-xs text-slate-500">{crop} • Historical sample avg</p>
              </div>
              <div className="card p-5">
                <p className="text-xs font-bold uppercase text-slate-500">14-Day ML Forecast Trend (Estimate)</p>
                <p className={`mt-2 flex items-center gap-2 text-3xl font-extrabold ${
                  forecast?.trend === 'UP' ? 'text-[#16834A]' : forecast?.trend === 'DOWN' ? 'text-red-600' : 'text-slate-700'
                }`}>
                  {forecast?.trend === 'UP' && <TrendingUp className="h-7 w-7" />}
                  {forecast?.trend === 'DOWN' && <TrendingDown className="h-7 w-7" />}
                  {forecast?.change_percent > 0 ? `+${forecast.change_percent}%` : `${forecast?.change_percent ?? 0}%`}
                </p>
                <p className="mt-1 text-xs text-slate-500">{forecast?.model_name}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs font-bold uppercase text-slate-500">Highest Sample Mandi</p>
                <p className="mt-2 text-xl font-extrabold text-[#105C36]">
                  {trends?.market_comparison?.[0]?.market || '—'}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {trends?.market_comparison?.[0]
                    ? `${formatINR(trends.market_comparison[0].modal_price)} • ${trends.market_comparison[0].state}`
                    : ''}
                </p>
              </div>
            </div>

            {/* Historical Price Trend & Forecast */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <BarChart3 className="h-5 w-5 text-[#16834A]" /> {crop} Historical Modal Price Curve
                </h2>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trends?.series || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                      <Tooltip formatter={(v) => formatINR(v)} />
                      <Line type="monotone" dataKey="max_price" stroke="#4BB477" strokeDasharray="4 4" dot={false} name="Max" />
                      <Line type="monotone" dataKey="modal_price" stroke="#16834A" strokeWidth={3} dot={false} name="Modal" />
                      <Line type="monotone" dataKey="min_price" stroke="#94a3b8" strokeDasharray="4 4" dot={false} name="Min" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">
                    14-Day Forecast Range (Estimate)
                  </h2>
                  <span className="badge bg-[#F2FAF4] text-[#105C36] text-[10px]">Ridge Regression</span>
                </div>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={forecast?.forecasts || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                      <Tooltip formatter={(v) => formatINR(v)} />
                      <Area type="monotone" dataKey="upper_bound" stroke="#4BB477" fill="#DFF3E6" name="Upper Estimate" />
                      <Area type="monotone" dataKey="predicted_price" stroke="#105C36" fill="#BCE6CC" strokeWidth={2.5} name="Predicted" />
                      <Area type="monotone" dataKey="lower_bound" stroke="#94a3b8" fill="#ffffff" name="Lower Estimate" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Market Comparison Bar Chart + Map */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-5">
                <h2 className="text-base font-bold text-slate-900">Market-Wise Comparison ({crop})</h2>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trends?.market_comparison || []} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="market" type="category" width={140} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v) => formatINR(v)} />
                      <Bar dataKey="modal_price" fill="#16834A" radius={[0, 8, 8, 0]} name="Modal Price" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-5">
                <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
                  <MapPin className="h-5 w-5 text-[#16834A]" /> OpenStreetMap Mandi Discovery
                </h2>
                <MarketMap markets={trends?.market_comparison || []} height="288px" />
              </div>
            </div>

            {/* Best Market Recommendations */}
            <div className="card overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-base font-bold text-slate-900">Best Market Recommendations (Sample Data)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7FAF7] text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Crop</th>
                      <th className="px-4 py-3">Recommended Mandi</th>
                      <th className="px-4 py-3">State</th>
                      <th className="px-4 py-3">Sample Avg</th>
                      <th className="px-4 py-3">Best Recorded</th>
                      <th className="px-4 py-3">Spread</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recs.map((r) => (
                      <tr key={r.crop_name}>
                        <td className="px-4 py-3 font-bold">{r.crop_name}</td>
                        <td className="px-4 py-3">{r.best_market}</td>
                        <td className="px-4 py-3 text-slate-600">{r.state}</td>
                        <td className="px-4 py-3">{formatINR(r.average_modal_price)}</td>
                        <td className="px-4 py-3 font-extrabold text-[#105C36]">{formatINR(r.best_modal_price)}</td>
                        <td className="px-4 py-3"><span className="badge bg-[#F2FAF4] text-[#105C36]">+{r.premium_percent}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
