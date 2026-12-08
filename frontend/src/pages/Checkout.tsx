import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import axiosClient from "../api/axiosClient";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { UseAppDispatch, UseAppSelector } from "../app/hooks";
import { clearCart } from "../features/cart/cartSlice";

interface CreatedOrder {
  id: string;
  createdAt: string;
  status: string;
  items: {
    productId: string;
    name: string;
    price: number;
    unit: string;
    quantity: number;
  }[];
  shipping: {
    address: string;
    phone: string;
    pinCode: string;
  };
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

const PAYMENT_METHODS = [
  "UPI (GPay / PhonePe / Paytm)",
  "Debit / Credit Card",
  "Cash on Delivery (COD)",
] as const;

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = UseAppDispatch();
  const items = UseAppSelector((state) => state.cart.items);
  const user = UseAppSelector((state) => state.auth.user);

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);

  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<CreatedOrder | null>(null);

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const grandTotal = subtotal + deliveryFee;

  const userKey = user?.id ?? user?.name ?? user?.username ?? "guest";

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError("Your cart is empty.");
      return;
    }

    const trimmedAddress = address.trim();
    const trimmedPhone = phone.trim();
    const trimmedPin = pinCode.trim();

    if (!trimmedAddress) {
      setFormError("Please enter your delivery address.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(trimmedPhone.replace(/\s+/g, ""))) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!/^\d{6}$/.test(trimmedPin)) {
      setFormError("Please enter a valid 6-digit pin code.");
      return;
    }

    setIsProcessing(true);

    const payload = {
      userId: userKey,
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        unit: item.unit,
        quantity: item.quantity,
        image: item.image,
      })),
      address: trimmedAddress,
      phone: trimmedPhone.replace(/\s+/g, ""),
      pinCode: trimmedPin,
      paymentMethod,
      subtotal,
      deliveryFee,
      total: grandTotal,
    };

    // Mandatory 3-second processing loader + API call
    const minDelay = new Promise((resolve) => window.setTimeout(resolve, 5000));

    try {
      const [response] = await Promise.all([
        axiosClient.post<{ order: CreatedOrder }>("/orders", payload),
        minDelay,
      ]);

      dispatch(clearCart());
      setPlacedOrder(response.data.order);
    } catch (err) {
      await minDelay;
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setFormError(err.response.data.message);
      } else {
        setFormError("Could not process your order. Please try again.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-9 sm:px-8">
        {/* 3-Second Processing Overlay */}
        {isProcessing && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/90 px-4 backdrop-blur-sm">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-700 border-t-purple-500" />
            <h2 className="mt-5 text-xl font-extrabold text-white">
              Processing Your Order...
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Confirming stock and generating your FitWit order summary.
            </p>
          </div>
        )}

        {/* Order Success Screen */}
        {placedOrder ? (
          <div className="mx-auto max-w-2xl rounded-3xl border-2 border-purple-500/40 bg-zinc-950/90 p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-300">
              ✓ Order Confirmed
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
              Thanks for training with FitWit!
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Order ID:{" "}
              <span className="font-bold text-purple-300">
                {placedOrder.id}
              </span>{" "}
              • {new Date(placedOrder.createdAt).toLocaleString("en-IN")}
            </p>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm">
              {placedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between text-zinc-200"
                >
                  <span>
                    {item.name}{" "}
                    <span className="text-zinc-400">× {item.quantity}</span>
                  </span>
                  <span className="font-bold">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}

              <div className="border-t border-zinc-800 pt-2.5 text-xs text-zinc-400">
                <div className="flex justify-between">
                  <span>Delivery Address</span>
                  <span className="text-right text-zinc-200">
                    {placedOrder.shipping.address} ({placedOrder.shipping.pinCode})
                  </span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span>Phone</span>
                  <span className="text-zinc-200">
                    {placedOrder.shipping.phone}
                  </span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span>Payment</span>
                  <span className="text-zinc-200">
                    {placedOrder.paymentMethod}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800 pt-3 text-base font-extrabold">
                <span>Total Paid</span>
                <span className="text-xl text-purple-400">
                  ₹{placedOrder.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="rounded-xl bg-purple-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition hover:bg-purple-400"
              >
                View Order History
              </button>
              <Link
                to="/shop"
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-bold text-zinc-200 transition hover:border-purple-500/50 hover:text-white"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-zinc-700 bg-zinc-950/70 p-10 text-center">
            <h1 className="text-2xl font-extrabold text-white">
              Nothing to checkout
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Your cart is currently empty. Add items before proceeding to
              checkout.
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-block rounded-xl bg-purple-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition hover:bg-purple-400"
            >
              Go to Shop
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="inline-block rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-0.5 text-xs font-semibold text-purple-300">
                  Final Step
                </span>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Checkout
                </h1>
              </div>
              <Link
                to="/cart"
                className="text-base font-semibold text-zinc-400 transition hover:text-purple-400"
              >
                ← Back to Cart
              </Link>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-3">
              {/* Delivery & Payment Form */}
              <form
                onSubmit={handlePlaceOrder}
                className="space-y-5 rounded-2xl border-2 border-zinc-700 bg-zinc-950/80 p-6 lg:col-span-2"
              >
                <h2 className="text-lg font-extrabold text-white">
                  Delivery &amp; Payment Details
                </h2>

                {formError && (
                  <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                    {formError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold uppercase tracking-wider text-zinc-400"
                  >
                    Delivery Address
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat no., street, landmark, city..."
                    className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-400"
                    >
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-pin"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-400"
                    >
                      Pin Code
                    </label>
                    <input
                      id="checkout-pin"
                      type="text"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) =>
                        setPinCode(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="6-digit PIN code"
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Payment Method
                  </span>
                  <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                    {PAYMENT_METHODS.map((method) => {
                      const selected = paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                            selected
                              ? "border-purple-500 bg-purple-500/20 text-purple-200"
                              : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500"
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="mt-2 w-full rounded-xl bg-purple-500 py-3.5 text-sm font-extrabold text-zinc-950 transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Place Order • ₹{grandTotal.toLocaleString("en-IN")}
                </button>
              </form>

              {/* Read-Only Order Summary */}
              <div className="h-fit rounded-2xl border-2 border-zinc-700 bg-zinc-950/90 p-6">
                <h2 className="text-lg font-extrabold text-white">
                  Order Summary ({totalUnits} {totalUnits === 1 ? "unit" : "units"})
                </h2>

                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto border-b border-zinc-800 pb-4">
                  {items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-start justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-zinc-400">
                          {item.unit} • Qty: {item.quantity} × ₹
                          {item.price.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <span className="font-bold text-zinc-200">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2 border-b border-zinc-800 pb-4 text-sm">
                  <div className="flex justify-between text-zinc-300">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Delivery</span>
                    <span className="font-semibold text-emerald-400">
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-base font-extrabold">
                  <span>Total Payable</span>
                  <span className="text-xl text-purple-400">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}