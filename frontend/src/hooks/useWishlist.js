import { useWishlistContext } from "../context/WishlistContext.jsx";

export function useWishlist() {
  return useWishlistContext();
}

export default useWishlist;
