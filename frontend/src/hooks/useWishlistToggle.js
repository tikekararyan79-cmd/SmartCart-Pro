import { useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth.js";
import { useWishlist } from "./useWishlist.js";
import { useToast } from "./useToast.js";

export function useWishlistToggle() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem, removeItem, isInWishlist, items } = useWishlist();
  const { showToast } = useToast();

  return async (product) => {
    if (!product) return;

    if (!isAuthenticated) {
      showToast("Please login to use wishlist.", "info");
      navigate("/login");
      return;
    }

    const wishlistItem = items.find((item) => item.product?.id === product.id);

    try {
      if (isInWishlist(product.id) && wishlistItem) {
        await removeItem(wishlistItem.id);
        showToast("Removed from wishlist.", "success");
      } else {
        await addItem(product.id);
        showToast("Added to wishlist!", "success");
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to update wishlist.", "error");
    }
  };
}

export default useWishlistToggle;
