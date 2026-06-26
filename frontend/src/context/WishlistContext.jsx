import { createContext, useCallback, useContext, useEffect, useState } from "react";
import wishlistApi from "../api/wishlistApi.js";
import { useAuth } from "../hooks/useAuth.js";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const response = await wishlistApi.getAll();
      setItems(response.data.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    } else {
      setItems([]);
    }
  }, [isAuthenticated, fetchWishlist]);

  const addItem = useCallback(async (productId) => {
    await wishlistApi.add(productId);
    await fetchWishlist();
  }, [fetchWishlist]);

  const removeItem = useCallback(async (itemId) => {
    await wishlistApi.remove(itemId);
    await fetchWishlist();
  }, [fetchWishlist]);

  const moveToCart = useCallback(async (itemId) => {
    await wishlistApi.moveToCart(itemId);
    await fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (productId) => items.some((item) => item.product?.id === productId),
    [items]
  );

  const value = {
    items,
    loading,
    itemCount: items.length,
    fetchWishlist,
    addItem,
    removeItem,
    moveToCart,
    isInWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlistContext() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlistContext must be used within WishlistProvider");
  }
  return context;
}
