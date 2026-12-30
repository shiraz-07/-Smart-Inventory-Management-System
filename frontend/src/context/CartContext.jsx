import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'smartstock_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, qty = 1) => {
    if (!product || product.quantity <= 0) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        const nextQty = Math.min(product.quantity, existing.quantity + qty);
        return prev.map((i) =>
          i.productId === product._id
            ? { ...i, quantity: nextQty, maxStock: product.quantity, price: product.price }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          image: product.image?.url || '',
          categoryName: product.category?.name || '',
          maxStock: product.quantity,
          quantity: Math.min(product.quantity, qty),
        },
      ];
    });
  };

  const updateQuantity = (productId, nextQty) => {
    setItems((prev) => {
      if (nextQty <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.maxStock || 999, Math.max(1, nextQty)) }
          : i
      );
    });
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = Number(items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2));
    const shipping = subtotal === 0 ? 0 : subtotal >= 250 ? 0 : 12;
    const tax = Number((subtotal * 0.05).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));
    return { itemCount, subtotal, shipping, tax, total };
  }, [items]);

  return (
    <CartContext.Provider
      value={{ items, summary, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
