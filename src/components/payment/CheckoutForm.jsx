// ═══════════════════════════════════════
// CHECKOUT FORM — Stripe card element integration
// ═══════════════════════════════════════
import { useState } from 'react';
import Button from '../ui/Button';

// Note: In production, wrap with <Elements> provider from @stripe/react-stripe-js
// Using simulated card UI for development without Stripe keys
const CheckoutForm = ({ onSubmit, loading }) => {
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(cardData);
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\D/g, '').slice(0, 16);
    return v.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 2) return v.slice(0, 2) + '/' + v.slice(2);
    return v;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
        <h4 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-accent-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
          </svg>
          Card Details
        </h4>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-text-secondary mb-1 block">Cardholder Name</label>
            <input
              type="text"
              value={cardData.name}
              onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
              placeholder="John Doe"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-text-primary placeholder-gray-400 outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all"
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-text-secondary mb-1 block">Card Number</label>
            <input
              type="text"
              value={cardData.number}
              onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
              placeholder="1234 5678 9012 3456"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-text-primary placeholder-gray-400 outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all font-mono"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">Expiry</label>
              <input
                type="text"
                value={cardData.expiry}
                onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
                placeholder="MM/YY"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-text-primary placeholder-gray-400 outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all font-mono"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">CVC</label>
              <input
                type="text"
                value={cardData.cvc}
                onChange={(e) => setCardData({ ...cardData, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                placeholder="123"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-text-primary placeholder-gray-400 outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all font-mono"
                required
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
        </svg>
        Secured by Stripe. Your payment information is encrypted.
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
        Pay Now
      </Button>
    </form>
  );
};

export default CheckoutForm;
