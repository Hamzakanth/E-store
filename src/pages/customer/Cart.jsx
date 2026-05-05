// ═══════════════════════════════════════
// CART PAGE — Cart items + order summary
// ═══════════════════════════════════════
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/ui/Button';
import useCart from '../../hooks/useCart';

const Cart = () => {
  const { items, removeItem, updateQty, subtotal, shipping, tax, grandTotal, itemCount } = useCart();
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="text-7xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Your cart is empty</h2>
          <p className="text-text-secondary mb-6">Looks like you haven't added anything yet.</p>
          <Link to="/products"><Button size="lg">Continue Shopping</Button></Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Shopping Cart ({itemCount})</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div key={`${item.id}-${item.variant}`}
                layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -100 }}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4"
              >
                <Link to={`/products/${item.id}`} className="w-24 h-24 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/products/${item.id}`} className="font-semibold text-text-primary text-sm hover:text-accent-blue">{item.name}</Link>
                      {item.variant && <p className="text-xs text-text-secondary mt-0.5">{item.variant}</p>}
                    </div>
                    <button onClick={() => removeItem(item.id, item.variant)} className="p-1 text-text-secondary hover:text-danger cursor-pointer">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex items-end justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(item.id, item.variant, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm hover:bg-gray-200 cursor-pointer">−</button>
                      <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.variant, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm hover:bg-gray-200 cursor-pointer">+</button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-text-primary">${(item.price * item.quantity).toLocaleString()}</p>
                      {item.quantity > 1 && <p className="text-xs text-text-secondary">${item.price.toLocaleString()} each</p>}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-20">
            <h3 className="text-lg font-bold text-text-primary mb-6">Order Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm"><span className="text-text-secondary">Subtotal</span><span className="font-medium">${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-text-secondary">Shipping</span><span className="font-medium">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-sm"><span className="text-text-secondary">Tax (8%)</span><span className="font-medium">${tax.toFixed(2)}</span></div>
              {promoApplied && <div className="flex justify-between text-sm text-green-600"><span>Promo (-10%)</span><span>-${(subtotal * 0.1).toFixed(2)}</span></div>}
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="font-bold text-text-primary">Total</span>
                <span className="font-bold text-xl text-text-primary">
                  ${(promoApplied ? grandTotal * 0.9 : grandTotal).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Promo code */}
            <div className="flex gap-2 mb-6">
              <input type="text" value={promoCode} onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code" className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-accent-blue" />
              <button onClick={() => { if (promoCode.toLowerCase() === 'tech10') setPromoApplied(true); }}
                className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-semibold hover:bg-gray-200 cursor-pointer">Apply</button>
            </div>

            <Link to="/checkout"><Button size="lg" className="w-full">Proceed to Checkout</Button></Link>

            <Link to="/products" className="block text-center mt-4 text-sm text-accent-blue hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
