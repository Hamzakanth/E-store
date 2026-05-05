// ═══════════════════════════════════════
// CHECKOUT PAGE — Real API order placement
// ═══════════════════════════════════════
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/ui/Button';
import useCart from '../../hooks/useCart';
import api from '../../api/axiosConfig';

const STEPS = ['Shipping', 'Payment', 'Review'];

const Checkout = () => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [apiError, setApiError] = useState('');
  const { items, subtotal, shipping, tax, grandTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [shippingInfo, setShippingInfo] = useState({
    fullName: '', email: '', phone: '', address: '', city: '', state: '', zip: '', country: 'US',
  });
  const [errors, setErrors] = useState({});

  const validateShipping = () => {
    const errs = {};
    if (!shippingInfo.fullName.trim()) errs.fullName = 'Full name is required';
    if (!shippingInfo.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingInfo.email)) errs.email = 'Valid email is required';
    if (!shippingInfo.phone.trim() || !/^[\d\s\-+()]{7,15}$/.test(shippingInfo.phone)) errs.phone = 'Valid phone is required';
    if (!shippingInfo.address.trim()) errs.address = 'Address is required';
    if (!shippingInfo.city.trim()) errs.city = 'City is required';
    if (!shippingInfo.zip.trim()) errs.zip = 'ZIP code is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 0 && !validateShipping()) return;
    setStep((prev) => Math.min(prev + 1, 2));
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setApiError('');
    try {
      const orderPayload = {
        items: items.map((item) => ({
          product: item.id,
          quantity: item.quantity,
          variant: item.variant,
        })),
        shippingAddress: shippingInfo,
      };

      const { data } = await api.post('/orders', orderPayload);
      setOrderId(data.data?._id?.slice(-8)?.toUpperCase() || 'CONFIRMED');
      setOrderComplete(true);
      clearCart();
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </motion.div>
          <h2 className="text-3xl font-bold text-text-primary mb-2">Order Confirmed!</h2>
          <p className="text-text-secondary mb-6">Your order <span className="font-semibold text-text-primary">#{orderId}</span> has been placed successfully.</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => navigate('/orders')}>View Orders</Button>
            <Button variant="outline" onClick={() => navigate('/products')}>Continue Shopping</Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-text-secondary mb-4">Your cart is empty</p>
          <Button onClick={() => navigate('/products')}>Browse Products</Button>
        </div>
      </div>
    );
  }

  const InputField = ({ label, name, type = 'text', placeholder }) => (
    <div>
      <label className="text-xs font-medium text-text-secondary mb-1 block">{label}</label>
      <input type={type} value={shippingInfo[name]} placeholder={placeholder}
        onChange={(e) => setShippingInfo({ ...shippingInfo, [name]: e.target.value })}
        className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none transition-all
          ${errors[name] ? 'border-danger' : 'border-gray-200 focus:border-accent-blue focus:ring-1 focus:ring-accent-blue'}`} />
      {errors[name] && <p className="text-xs text-danger mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Checkout</h1>

      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-4 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
              ${i <= step ? 'bg-accent-blue text-white' : 'bg-gray-100 text-text-secondary'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${i <= step ? 'text-text-primary' : 'text-text-secondary'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`w-12 h-0.5 ${i < step ? 'bg-accent-blue' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {apiError && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">{apiError}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Form area */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              {step === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
                  <h3 className="text-lg font-bold text-text-primary mb-4">Shipping Address</h3>
                  <InputField label="Full Name" name="fullName" placeholder="John Doe" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Email" name="email" type="email" placeholder="john@example.com" />
                    <InputField label="Phone" name="phone" placeholder="+1 (555) 000-0000" />
                  </div>
                  <InputField label="Address" name="address" placeholder="123 Main St, Apt 4" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <InputField label="City" name="city" placeholder="New York" />
                    <InputField label="State" name="state" placeholder="NY" />
                    <InputField label="ZIP Code" name="zip" placeholder="10001" />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-text-primary mb-4">Payment Method</h3>
                  <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-center">
                    <svg className="w-10 h-10 text-green-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                    </svg>
                    <p className="text-sm font-medium text-green-700 mb-1">Cash on Delivery</p>
                    <p className="text-xs text-green-600">Pay when your order arrives. No payment required now.</p>
                  </div>
                  <p className="text-xs text-text-secondary mt-4 text-center">
                    💳 Stripe card payment will be available soon. For now, all orders are placed as Cash on Delivery.
                  </p>
                </div>
              )}

              {step === 2 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-text-primary mb-6">Order Review</h3>
                  <div className="space-y-4 mb-6">
                    {items.map((item) => (
                      <div key={`${item.id}-${item.variant}`} className="flex items-center gap-3">
                        <img src={item.image} alt="" className="w-14 h-14 rounded-lg object-cover bg-gray-50" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold">{item.name}</p>
                          <p className="text-xs text-text-secondary">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold mb-2">Shipping to:</h4>
                    <p className="text-sm text-text-secondary">{shippingInfo.fullName}, {shippingInfo.address}, {shippingInfo.city} {shippingInfo.state} {shippingInfo.zip}</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-3 mt-6">
            {step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}>← Back</Button>}
            {step < 2 ? (
              <Button className="ml-auto" onClick={handleNext}>Continue →</Button>
            ) : (
              <Button className="ml-auto" size="lg" loading={loading} onClick={handlePlaceOrder}>Place Order — ${grandTotal.toFixed(2)}</Button>
            )}
          </div>
        </div>

        {/* Mini summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-20">
            <h3 className="text-lg font-bold text-text-primary mb-4">Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-text-secondary">Items ({items.length})</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-text-secondary">Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between"><span className="text-text-secondary">Tax</span><span>${tax.toFixed(2)}</span></div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-lg">
                <span>Total</span><span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
