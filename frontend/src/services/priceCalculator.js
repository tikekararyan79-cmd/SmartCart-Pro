import {
  DELIVERY_CHARGE,
  FREE_DELIVERY_THRESHOLD,
  TAX_RATE,
} from "../utils/constants.js";

export function calculateDiscount(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function calculateCartTotals(items, couponDiscount = 0) {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );

  const deliveryCharge =
    subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_CHARGE;

  const taxableAmount = Math.max(0, subtotal - couponDiscount);
  const tax = Math.round(taxableAmount * TAX_RATE);
  const grandTotal = taxableAmount + deliveryCharge + tax;

  return {
    subtotal,
    deliveryCharge,
    tax,
    couponDiscount,
    grandTotal,
  };
}

export default calculateCartTotals;
