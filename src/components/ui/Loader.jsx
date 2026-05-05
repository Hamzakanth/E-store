// ═══════════════════════════════════════
// LOADER — Loading spinner component
// ═══════════════════════════════════════

const Loader = ({ size = 'md', className = '' }) => {
  const SIZES = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`
          ${SIZES[size]} border-2 border-gray-200 border-t-accent-blue
          rounded-full animate-spin
        `}
      />
    </div>
  );
};

// Full page loader
export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="text-center">
      <Loader size="lg" />
      <p className="mt-4 text-text-secondary text-sm">Loading...</p>
    </div>
  </div>
);

export default Loader;
