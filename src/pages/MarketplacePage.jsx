import React, { useEffect, useState } from 'react';
import { Filter, Grid3X3, Loader2, Map as MapIcon, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import MarketMap from '../components/MarketMap';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function MarketplacePage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    state: 'All',
    quality: 'All',
    min_price: '',
    max_price: '',
    min_quantity: '',
    sort: 'newest',
  });

  const fetchProducts = async (p = page) => {
    setLoading(true);
    try {
      const params = { page: p, page_size: 9, sort: filters.sort, status: 'ACTIVE' };
      if (filters.search) params.search = filters.search;
      if (filters.category !== 'All') params.category = filters.category;
      if (filters.state !== 'All') params.state = filters.state;
      if (filters.quality !== 'All') params.quality = filters.quality;
      if (filters.min_price) params.min_price = filters.min_price;
      if (filters.max_price) params.max_price = filters.max_price;
      if (filters.min_quantity) params.min_quantity = filters.min_quantity;
      const { data } = await api.get('/api/products', { params });
      setProducts(data.items || []);
      setTotalPages(data.total_pages || 1);
      setTotal(data.total || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, [page, filters.sort, filters.category, filters.state, filters.quality]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts(1);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="badge bg-amber-100 text-amber-800">{t('demoDataBadge')} • Sample Listings</span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Agricultural Marketplace</h1>
            <p className="mt-1 text-sm text-slate-600">
              Showing {total} active crop listings available for direct competitive bidding.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('grid')}
              className={`btn-secondary py-2 text-xs ${view === 'grid' ? 'border-[#16834A] bg-[#F2FAF4]' : ''}`}
            >
              <Grid3X3 className="h-4 w-4" /> Grid
            </button>
            <button
              onClick={() => setView('map')}
              className={`btn-secondary py-2 text-xs ${view === 'map' ? 'border-[#16834A] bg-[#F2FAF4]' : ''}`}
            >
              <MapIcon className="h-4 w-4" /> Map View
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <form onSubmit={handleSearch} className="card mt-6 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder={t('searchCrops')}
                className="input-field pl-9"
              />
            </div>
            <select
              value={filters.category}
              onChange={(e) => { setPage(1); setFilters({ ...filters, category: e.target.value }); }}
              className="input-field"
            >
              <option value="All">All Categories</option>
              <option value="Grains">Grains</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Cash Crops">Cash Crops</option>
              <option value="Oilseeds">Oilseeds</option>
              <option value="Pulses">Pulses</option>
              <option value="Fruits">Fruits</option>
              <option value="Others">Others</option>
            </select>
            <select
              value={filters.state}
              onChange={(e) => { setPage(1); setFilters({ ...filters, state: e.target.value }); }}
              className="input-field"
            >
              <option value="All">All States</option>
              <option value="Punjab">Punjab</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Gujarat">Gujarat</option>
            </select>
            <select
              value={filters.quality}
              onChange={(e) => { setPage(1); setFilters({ ...filters, quality: e.target.value }); }}
              className="input-field"
            >
              <option value="All">All Qualities</option>
              <option value="Premium">Premium</option>
              <option value="Organic">Organic</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
            </select>
            <select
              value={filters.sort}
              onChange={(e) => { setPage(1); setFilters({ ...filters, sort: e.target.value }); }}
              className="input-field"
            >
              <option value="newest">Sort: Newest</option>
              <option value="highest_bid">Sort: Highest Bid</option>
              <option value="price_asc">Sort: Price Low → High</option>
              <option value="price_desc">Sort: Price High → Low</option>
              <option value="quantity_desc">Sort: Quantity</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="number"
              placeholder="Min Price (₹)"
              value={filters.min_price}
              onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
              className="input-field w-36 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Max Price (₹)"
              value={filters.max_price}
              onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
              className="input-field w-36 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Min Quantity"
              value={filters.min_quantity}
              onChange={(e) => setFilters({ ...filters, min_quantity: e.target.value })}
              className="input-field w-36 py-2 text-xs"
            />
            <button type="submit" className="btn-primary py-2 text-xs">
              <Filter className="h-3.5 w-3.5" /> Apply Filters
            </button>
            <button
              type="button"
              onClick={() => {
                setFilters({ search: '', category: 'All', state: 'All', quality: 'All', min_price: '', max_price: '', min_quantity: '', sort: 'newest' });
                setPage(1);
                setTimeout(() => fetchProducts(1), 0);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-[#16834A]"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#16834A]" />
          </div>
        ) : view === 'map' ? (
          <div className="mt-6">
            <MarketMap markets={products} height="520px" />
          </div>
        ) : products.length === 0 ? (
          <div className="card mt-6 p-12 text-center">
            <p className="text-lg font-bold text-slate-800">No crops matched your filters</p>
            <p className="mt-1 text-sm text-slate-500">Try clearing your search or adjusting price filters.</p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-secondary py-2 text-xs"
                >
                  Previous
                </button>
                <span className="px-3 text-sm font-semibold text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary py-2 text-xs"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
