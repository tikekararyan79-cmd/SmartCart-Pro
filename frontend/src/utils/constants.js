export const APP_NAME = import.meta.env.VITE_APP_NAME || "SmartCart Pro";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "smartcart_access_token",
  REFRESH_TOKEN: "smartcart_refresh_token",
  USER: "smartcart_user",
};

export const ORDER_STATUS = {
  PLACED: "placed",
  CONFIRMED: "confirmed",
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

export const ORDER_STATUS_LABELS = {
  placed: "Placed",
  confirmed: "Confirmed",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PAYMENT_METHODS = {
  COD: "cod",
  UPI: "upi",
};

export const PAYMENT_METHOD_LABELS = {
  cod: "Cash on Delivery",
  upi: "UPI (Placeholder)",
};

export const PAYMENT_STATUS_LABELS = {
  pending: "Pending",
  cod_pending: "Pay on Delivery",
  upi_pending: "UPI Pending",
  paid: "Paid",
  failed: "Failed",
};

export const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "discount", label: "Highest Discount" },
];

export const RATING_FILTER_OPTIONS = [
  { value: "", label: "All Ratings" },
  { value: "4", label: "4★ & above" },
  { value: "3", label: "3★ & above" },
  { value: "2", label: "2★ & above" },
];

export const DELIVERY_CHARGE = 40;
export const FREE_DELIVERY_THRESHOLD = 499;
export const TAX_RATE = 0.18;
