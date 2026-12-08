import { UseAppSelector } from "../app/hooks";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import axiosClient from "../api/axiosClient";

interface OrderHistoryItem {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
}

interface OrderRecord {
  id: string;
  userId: string;
  createdAt: string;
  status: string;
  items: OrderHistoryItem[];
  shipping: {
    address: string;
    phone: string;
    pinCode: string;
  };
  paymentMethod: string;
  total: number;
}

export default function OrderHistorySection() {
  const user = UseAppSelector((state) => state.auth.user);
  const userKey = user?.id ?? user?.name ?? user?.username ?? null;

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const query = userKey
          ? `?userId=${encodeURIComponent(String(userKey))}`
          : "";
        const { data } = await axiosClient.get<{ orders: OrderRecord[] }>(
          `/orders${query}`
        );
        if (active) {
          setOrders(data.orders || []);
        }
      } catch {
        if (active) {
          setError("Could not load your order history.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, [userKey]);

  const handleCancelOrder = async (orderId: string) => {
    try {
      setActionError(null);
      setCancellingId(orderId);

      const { data } = await axiosClient.patch<{ order: OrderRecord }>(
        `/orders/${encodeURIComponent(orderId)}/cancel`
      );

      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? data.order : order))
      );
      setConfirmingId((prev) => (prev === orderId ? null : prev));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setActionError(err.response.data.message);
      } else {
        setActionError("Could not cancel this order. Please try again.");
      }
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="max-w-7xl mt-2 mx-auto rounded-2xl border-2 mb-10 border-zinc-700 bg-zinc-950/80 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white">Order History</h2>
        </div>
        <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-300">
          {orders.length} {orders.length === 1 ? "Order" : "Orders"}
        </span>
      </div>

      {loading && (
        <p className="mt-5 text-sm text-zinc-400">Loading orders...</p>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {actionError && (
        <div className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {actionError}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <p className="mt-5 text-sm text-zinc-400">
          No orders placed yet. Head to the Shop to place your first order!
        </p>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="mt-5 space-y-4">
          {orders.map((order) => {
            const isCancelled = order.status === "Cancelled";
            const isConfirming = confirmingId === order.id;
            const isCancelling = cancellingId === order.id;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-sm font-extrabold text-purple-300">
                      {order.id}
                    </span>
                    <p className="text-xs text-zinc-400">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        isCancelled
                          ? "border-red-500/30 bg-red-500/15 text-red-300"
                          : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {order.status}
                    </span>

                    <span className="text-base font-extrabold text-white">
                      ₹{order.total.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-sm">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}`}
                      className="flex justify-between text-zinc-200"
                    >
                      <span>
                        <Link
                          to={`/product/${item.productId}`}
                          className="font-medium text-white transition hover:text-purple-400 hover:underline"
                        >
                          {item.name}
                        </Link>{" "}
                        <span className="text-xs text-zinc-400">
                          ({item.unit}) × {item.quantity}
                        </span>
                      </span>
                      <span className="font-semibold">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 border-t border-zinc-800 pt-2.5 text-xs text-zinc-400">
                  <span>
                    Deliver to:{" "}
                    <strong className="text-zinc-200">
                      {order.shipping.address}
                    </strong>{" "}
                    ({order.shipping.pinCode}) • {order.paymentMethod}
                  </span>
                </div>

                {!isCancelled &&
                  (isConfirming ? (
                    <div className="mt-4 flex w-60 items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/30 px-2.5 py-1">
                      <span className="text-sm font-semibold text-red-200">
                        Are you sure?
                      </span>
                      <button
                        type="button"
                        disabled={isCancelling}
                        onClick={() => handleCancelOrder(order.id)}
                        className="ml-4 rounded-lg bg-red-500 px-2.5 py-1 text-sm font-bold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isCancelling ? "Cancelling..." : "Yes"}
                      </button>
                      <button
                        type="button"
                        disabled={isCancelling}
                        onClick={() => setConfirmingId(null)}
                        className="rounded-lg border border-zinc-600 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        setConfirmingId(order.id);
                      }}
                      className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-sm font-bold text-red-300 transition hover:bg-red-500/20"
                    >
                      Cancel Order
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}