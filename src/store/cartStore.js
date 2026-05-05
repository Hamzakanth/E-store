// ═══════════════════════════════════════
// CART STORE — Zustand with API sync (guest + logged-in)
// ═══════════════════════════════════════
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axiosConfig';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      _serverItems: [], // raw server cart items (have _id for PUT/DELETE)

      // ── Hydrate from server on login ──
      hydrateFromServer: async () => {
        try {
          const { data } = await api.get('/cart');
          const serverItems = (data.data?.items || []).map((i) => ({
            id: i.product?._id || i.product,
            _itemId: i._id, // server sub-doc id for update/delete
            name: i.name,
            price: i.price,
            image: i.image,
            brand: i.brand,
            variant: i.variant || null,
            quantity: i.quantity,
          }));
          set({ items: serverItems, _serverItems: data.data?.items || [] });
        } catch {
          // Silent fail — keep local cart
        }
      },

      // ── Merge guest cart into server on login ──
      mergeGuestCart: async () => {
        const guestItems = get().items;
        if (guestItems.length === 0) return;
        try {
          for (const item of guestItems) {
            await api.post('/cart', {
              productId: item.id,
              quantity: item.quantity,
              variant: item.variant,
            });
          }
          // Now hydrate from server to get authoritative state
          await get().hydrateFromServer();
        } catch {
          // Merge failed — keep local
        }
      },

      // Add item to cart
      addItem: async (product, variant = null, qty = 1, isLoggedIn = false) => {
        const items = get().items;
        const existingIdx = items.findIndex(
          (i) => i.id === product.id && i.variant === variant
        );

        if (existingIdx > -1) {
          const updated = [...items];
          updated[existingIdx].quantity += qty;
          set({ items: updated });
        } else {
          set({
            items: [
              ...items,
              {
                id: product.id,
                name: product.name,
                price: product.discountPrice || product.price,
                originalPrice: product.price,
                image: product.image,
                brand: product.brand,
                variant,
                quantity: qty,
              },
            ],
          });
        }

        // Sync to server
        if (isLoggedIn) {
          try {
            await api.post('/cart', { productId: product.id, quantity: qty, variant });
            await get().hydrateFromServer();
          } catch { /* keep local */ }
        }
      },

      // Remove item from cart
      removeItem: async (id, variant = null, isLoggedIn = false) => {
        const item = get().items.find((i) => i.id === id && i.variant === variant);
        set({
          items: get().items.filter(
            (i) => !(i.id === id && i.variant === variant)
          ),
        });

        if (isLoggedIn && item?._itemId) {
          try {
            await api.delete(`/cart/${item._itemId}`);
          } catch { /* keep local */ }
        }
      },

      // Update item quantity
      updateQty: async (id, variant, qty, isLoggedIn = false) => {
        if (qty < 1) return;
        const item = get().items.find((i) => i.id === id && i.variant === variant);
        const items = get().items.map((i) =>
          i.id === id && i.variant === variant ? { ...i, quantity: qty } : i
        );
        set({ items });

        if (isLoggedIn && item?._itemId) {
          try {
            await api.put(`/cart/${item._itemId}`, { quantity: qty });
          } catch { /* keep local */ }
        }
      },

      // Clear entire cart
      clearCart: async (isLoggedIn = false) => {
        set({ items: [], _serverItems: [] });
        if (isLoggedIn) {
          try { await api.delete('/cart'); } catch {}
        }
      },
    }),
    {
      name: 'techverse-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export default useCartStore;
