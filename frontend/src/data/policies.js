export const POLICIES = {
  shipping: {
    slug: "shipping",
    title: "Shipping Policy",
    lastUpdated: "June 2026",
    sections: [
      {
        heading: "Delivery Coverage",
        paragraphs: [
          "SmartCart Pro delivers to most pin codes across India. Serviceability is verified at checkout based on your delivery address.",
        ],
      },
      {
        heading: "Delivery Timelines",
        paragraphs: [
          "Standard delivery: 3–7 business days from order confirmation.",
          "Delivery timelines may vary during festivals, sales, or adverse weather conditions.",
        ],
      },
      {
        heading: "Shipping Charges",
        paragraphs: [
          "Free delivery on orders of ₹499 and above.",
          "A flat delivery charge of ₹40 applies to orders below ₹499.",
        ],
      },
      {
        heading: "Order Tracking",
        paragraphs: [
          "Track your order anytime from My Orders. Status updates include placed, confirmed, shipped, out for delivery, and delivered.",
        ],
      },
    ],
  },
  returns: {
    slug: "returns",
    title: "Return & Refund Policy",
    lastUpdated: "June 2026",
    sections: [
      {
        heading: "Return Eligibility",
        paragraphs: [
          "Most products may be returned within 7 days of delivery if unused, undamaged, and in original packaging with all tags and accessories.",
          "Personal care, innerwear, and custom-made items are non-returnable unless defective.",
        ],
      },
      {
        heading: "How to Return",
        paragraphs: [
          "Contact our support team via Contact Us with your order number and reason for return.",
          "Our team will arrange pickup or provide drop-off instructions within 2 business days.",
        ],
      },
      {
        heading: "Refund Process",
        paragraphs: [
          "Refunds are initiated after the returned item passes quality inspection.",
          "Refunds are processed within 5–7 business days to the original payment method or bank account for COD orders.",
        ],
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    lastUpdated: "June 2026",
    sections: [
      {
        heading: "Information We Collect",
        paragraphs: [
          "We collect information you provide when registering, placing orders, or contacting support — including name, email, phone, and delivery address.",
          "We also collect usage data such as pages visited and products viewed to improve your shopping experience.",
        ],
      },
      {
        heading: "How We Use Your Information",
        paragraphs: [
          "To process orders, deliver products, provide customer support, and send order-related communications.",
          "We do not sell your personal information to third parties.",
        ],
      },
      {
        heading: "Data Security",
        paragraphs: [
          "Passwords are stored using industry-standard hashing. Payment data is handled securely and we do not store full card details.",
        ],
      },
      {
        heading: "Your Rights",
        paragraphs: [
          "You may request access to or deletion of your personal data by contacting our support team.",
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms & Conditions",
    lastUpdated: "June 2026",
    sections: [
      {
        heading: "Acceptance of Terms",
        paragraphs: [
          "By accessing or using SmartCart Pro, you agree to these Terms & Conditions and our Privacy Policy.",
        ],
      },
      {
        heading: "Account Responsibilities",
        paragraphs: [
          "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account.",
          "Provide accurate information when registering and placing orders.",
        ],
      },
      {
        heading: "Pricing & Availability",
        paragraphs: [
          "Prices and product availability are subject to change without notice. We reserve the right to cancel orders affected by pricing errors.",
        ],
      },
      {
        heading: "Limitation of Liability",
        paragraphs: [
          "SmartCart Pro is not liable for indirect or consequential damages arising from use of the platform, to the extent permitted by law.",
        ],
      },
    ],
  },
  cancellation: {
    slug: "cancellation",
    title: "Cancellation Policy",
    lastUpdated: "June 2026",
    sections: [
      {
        heading: "Customer-Initiated Cancellation",
        paragraphs: [
          "You may cancel an order while it is in Placed or Confirmed status from the order detail page.",
          "Once an order is shipped, cancellation is not available — please refer to our Return & Refund Policy.",
        ],
      },
      {
        heading: "Seller-Initiated Cancellation",
        paragraphs: [
          "We may cancel orders due to stock unavailability, pricing errors, or delivery restrictions. You will be notified and refunded in full if payment was collected.",
        ],
      },
      {
        heading: "Refund on Cancellation",
        paragraphs: [
          "For prepaid orders, refunds are processed within 5–7 business days. COD orders cancelled before dispatch require no further action.",
        ],
      },
    ],
  },
};

export const POLICY_LIST = Object.values(POLICIES);

export function getPolicy(slug) {
  return POLICIES[slug] || null;
}
