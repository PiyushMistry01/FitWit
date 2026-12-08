import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { UseAppDispatch, UseAppSelector } from "../app/hooks";
import {
  clearCart,
  decrementItem,
  incrementItem,
  removeFromCart,
} from "../features/cart/cartSlice";
import type { Product } from "./Shop";

export default function Cart() {
  const navigate = useNavigate();
  const dispatch = UseAppDispatch();
  const items = UseAppSelector((state) => state.cart.items);
  const user = UseAppSelector((state) => state.auth.user);

  const [stockByProductId, setStockByProductId] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    let active = true;
    const syncStockCaps = async () => {
      try {
        const { data } = await axiosClient.get<{ products: Product[] }>(
          "/products"
        );
        if (!active || !Array.isArray(data.products)) return;
        const map: Record<string, number> = {};
        for (const p of data.products) {
          map[p.id] = Math.max(0, Number(p.stock ?? 5));
        }
        setStockByProductId(map);
      } catch {
        // Fallback to item.stock inside cartSlice if network fails
      }
    };

    syncStockCaps();
    return () => {
      active = false;
    };
  }, []);

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const grandTotal = subtotal + deliveryFee;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-9 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-0.5 text-xs font-semibold text-purple-300">
              Your Bag
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              {totalUnits} {totalUnits === 1 ? "item" : "items"} ready for
              checkout
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/shop"
              className="text-base font-semibold text-zinc-400 transition hover:text-purple-400"
            >
              ← Continue Shopping
            </Link>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => dispatch(clearCart())}
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-1.5 text-base font-semibold text-zinc-300 transition hover:border-red-500/50 hover:text-red-300"
              >
                Clear Cart
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-zinc-700 bg-zinc-950/70 p-10 text-center">
            <h2 className="text-xl font-bold text-white">Your cart is empty</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Add supplements or gym accessories from the store to get started.
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-block rounded-xl bg-purple-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition hover:bg-purple-400"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {/* Cart Items List */}
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => {
                const liveStock = stockByProductId[item.productId];
                const maxStock = Math.max(
                  1,
                  typeof liveStock === "number" ? liveStock : item.stock ?? 5
                );
                const atMax = item.quantity >= maxStock;

                return (
                  <div
                    key={item.productId}
                    className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-zinc-700 bg-zinc-950/80 p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex items-center gap-4">
                      <Link
                        to={`/product/${item.productId}`}
                        className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 p-1.5"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-zinc-500">
                            {item.category}
                          </span>
                        )}
                      </Link>

                      <div>
                        <span className="text-[11px] font-semibold text-purple-300">
                          {item.category}
                        </span>
                        <Link to={`/product/${item.productId}`}>
                          <h2 className="text-base font-bold text-white transition hover:text-purple-400 sm:text-lg">
                            {item.name}
                          </h2>
                        </Link>
                        <p className="text-xs text-zinc-400">
                          {item.unit} • ₹{item.price.toLocaleString("en-IN")}{" "}
                          each
                        </p>
                        <p className="mt-1 text-[11px] text-zinc-500">
                          Max {maxStock} per order
                        </p>
                      </div>
                    </div>

                    {/* Quantity Controls + Line Total */}
                    <div className="flex items-center justify-between gap-4 border-t border-zinc-800 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                      <div className="flex items-center rounded-xl border border-zinc-700 bg-zinc-900 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => dispatch(decrementItem(item.productId))}
                          aria-label="Decrease quantity"
                          className="px-2.5 text-base font-bold text-zinc-300 transition hover:text-purple-400"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-sm font-extrabold text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={atMax}
                          onClick={() => dispatch(incrementItem(item.productId))}
                          aria-label="Increase quantity"
                          className="px-2.5 text-base font-bold text-zinc-300 transition hover:text-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-extrabold text-white">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(removeFromCart(item.productId))
                          }
                          className="mt-0.5 text-xs font-semibold text-zinc-400 transition hover:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary Card */}
            <div className="h-fit rounded-2xl border-2 border-zinc-700 bg-zinc-950/90 p-6">
              <h2 className="text-lg font-extrabold text-white">
                Order Summary
              </h2>

              <div className="mt-4 space-y-2.5 border-b border-zinc-800 pb-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Subtotal ({totalUnits} units)</span>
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
                {subtotal > 0 && subtotal < 999 && (
                  <p className="text-xs text-zinc-400">
                    Add ₹{(999 - subtotal).toLocaleString("en-IN")} more for
                    free delivery.
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between text-base font-extrabold">
                <span>Total</span>
                <span className="text-xl text-purple-400">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </span>
              </div>

              {user ? (
                <button
                  type="button"
                  onClick={() => navigate("/checkout")}
                  className="mt-6 w-full rounded-xl bg-purple-500 py-3 text-sm font-extrabold text-zinc-950 transition hover:bg-purple-400"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <Link
                  to="/signorlog"
                  className="mt-6 block w-full rounded-xl bg-purple-500 py-3 text-center text-sm font-extrabold text-zinc-950 transition hover:bg-purple-400"
                >
                  Sign In to Checkout
                </Link>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}