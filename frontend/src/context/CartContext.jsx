import { createContext, useCallback, useContext, useEffect, useState } from "react";
import cartApi from "../api/cartApi.js";
import { useAuth } from "../hooks/useAuth.js";

const CartContext = createContext(null);

const EMPTY_SUMMARY = {
  subtotal: 0,
  delivery_charge: 0,
  tax: 0,
  discount: 0,
  grand_total: 0,
  item_count: 0,
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [coupon, setCoupon] = useState(null);
  const [loading, setLoading] = useState(false);

  const itemCount = summary.item_count || items.reduce((sum, item) => sum + item.quantity, 0);

  const fetchCart = useCallback(async (couponCode) => {
    setLoading(true);
    try {
      const response = await cartApi.getCart(couponCode);
      const data = response.data.data || {};
      setItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
      setCoupon(data.coupon || null);
      return data;
    } catch {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      setCoupon(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      setCoupon(null);
    }
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  const addItem = useCallback(async (productId, quantity = 1) => {
    const response = await cartApi.addItem(productId, quantity);
    await fetchCart(coupon?.code);
    return response.data.data;
  }, [fetchCart, coupon]);

  const updateItem = useCallback(async (itemId, quantity) => {
    await cartApi.updateItem(itemId, quantity);
    await fetchCart(coupon?.code);
  }, [fetchCart, coupon]);

  const removeItem = useCallback(async (itemId) => {
    await cartApi.removeItem(itemId);
    await fetchCart(coupon?.code);
  }, [fetchCart, coupon]);

  const applyCoupon = useCallback(async (code) => {
    const response = await cartApi.applyCoupon(code);
    const data = response.data.data;
    setCoupon(data.coupon);
    setSummary(data.summary);
    return data;
  }, []);

  const clearCoupon = useCallback(async () => {
    setCoupon(null);
    await fetchCart();
  }, [fetchCart]);

  const clearCart = useCallback(() => {
    setItems([]);
    setSummary(EMPTY_SUMMARY);
    setCoupon(null);
  }, []);

  const value = {
    items,
    summary,
    coupon,
    loading,
    itemCount,
    fetchCart,
    addItem,
    updateItem,
    removeItem,
    applyCoupon,
    clearCoupon,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCartContext must be used within CartProvider");
  }
  return context;
}
