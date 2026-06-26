import { useCallback, useEffect, useState } from "react";
import userApi from "../api/userApi.js";
import { useAuth } from "./useAuth.js";
import {
  addLocalRecentlyViewed,
  getLocalRecentlyViewed,
  getLocalRecentlyViewedIds,
} from "../utils/recentlyViewedStorage.js";

export function useRecentlyViewed() {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (isAuthenticated) {
        const res = await userApi.getRecentlyViewed();
        setItems(res.data.data || []);
      } else {
        const local = getLocalRecentlyViewed();
        setItems(
          local.map((product) => ({
            product,
            reason: "Recently viewed",
            reason_key: "viewed",
          }))
        );
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const ids = getLocalRecentlyViewedIds();
    if (ids.length === 0) return;
    userApi.syncRecentlyViewed(ids).catch(() => {});
  }, [isAuthenticated]);

  const trackProduct = useCallback(
    async (product) => {
      if (!product?.id) return;
      addLocalRecentlyViewed(product);
      if (isAuthenticated) {
        try {
          await userApi.trackRecentlyViewed({ product_id: product.id });
        } catch {
          /* ignore tracking errors */
        }
      }
      await refresh();
    },
    [isAuthenticated, refresh]
  );

  return { items, loading, trackProduct, refresh };
}

export default useRecentlyViewed;
