// ═══════════════════════════════════════
// HOME PAGE — Hero, featured, flash sale, new arrivals (API-fed)
// ═══════════════════════════════════════
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../../components/ui/ProductCard';
import Button from '../../components/ui/Button';
import api from '../../api/axiosConfig';

const BRANDS = [
  { id: 'apple', name: 'Apple', accent: '#0071E3' },
  { id: 'samsung', name: 'Samsung', accent: '#1428A0' },
  { id: 'oppo', name: 'OPPO', accent: '#1DB954' },
  { id: 'xiaomi', name: 'Xiaomi', accent: '#FF6900' },
];

const HERO_SLIDES = [
  { brand: 'apple', title: 'iPhone 16 Pro', subtitle: 'Titanium. So strong. So light. So Pro.', gradient: 'from-gray-900 via-gray-800 to-black', accent: '#0071E3' },
  { brand: 'samsung', title: 'Galaxy S24 Ultra', subtitle: 'The ultimate Galaxy AI experience.', gradient: 'from-blue-950 via-blue-900 to-indigo-950', accent: '#1428A0' },
  { brand: 'oppo', title: 'Find X7 Ultra', subtitle: 'Photography reimagined with Hasselblad.', gradient: 'from-emerald-950 via-emerald-900 to-green-950', accent: '#1DB954' },
  { brand: 'xiaomi', title: 'Xiaomi 14 Ultra', subtitle: 'Leica optics. Every shot, a masterpiece.', gradient: 'from-orange-950 via-orange-900 to-amber-950', accent: '#FF6900' },
];

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeBrand, setActiveBrand] = useState('all');
  const [flashSaleEnd] = useState(() => new Date(Date.now() + 8 * 60 * 60 * 1000));
  const [countdown, setCountdown] = useState({ h: 0, m: 0, s: 0 });
  const scrollRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [flashSaleProducts, setFlashSaleProducts] = useState([]);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [allRes, featuredRes, newRes] = await Promise.all([
          api.get('/products?limit=50'),
          api.get('/products?featured=true&limit=8'),
          api.get('/products?isNew=true&limit=10'),
        ]);
        const allProducts = allRes.data.data || [];
        setProducts(allProducts);
        setFeatured(featuredRes.data.data || []);
        setNewArrivals(newRes.data.data || []);
        // Flash sale = products with discountPrice
        setFlashSaleProducts(allProducts.filter((p) => p.discountPrice).slice(0, 4));
      } catch (err) {
        console.error('Failed to fetch products:', err);
      }
    };
    fetchProducts();
  }, []);

  // Auto-rotate hero carousel
  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  // Flash sale countdown
  useEffect(() => {
    const tick = () => {
      const diff = flashSaleEnd - Date.now();
      if (diff <= 0) return;
      setCountdown({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [flashSaleEnd]);

  const filteredProducts = activeBrand === 'all'
    ? products.slice(0, 8)
    : products.filter((p) => p.brand === activeBrand).slice(0, 8);

  const slide = HERO_SLIDES[currentSlide];

  // Normalize product for ProductCard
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
    isFeatured: p.isFeatured,
  });

  return (
    <div className="min-h-screen">
      {/* ── HERO CAROUSEL ── */}
      <section className="relative h-[85vh] min-h-[600px] overflow-hidden -mt-14">
        <motion.div key={currentSlide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
          className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`} />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          <motion.div key={`content-${currentSlide}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] mb-4" style={{ color: slide.accent }}>
              {slide.brand === 'oppo' ? 'OPPO' : slide.brand.charAt(0).toUpperCase() + slide.brand.slice(1)}
            </p>
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold text-white mb-4 tracking-tight">{slide.title}</h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-lg mx-auto">{slide.subtitle}</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/products"><Button variant="primary" size="lg">Shop Now</Button></Link>
              <Link to={`/products?brand=${slide.brand}`}>
                <Button variant="outline" size="lg" className="!border-white/30 !text-white hover:!bg-white/10">
                  Explore {slide.brand === 'oppo' ? 'OPPO' : slide.brand.charAt(0).toUpperCase() + slide.brand.slice(1)}
                </Button>
              </Link>
            </div>
          </motion.div>
          <div className="absolute bottom-8 flex items-center gap-2">
            {HERO_SLIDES.map((_, i) => (
              <button key={i} onClick={() => setCurrentSlide(i)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${i === currentSlide ? 'w-8 bg-white' : 'w-1.5 bg-white/40'}`} />
            ))}
          </div>
        </div>
      </section>

      {/* ── BRAND FILTER TABS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-3">Shop by Brand</h2>
          <p className="text-text-secondary">Explore the latest from the world's leading tech brands</p>
        </div>
        <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
          <button onClick={() => setActiveBrand('all')}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${activeBrand === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}>All</button>
          {BRANDS.map((brand) => (
            <button key={brand.id} onClick={() => setActiveBrand(brand.id)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${activeBrand === brand.id ? 'text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
              style={activeBrand === brand.id ? { backgroundColor: brand.accent } : {}}>
              {brand.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product, i) => (
            <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <ProductCard product={normalize(product)} />
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link to="/products"><Button variant="secondary" size="lg">View All Products</Button></Link>
        </div>
      </section>

      {/* ── FLASH SALE ── */}
      <section className="bg-gradient-to-r from-red-600 via-pink-600 to-purple-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-2">⚡ Limited Time Offer</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Flash Sale</h2>
            <div className="flex items-center justify-center gap-3">
              {[
                { value: String(countdown.h).padStart(2, '0'), label: 'Hours' },
                { value: String(countdown.m).padStart(2, '0'), label: 'Minutes' },
                { value: String(countdown.s).padStart(2, '0'), label: 'Seconds' },
              ].map((t, i) => (
                <div key={i} className="text-center">
                  <div className="w-16 h-16 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <span className="text-2xl font-bold text-white font-mono">{t.value}</span>
                  </div>
                  <span className="text-[10px] text-white/60 mt-1 block">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {flashSaleProducts.map((product) => (
              <ProductCard key={product._id} product={normalize(product)} />
            ))}
          </div>
        </div>
      </section>

      {/* ── NEW ARRIVALS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-text-primary">New Arrivals</h2>
            <p className="text-text-secondary mt-1">The latest drops from top brands</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => scrollRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            <button onClick={() => scrollRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>
        </div>
        <div ref={scrollRef} className="flex gap-5 overflow-x-auto hide-scrollbar pb-4 snap-x snap-mandatory">
          {newArrivals.map((product) => (
            <div key={product._id} className="min-w-[280px] snap-start">
              <ProductCard product={normalize(product)} />
            </div>
          ))}
        </div>
      </section>

      {/* ── BRAND SHOWCASE ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BRANDS.map((brand) => (
            <Link key={brand.id} to={`/products?brand=${brand.id}`}>
              <motion.div whileHover={{ scale: 1.02 }}
                className="relative h-48 rounded-2xl overflow-hidden flex items-end p-6 cursor-pointer"
                style={{ background: `linear-gradient(135deg, ${brand.accent}22, ${brand.accent}44)` }}>
                <div>
                  <h3 className="text-2xl font-bold text-text-primary">{brand.name}</h3>
                  <p className="text-sm text-text-secondary">Shop now →</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
