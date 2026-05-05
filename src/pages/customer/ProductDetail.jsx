// ═══════════════════════════════════════
// PRODUCT DETAIL — API-connected with specs and cart
// ═══════════════════════════════════════
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ProductCard from '../../components/ui/ProductCard';
import useCart from '../../hooks/useCart';
import api from '../../api/axiosConfig';

const ProductDetail = () => {
  const { id } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [showAdded, setShowAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.data);

        // Fetch related by brand
        if (data.data?.brand) {
          const relRes = await api.get(`/products?brand=${data.data.brand}&limit=4`);
          setRelated((relRes.data.data || []).filter((p) => p._id !== id));
        }
      } catch (err) {
        console.error('Fetch product error:', err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    setQuantity(1);
    setSelectedColor(0);
    setActiveTab('description');
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-3 border-accent-blue border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">😕</p>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Product Not Found</h2>
          <Link to="/products"><Button>Back to Products</Button></Link>
        </div>
      </div>
    );
  }

  const brandNames = { apple: 'Apple', samsung: 'Samsung', oppo: 'OPPO', xiaomi: 'Xiaomi' };
  const discount = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;
  const mainImage = product.images?.[0]?.url || '';

  // Normalize specs from Map to entries
  const specs = product.specs instanceof Map
    ? Object.fromEntries(product.specs)
    : (typeof product.specs === 'object' ? product.specs : {});

  const handleAddToCart = () => {
    addItem({
      id: product._id,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      image: mainImage,
      brand: product.brand,
    }, product.colors?.[selectedColor], quantity);
    setShowAdded(true);
    setTimeout(() => setShowAdded(false), 2000);
  };

  const normalize = (p) => ({
    id: p._id, name: p.name, brand: p.brand, price: p.price,
    discountPrice: p.discountPrice, rating: p.rating, numReviews: p.numReviews,
    image: p.images?.[0]?.url || '', isNew: p.isNew,
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-text-secondary mb-8">
        <Link to="/" className="hover:text-text-primary">Home</Link><span>/</span>
        <Link to="/products" className="hover:text-text-primary">Products</Link><span>/</span>
        <span className="text-text-primary">{product.name}</span>
      </nav>

      {/* Main section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50">
            <img src={mainImage} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-3">
            {product.images?.map((img, i) => (
              <div key={i} className="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 border-2 border-accent-blue cursor-pointer">
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <Badge brand={product.brand} className="mb-3">{brandNames[product.brand]}</Badge>
          {product.isNew && <Badge status="new" className="ml-2">New</Badge>}

          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-2">{product.name}</h1>
          <p className="text-sm text-text-secondary mb-4">SKU: {product.sku}</p>

          <div className="flex items-center gap-2 mb-6">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg key={star} className={`w-5 h-5 ${star <= Math.round(product.rating) ? 'text-yellow-400' : 'text-gray-200'}`}
                  fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-text-primary font-medium">{product.rating}</span>
            <span className="text-sm text-text-secondary">({product.numReviews?.toLocaleString()} reviews)</span>
          </div>

          <div className="flex items-center gap-3 mb-8">
            <span className="text-3xl font-bold text-text-primary">${(product.discountPrice || product.price).toLocaleString()}</span>
            {product.discountPrice && (
              <>
                <span className="text-lg text-text-secondary line-through">${product.price.toLocaleString()}</span>
                <Badge status="sale">-{discount}%</Badge>
              </>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-text-primary mb-3">
                Color: <span className="font-normal text-text-secondary">{product.colors[selectedColor]}</span>
              </h4>
              <div className="flex gap-2">
                {product.colors.map((color, i) => (
                  <button key={i} onClick={() => setSelectedColor(i)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all cursor-pointer
                      ${i === selectedColor ? 'border-accent-blue bg-accent-blue/5 text-accent-blue' : 'border-gray-200 text-text-secondary hover:border-gray-300'}`}>
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-8">
            <h4 className="text-sm font-semibold text-text-primary mb-3">Quantity</h4>
            <div className="flex items-center gap-3">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-text-primary hover:bg-gray-200 transition-colors cursor-pointer">−</button>
              <span className="w-12 text-center font-semibold text-text-primary">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-text-primary hover:bg-gray-200 transition-colors cursor-pointer">+</button>
              <span className="text-sm text-text-secondary ml-2">{product.stock} in stock</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" size="lg" className="flex-1" onClick={handleAddToCart}>
              {showAdded ? '✓ Added!' : 'Add to Cart'}
            </Button>
            <Link to="/checkout" className="flex-1">
              <Button variant="primary" size="lg" className="w-full" onClick={handleAddToCart}>Buy Now</Button>
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4">
            {[{ icon: '🚚', label: 'Free Shipping' }, { icon: '🔄', label: '30-Day Returns' }, { icon: '🛡️', label: '2-Year Warranty' }].map((f) => (
              <div key={f.label} className="text-center p-3 rounded-xl bg-gray-50">
                <span className="text-xl mb-1 block">{f.icon}</span>
                <span className="text-[11px] text-text-secondary font-medium">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-16">
        <div className="flex gap-1 border-b border-gray-200 mb-6">
          {['description', 'specs', 'reviews'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-semibold capitalize transition-colors cursor-pointer
                ${activeTab === tab ? 'text-accent-blue border-b-2 border-accent-blue' : 'text-text-secondary hover:text-text-primary'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none"><p className="text-text-secondary leading-relaxed">{product.description}</p></div>
        )}
        {activeTab === 'specs' && Object.keys(specs).length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(specs).map(([key, val]) => (
              <div key={key} className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
                <span className="text-sm font-semibold text-text-primary w-32 shrink-0">{key}</span>
                <span className="text-sm text-text-secondary">{val}</span>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'reviews' && (
          <div className="text-center py-12">
            <p className="text-3xl mb-2">⭐</p>
            <p className="text-text-secondary">{product.numReviews} reviews — Review submission coming soon.</p>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-text-primary mb-6">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p._id} product={normalize(p)} />)}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ProductDetail;
