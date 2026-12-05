import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Plus, ShieldCheck, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { brand } from "../config/brand";
import { usePageTitle } from "../utils/usePageTitle";
import { formatCurrency } from "../utils/formatCurrency";
import * as userService from "../services/userService";
import * as orderService from "../services/orderService";
import * as paymentService from "../services/paymentService";
import AddressForm from "../components/checkout/AddressForm";
import PaymentMethod from "../components/checkout/PaymentMethod";
import OrderSummary from "../components/checkout/OrderSummary";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import { SkeletonBlock } from "../components/common/Loader";

export default function Checkout() {
  usePageTitle("Checkout");
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    items,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressError, setAddressError] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Razorpay Checkout Shell state
  const [razorpayModal, setRazorpayModal] = useState(null);

  const loadAddresses = useCallback(async () => {
    setAddressLoading(true);
    setAddressError(null);
    try {
      const list = await userService.getAddresses();
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setSelectedAddressId(def._id);
      if (list.length === 0) setShowNewAddress(true);
    } catch (err) {
      setAddressError(err.message || "Could not load saved addresses.");
    } finally {
      setAddressLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const refreshPreview = useCallback(async () => {
    if (!items.length) return;
    setPreviewLoading(true);
    try {
      const data = await orderService.calculateOrderPreview({
        items: items.map((i) => ({
          productId: i._id,
          quantity: i.quantity,
          price: i.price,
        })),
        couponCode: appliedCoupon?.code || null,
      });
      setPreview(data);
    } catch (err) {
      toast.error(err.message || "Could not calculate order summary.");
    } finally {
      setPreviewLoading(false);
    }
  }, [items, appliedCoupon?.code]);

  useEffect(() => {
    refreshPreview();
  }, [refreshPreview]);

  const handleSaveNewAddress = async (values) => {
    try {
      const created = await userService.addAddress(values);
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created._id);
      setShowNewAddress(false);
      toast.success("Delivery address saved");
    } catch (err) {
      toast.error(err.message || "Could not save address.");
    }
  };

  const finalizeOrder = async (paymentReference = null) => {
    const selectedAddress = addresses.find((a) => a._id === selectedAddressId);
    const createdOrder = await orderService.createOrder({
      customerId: user?.id,
      customerEmail: user?.email,
      items: items.map((i) => ({
        productId: i._id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      })),
      couponCode: appliedCoupon?.code || null,
      shippingAddress: selectedAddress,
      paymentMethod,
      paymentReference,
    });
    clearCart();
    toast.success(`Order ${createdOrder.orderNumber} confirmed`);
    navigate("/order-success", { state: { order: createdOrder }, replace: true });
  };

  const handlePlaceOrder = async () => {
    const selectedAddress = addresses.find((a) => a._id === selectedAddressId);
    if (!selectedAddress) {
      toast.error("Please select or add a delivery address.");
      return;
    }

    setPlacingOrder(true);
    try {
      if (paymentMethod === "cod") {
        await finalizeOrder();
        return;
      }

      // Razorpay flow: 1. Create order on backend -> 2. Open Checkout -> 3. Verify on backend
      const rzpOrder = await paymentService.createPaymentOrder({
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
        couponCode: appliedCoupon?.code || null,
      });

      if (typeof window !== "undefined" && typeof window.Razorpay === "function") {
        const options = {
          key: rzpOrder.keyId,
          amount: preview.totalAmount * 100,
          currency: rzpOrder.currency || "INR",
          name: brand.name,
          description: `${brand.name} ${brand.descriptor}`,
          order_id: rzpOrder.razorpayOrderId,
          prefill: {
            name: user?.name || selectedAddress.fullName,
            email: user?.email || "",
            contact: selectedAddress.phone,
          },
          handler: async (response) => {
            try {
              const verified = await paymentService.verifyPayment(response);
              if (verified.verified) {
                await finalizeOrder(verified.paymentId);
              }
            } catch (err) {
              toast.error(err.message || "Payment verification failed.");
              setPlacingOrder(false);
            }
          },
          modal: {
            ondismiss: () => setPlacingOrder(false),
          },
        };
        const instance = new window.Razorpay(options);
        instance.open();
      } else {
        // Branded Razorpay Checkout Shell for mock/test mode when Razorpay script is not loaded
        setRazorpayModal({
          razorpayOrderId: rzpOrder.razorpayOrderId,
          keyId: rzpOrder.keyId,
          amount: preview.totalAmount,
        });
      }
    } catch (err) {
      toast.error(err.message || "Could not initiate order.");
      setPlacingOrder(false);
    }
  };

  const handleCompleteMockRazorpay = async () => {
    try {
      const verified = await paymentService.verifyPayment({
        razorpay_order_id: razorpayModal.razorpayOrderId,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        razorpay_signature: "mock_signature_for_backend_verification",
      });
      setRazorpayModal(null);
      if (verified.verified) {
        await finalizeOrder(verified.paymentId);
      }
    } catch (err) {
      toast.error(err.message || "Payment verification failed.");
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <EmptyState
          icon={ShoppingBag}
          title="No items in checkout"
          description="Add appliances to your cart before proceeding to checkout."
          actionLabel="Browse appliances"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8 border-b border-bone pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
          Delivery & Payment
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Contact Details */}
          <section className="rounded-[12px] border border-bone bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              1. Contact Details
            </h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted">Signed in as</p>
                <p className="mt-0.5 font-semibold text-ink">{user?.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Email for GST invoice & updates</p>
                <p className="mt-0.5 font-semibold text-ink">{user?.email}</p>
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-[12px] border border-bone bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-semibold text-ink">
                2. Delivery Address
              </h2>
              {!showNewAddress && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowNewAddress(true)}
                >
                  <Plus className="h-4 w-4" />
                  Add new address
                </Button>
              )}
            </div>

            {addressError ? (
              <div className="mt-4">
                <ErrorState message={addressError} onRetry={loadAddresses} />
              </div>
            ) : addressLoading ? (
              <div className="mt-4 space-y-3">
                <SkeletonBlock className="h-24 w-full" />
                <SkeletonBlock className="h-24 w-full" />
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {addresses.length > 0 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {addresses.map((addr) => {
                      const active = selectedAddressId === addr._id;
                      return (
                        <label
                          key={addr._id}
                          className={`flex cursor-pointer items-start gap-3 rounded-[12px] border p-4 transition-colors ${
                            active
                              ? "border-primary bg-primary/[0.03]"
                              : "border-bone bg-bg/40 hover:bg-bg"
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryAddress"
                            checked={active}
                            onChange={() => setSelectedAddressId(addr._id)}
                            className="mt-1 h-4 w-4 accent-primary"
                          />
                          <div className="min-w-0 text-sm">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 text-primary" />
                              <span className="font-semibold text-ink">{addr.label}</span>
                              {addr.isDefault && (
                                <span className="rounded bg-bone px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-medium text-ink">{addr.fullName}</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted">
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} —{" "}
                              {addr.pincode}
                            </p>
                            <p className="mt-1 text-xs text-muted">Phone: {addr.phone}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}

                {showNewAddress && (
                  <div className="rounded-[12px] border border-bone bg-bg/50 p-5">
                    <h3 className="mb-4 text-sm font-semibold text-ink">
                      New delivery address
                    </h3>
                    <AddressForm
                      onSubmit={handleSaveNewAddress}
                      onCancel={addresses.length > 0 ? () => setShowNewAddress(false) : undefined}
                      submitLabel="Save & use address"
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-[12px] border border-bone bg-surface p-6">
            <h2 className="mb-4 font-serif text-xl font-semibold text-ink">
              3. Payment Method
            </h2>
            <PaymentMethod value={paymentMethod} onChange={setPaymentMethod} />
          </section>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-28">
            <OrderSummary
              items={items}
              preview={preview}
              previewLoading={previewLoading}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={removeCoupon}
              onPlaceOrder={handlePlaceOrder}
              placingOrder={placingOrder}
              disabled={!selectedAddressId}
            />
          </div>
        </div>
      </div>

      {/* Razorpay Checkout Shell Modal */}
      <Modal
        isOpen={Boolean(razorpayModal)}
        onClose={() => {
          setRazorpayModal(null);
          setPlacingOrder(false);
        }}
        title={`${brand.name} · Razorpay Checkout`}
        maxWidthClass="max-w-md"
      >
        {razorpayModal && (
          <div className="space-y-5">
            <div className="rounded-[8px] border border-bone bg-bg p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Merchant</span>
                <span className="font-semibold text-ink">{brand.name}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted">
                <span>Order Ref</span>
                <span className="font-mono text-ink">{razorpayModal.razorpayOrderId}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-bone pt-3">
                <span className="text-sm font-medium text-ink">Total Payable</span>
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(razorpayModal.amount)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <p>
                Razorpay Checkout Shell (Key: <code className="font-mono">{razorpayModal.keyId}</code>). In production, Razorpay verifies the transaction and posts the cryptographic signature to <code className="font-mono">/api/payments/verify</code>.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setRazorpayModal(null);
                  setPlacingOrder(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                onClick={handleCompleteMockRazorpay}
              >
                Complete test payment
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
