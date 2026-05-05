// ═══════════════════════════════════════
// APP — Main application with routing & session restore
// ═══════════════════════════════════════
import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminSidebar from './components/layout/AdminSidebar';
import ChatBox from './components/chat/ChatBox';
import { PageLoader } from './components/ui/Loader';
import useAuthStore from './store/authStore';
import useCartStore from './store/cartStore';

// ── Eagerly loaded pages ──
import Home from './pages/customer/Home';
import ProductListing from './pages/customer/ProductListing';
import ProductDetail from './pages/customer/ProductDetail';
import Cart from './pages/customer/Cart';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// ── Lazy loaded pages (code splitting) ──
const Checkout = lazy(() => import('./pages/customer/Checkout'));
const OrderHistory = lazy(() => import('./pages/customer/OrderHistory'));
const Profile = lazy(() => import('./pages/customer/Profile'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers'));
const AdminChat = lazy(() => import('./pages/admin/AdminChat'));

// ── Route Guards ──
const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

const AdminRoute = () => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
};

// ── Page transition wrapper ──
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

// ── Customer Layout (Navbar + Footer + Chat) ──
const CustomerLayout = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  const isAuthPage = ['/login', '/register'].includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <AnimatePresence mode="wait">
            <Outlet />
          </AnimatePresence>
        </Suspense>
      </main>
      {!isAuthPage && <Footer />}
      {!isAuthPage && isAuthenticated && <ChatBox />}
    </div>
  );
};

// ── Admin Layout (Sidebar + Content) ──
const AdminLayout = () => (
  <div className="min-h-screen bg-bg flex">
    <AdminSidebar />
    <main className="flex-1 ml-60 p-6 min-h-screen">
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait">
          <Outlet />
        </AnimatePresence>
      </Suspense>
    </main>
  </div>
);

// ── App Component ──
function App() {
  const [initializing, setInitializing] = useState(true);
  const { restoreSession, isAuthenticated } = useAuthStore();
  const { hydrateFromServer, mergeGuestCart } = useCartStore();

  // On app load: validate token + hydrate cart
  useEffect(() => {
    const init = async () => {
      await restoreSession();
      setInitializing(false);
    };
    init();
  }, []);

  // When auth changes: hydrate or merge cart
  useEffect(() => {
    if (!initializing && isAuthenticated) {
      // If there were guest cart items, merge them first
      const stored = localStorage.getItem('techverse-cart');
      const guestItems = stored ? JSON.parse(stored)?.state?.items || [] : [];
      if (guestItems.length > 0) {
        mergeGuestCart();
      } else {
        hydrateFromServer();
      }
    }
  }, [isAuthenticated, initializing]);

  if (initializing) return <PageLoader />;

  return (
    <Routes>
      {/* Customer routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/products" element={<PageTransition><ProductListing /></PageTransition>} />
        <Route path="/products/:id" element={<PageTransition><ProductDetail /></PageTransition>} />
        <Route path="/cart" element={<PageTransition><Cart /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />

        {/* Protected customer routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<PageTransition><Checkout /></PageTransition>} />
          <Route path="/orders" element={<PageTransition><OrderHistory /></PageTransition>} />
          <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
        </Route>
      </Route>

      {/* Admin routes */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
          <Route path="/admin/products" element={<PageTransition><ManageProducts /></PageTransition>} />
          <Route path="/admin/orders" element={<PageTransition><ManageOrders /></PageTransition>} />
          <Route path="/admin/users" element={<PageTransition><ManageUsers /></PageTransition>} />
          <Route path="/admin/chat" element={<PageTransition><AdminChat /></PageTransition>} />
        </Route>
      </Route>

      {/* 404 fallback */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-bg">
          <div className="text-center">
            <h1 className="text-6xl font-bold text-text-primary mb-4">404</h1>
            <p className="text-text-secondary mb-6">Page not found</p>
            <a href="/" className="text-accent-blue hover:underline font-semibold">Go Home</a>
          </div>
        </div>
      } />
    </Routes>
  );
}

export default App;
