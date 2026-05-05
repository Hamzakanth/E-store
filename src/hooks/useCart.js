// ═══════════════════════════════════════
// useCart HOOK — Cart convenience wrapper with auth awareness
// ═══════════════════════════════════════
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';

const useCart = () => {
  const items = useCartStore((s) => s.items);
  const addItemRaw = useCartStore((s) => s.addItem);
  const removeItemRaw = useCartStore((s) => s.removeItem);
  const updateQtyRaw = useCartStore((s) => s.updateQty);
  const clearCartRaw = useCartStore((s) => s.clearCart);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const addItem = (product, variant, qty) => addItemRaw(product, variant, qty, isAuthenticated);
  const removeItem = (id, variant) => removeItemRaw(id, variant, isAuthenticated);
  const updateQty = (id, variant, qty) => updateQtyRaw(id, variant, qty, isAuthenticated);
  const clearCart = () => clearCartRaw(isAuthenticated);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const subtotal = total;
  const shipping = total > 100 ? 0 : 9.99;
  const tax = total * 0.08;
  const grandTotal = subtotal + shipping + tax;

  return {
    items,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    total,
    itemCount,
    subtotal,
    shipping,
    tax,
    grandTotal,
  };
};

export default useCart;
