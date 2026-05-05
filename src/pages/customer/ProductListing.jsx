// ═══════════════════════════════════════
// PRODUCT LISTING — API-connected with filters
// ═══════════════════════════════════════
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../../components/ui/ProductCard';
import api from '../../api/axiosConfig';

const BRANDS = [
  { id: 'apple', name: 'Apple' }, { id: 'samsung', name: 'Samsung' },
  { id: 'oppo', name: 'OPPO' }, { id: 'xiaomi', name: 'Xiaomi' },
];
const CATEGORIES = ['Smartphones', 'Laptops', 'Tablets', 'Wearables', 'Audio', 'Accessories'];

const ProductListing = () => {
  const [searchParams] = useSearchParams();
  const brandParam = searchParams.get('brand') || '';
  const searchQuery = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 9;

  const [filters, setFilters] = useState({
    brand: brandParam,
    category: '',
    priceRange: [0, 3000],
    rating: 0,
    inStock: false,
  });
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFilters, setMobileFilters] = useState(false);

  // Sync brand param from URL
  useEffect(() => {
    setFilters((prev) => ({ ...prev, brand: brandParam }));
    setCurrentPage(1);
  }, [brandParam]);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', currentPage);
        params.set('limit', perPage);
        if (filters.brand) params.set('brand', filters.brand);
        if (filters.category) params.set('category', filters.category);
        if (filters.rating) params.set('rating', filters.rating);
        if (filters.inStock) params.set('inStock', 'true');
        if (filters.priceRange[1] < 3000) params.set('maxPrice', filters.priceRange[1]);
        if (searchQuery) params.set('search', searchQuery);

        const sortMap = { 'price-low': 'price-low', 'price-high': 'price-high', 'rating': 'rating', 'newest': 'newest' };
        params.set('sort', sortMap[sortBy] || 'newest');

        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data.data || []);
        setTotal(data.count || 0);
      } catch (err) {
        console.error('Fetch products error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [filters, sortBy, currentPage, searchQuery]);

  const totalPages = Math.ceil(total / perPage);

  const normalize = (p) => ({
    id: p._id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    price: p.price,
    discountPrice: p.discountPrice,
    rating: p.rating,
    numReviews: p.numReviews,
    image: p.images?.[0]?.url || '',
    isNew: p.isNew,
    stock: p.stock,
  });

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-text-primary mb-3">Brand</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="brand" checked={!filters.brand} onChange={() => { setFilters({ ...filters, brand: '' }); setCurrentPage(1); }} className="accent-accent-blue" />
            <span className="text-sm text-text-secondary">All Brands</span>
          </label>
          {BRANDS.map((b) => (
            <label key={b.id} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="brand" checked={filters.brand === b.id} onChange={() => { setFilters({ ...filters, brand: b.id }); setCurrentPage(1); }} className="accent-accent-blue" />
              <span className="text-sm text-text-secondary">{b.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-text-primary mb-3">Category</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="cat" checked={!filters.category} onChange={() => { setFilters({ ...filters, category: '' }); setCurrentPage(1); }} className="accent-accent-blue" />
            <span className="text-sm text-text-secondary">All</span>
          </label>
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="cat" checked={filters.category === c} onChange={() => { setFilters({ ...filters, category: c }); setCurrentPage(1); }} className="accent-accent-blue" />
              <span className="text-sm text-text-secondary">{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-text-primary mb-3">Price Range</h4>
        <input type="range" min={0} max={3000} step={50} value={filters.priceRange[1]}
          onChange={(e) => setFilters({ ...filters, priceRange: [0, Number(e.target.value)] })}
          className="w-full accent-accent-blue" />
        <div className="flex justify-between text-xs text-text-secondary mt-1">
          <span>$0</span><span>${filters.priceRange[1].toLocaleString()}</span>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-text-primary mb-3">Min Rating</h4>
        <div className="flex gap-1">
          {[0, 3, 4, 4.5].map((r) => (
            <button key={r} onClick={() => setFilters({ ...filters, rating: r })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors
                ${filters.rating === r ? 'bg-accent-blue text-white' : 'bg-gray-100 text-text-secondary'}`}>
              {r === 0 ? 'All' : `${r}+★`}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={filters.inStock} onChange={(e) => setFilters({ ...filters, inStock: e.target.checked })} className="accent-accent-blue w-4 h-4 rounded" />
        <span className="text-sm text-text-secondary">In Stock Only</span>
      </label>

      <button onClick={() => { setFilters({ brand: '', category: '', priceRange: [0, 3000], rating: 0, inStock: false }); setCurrentPage(1); }}
        className="text-sm text-accent-blue hover:underline cursor-pointer">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
            {searchQuery ? `Results for "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="text-text-secondary text-sm mt-1">{total} products found</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileFilters(true)} className="lg:hidden px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium cursor-pointer">Filters</button>
          <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-text-primary outline-none cursor-pointer">
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low-High</option>
            <option value="price-high">Price: High-Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="flex gap-8">
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-20 bg-white rounded-2xl p-6 border border-gray-100"><FilterSidebar /></div>
        </aside>

        <main className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-3 border-accent-blue border-t-transparent rounded-full animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="text-xl font-semibold text-text-primary mb-2">No products found</h3>
              <p className="text-text-secondary">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((product, i) => (
                <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <ProductCard product={normalize(product)} />
                </motion.div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button key={page} onClick={() => { setCurrentPage(page); window.scrollTo(0, 0); }}
                  className={`w-10 h-10 rounded-full text-sm font-semibold transition-colors cursor-pointer
                    ${page === currentPage ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}>
                  {page}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileFilters(false)} />
          <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            className="absolute left-0 top-0 bottom-0 w-80 bg-white shadow-2xl p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">Filters</h3>
              <button onClick={() => setMobileFilters(false)} className="p-1 cursor-pointer">✕</button>
            </div>
            <FilterSidebar />
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ProductListing;
