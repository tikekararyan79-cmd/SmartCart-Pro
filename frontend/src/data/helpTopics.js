export const HELP_TOPICS = {
  orders: {
    id: "orders",
    title: "Order Help",
    icon: "📦",
    description: "Track, modify, or cancel your orders.",
    articles: [
      {
        title: "How do I track my order?",
        body: "Go to My Orders from your account menu. Select an order to view its status and delivery timeline. You will also receive updates as your order moves through placed, confirmed, shipped, and delivered stages.",
      },
      {
        title: "Can I cancel my order?",
        body: "Orders can be cancelled while they are in Placed or Confirmed status. Open the order detail page and tap Cancel Order. Once shipped, cancellation is no longer available — please refer to our Returns Policy.",
      },
      {
        title: "How do I use Buy Again?",
        body: "On any past order detail page, click Buy Again to add all items from that order back to your cart. Out-of-stock items will be skipped with a notification.",
      },
    ],
  },
  payments: {
    id: "payments",
    title: "Payment Help",
    icon: "💳",
    description: "Payment methods, status, and billing questions.",
    articles: [
      {
        title: "What payment methods are accepted?",
        body: "SmartCart Pro currently supports Cash on Delivery (COD) and UPI (placeholder). Online card payments via Razorpay will be available in a future release.",
      },
      {
        title: "What does payment status mean?",
        body: "Pay on Delivery means you will pay when the order arrives. UPI Pending indicates a UPI payment is awaiting confirmation. Paid status confirms successful payment.",
      },
      {
        title: "Can I apply a coupon at checkout?",
        body: "Yes. Enter a valid coupon code on the cart or checkout page before placing your order. Coupons such as SAVE10 and FLAT50 may apply depending on eligibility.",
      },
    ],
  },
  returns: {
    id: "returns",
    title: "Return Help",
    icon: "↩️",
    description: "Returns, refunds, and exchange guidance.",
    articles: [
      {
        title: "What is the return window?",
        body: "Most products can be returned within 7 days of delivery if unused and in original packaging. See our Return & Refund Policy for category-specific exceptions.",
      },
      {
        title: "How do I initiate a return?",
        body: "Contact our support team via the Contact Us page with your order number and reason for return. Our team will guide you through pickup or drop-off instructions.",
      },
      {
        title: "When will I receive my refund?",
        body: "Refunds are processed within 5–7 business days after the returned item passes quality inspection. COD orders are refunded to your bank account or UPI ID.",
      },
    ],
  },
  delivery: {
    id: "delivery",
    title: "Delivery Help",
    icon: "🚚",
    description: "Shipping times, charges, and delivery issues.",
    articles: [
      {
        title: "How long does delivery take?",
        body: "Standard delivery typically takes 3–7 business days depending on your location. Express delivery may be available for select pin codes.",
      },
      {
        title: "What are delivery charges?",
        body: "Orders above ₹499 qualify for free delivery. A flat ₹40 delivery charge applies to orders below that threshold.",
      },
      {
        title: "My order has not arrived",
        body: "Check the order tracker on your order detail page. If the estimated delivery date has passed, contact us with your order number and we will investigate promptly.",
      },
    ],
  },
  account: {
    id: "account",
    title: "Account Help",
    icon: "👤",
    description: "Login, profile, addresses, and security.",
    articles: [
      {
        title: "How do I reset my password?",
        body: "Click Forgot Password on the login page, enter your registered email, and follow the reset link. In development mode, the reset token is returned in the API response.",
      },
      {
        title: "How do I manage addresses?",
        body: "Go to Account → Addresses to add, edit, or delete delivery addresses. Set a default address for faster checkout.",
      },
      {
        title: "How do I write a product review?",
        body: "Reviews are available only after your order has been delivered. Visit the product page and submit your rating and feedback from the review form.",
      },
    ],
  },
};

export const HELP_TOPIC_LIST = Object.values(HELP_TOPICS);

export function getHelpTopic(topicId) {
  return HELP_TOPICS[topicId] || null;
}
