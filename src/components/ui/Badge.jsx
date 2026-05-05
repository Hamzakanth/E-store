// ═══════════════════════════════════════
// BADGE — Brand & status badge component
// ═══════════════════════════════════════

const BRAND_STYLES = {
  apple: 'bg-black text-white',
  samsung: 'bg-samsung-blue text-white',
  oppo: 'bg-oppo-green text-white',
  xiaomi: 'bg-xiaomi-orange text-white',
};

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  'in-stock': 'bg-green-100 text-green-800',
  'out-of-stock': 'bg-red-100 text-red-800',
  new: 'bg-accent-blue text-white',
  sale: 'bg-danger text-white',
};

const Badge = ({ children, variant = 'default', brand, status, className = '' }) => {
  let styles = 'bg-gray-100 text-gray-800';

  if (brand && BRAND_STYLES[brand]) {
    styles = BRAND_STYLES[brand];
  } else if (status && STATUS_STYLES[status]) {
    styles = STATUS_STYLES[status];
  }

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
        ${styles} ${className}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;
