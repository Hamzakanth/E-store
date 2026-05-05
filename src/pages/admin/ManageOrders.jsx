// ═══════════════════════════════════════
// MANAGE ORDERS — Admin order management with API
// ═══════════════════════════════════════
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../api/axiosConfig';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const url = filter ? `/orders?status=${filter}` : '/orders';
        const { data } = await api.get(url);
        setOrders(data.data || []);
      } catch (err) {
        console.error('Fetch orders error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [filter]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders(orders.map((o) => o._id === orderId ? { ...o, status } : o));
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    }
  };

  const statusColor = (s) => ({
    pending: 'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  }[s] || 'bg-gray-100 text-gray-700');

  const filters = ['', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-3 border-accent-blue border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Orders</h1>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {filters.map((f) => (
          <button key={f || 'all'} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer capitalize
              ${filter === f ? 'bg-accent-blue text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}>
            {f || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {orders.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-text-secondary">
            No orders found
          </div>
        )}
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm font-semibold text-text-primary">#{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-text-secondary">{order.user?.name || 'N/A'} • {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColor(order.status)}`}>{order.status}</span>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-accent-blue cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <p className="font-bold text-sm">${order.total?.toFixed(2)}</p>
                <button onClick={() => setExpanded(expanded === order._id ? null : order._id)}
                  className="text-xs text-accent-blue hover:underline cursor-pointer">
                  {expanded === order._id ? 'Hide' : 'Details'}
                </button>
              </div>
            </div>

            {expanded === order._id && (
              <div className="px-5 pb-5 border-t border-gray-100 pt-4">
                <div className="space-y-2 mb-3">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-50" />
                      <span className="flex-1">{item.name} × {item.quantity}</span>
                      <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-text-secondary border-t border-gray-100 pt-3">
                  <p>Ship to: {order.shippingAddress?.fullName}, {order.shippingAddress?.address}, {order.shippingAddress?.city}</p>
                  <p className="mt-1">Payment: {order.paymentStatus} • Subtotal: ${order.subtotal?.toFixed(2)} + Tax: ${order.tax?.toFixed(2)} + Shipping: ${order.shippingCost?.toFixed(2)}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default ManageOrders;
