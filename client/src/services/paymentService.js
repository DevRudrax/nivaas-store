import api, { USE_MOCK, mockRequest } from "./api";

/**
 * Create a Razorpay order on the backend.
 * Security rule: Razorpay secret never enters frontend code. Only public Key ID may come from env.
 */
export async function createPaymentOrder({ items, couponCode }) {
  if (!USE_MOCK) {
    const { data } = await api.post("/payments/create-order", { items, couponCode });
    return data;
  }

  return mockRequest(() => ({
    razorpayOrderId: `order_mock_${Date.now()}`,
    currency: "INR",
    keyId: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
  }));
}

/**
 * Send Razorpay payment callback payload to backend for cryptographic signature verification.
 * Security rule: Never verify payment signatures in frontend JavaScript.
 */
export async function verifyPayment(payload) {
  if (!USE_MOCK) {
    const { data } = await api.post("/payments/verify", payload);
    return data;
  }

  return mockRequest(() => ({
    verified: true,
    paymentId: payload.razorpay_payment_id || `pay_mock_${Date.now()}`,
    orderId: payload.razorpay_order_id,
  }));
}
