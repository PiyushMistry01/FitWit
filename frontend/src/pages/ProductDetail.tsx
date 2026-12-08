import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import type { Product } from "./Shop";
import Navbar from "../components/Navbar";
import { UseAppDispatch, UseAppSelector } from "../app/hooks";
import { addToCart } from "../features/cart/cartSlice";
import Footer from "../components/Footer";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();

  const [products, setProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const dispatch = UseAppDispatch();
  const cartItems = UseAppSelector((state) => state.cart.items);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [id]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axiosClient.get<{ products: Product[] }>(
          "/products"
        );
        if (active) {
          setProducts(data.products || []);
        }
      } catch {
        if (active) {
          setError("Could not load product details right now.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  const product = useMemo(
    () => products.find((item) => item.id === id),
    [products, id]
  );

  const inCartQty = useMemo(() => {
    if (!product) return 0;
    return (
      cartItems.find((item) => item.productId === product.id)?.quantity ?? 0
    );
  }, [cartItems, product]);

  const remainingStock = useMemo(() => {
    if (!product) return 0;
    const baseStock = Math.max(0, product.stock ?? 5);
    return Math.max(0, baseStock - inCartQty);
  }, [product, inCartQty]);

  const isAvailable = Boolean(product?.inStock && remainingStock > 0);

  useEffect(() => {
    if (remainingStock === 0) {
      setQuantity(0);
    } else if (quantity < 1) {
      setQuantity(1);
    } else if (quantity > remainingStock) {
      setQuantity(remainingStock);
    }
  }, [remainingStock, quantity]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (item) => item.category === product.category && item.id !== product.id
      )
      .slice(0, 3);
  }, [products, product]);

  const handleAddToCart = () => {
    if (!product || !isAvailable || quantity < 1) return;

    const qtyToAdd = Math.min(quantity, remainingStock);
    dispatch(addToCart({ product, quantity: qtyToAdd }));
    setQuantity(1);
    setJustAdded(true);

    window.setTimeout(() => {
      setJustAdded(false);
    }, 1000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-full flex-1 px-5 py-8 sm:px-8">
        {/* Back Link */}
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-base font-semibold text-zinc-200 transition hover:text-purple-400"
        >
          ← Back to Shop
        </Link>

        {loading && (
          <p className="mt-10 text-sm text-zinc-400">
            Loading product details...
          </p>
        )}

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && !product && (
          <div className="mt-10 rounded-2xl border border-zinc-700 bg-zinc-950/70 p-8 text-center">
            <h1 className="text-2xl font-bold text-white">Product Not Found</h1>
            <p className="mt-2 text-sm text-zinc-400">
              The item you are looking for does not exist or may have been
              removed.
            </p>
            <Link
              to="/shop"
              className="mt-4 inline-block rounded-xl bg-purple-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-purple-400"
            >
              Browse All Products
            </Link>
          </div>
        )}

        {!loading && !error && product && (
          <>
            {/* Main Product Card */}
            <div className="mt-6 grid gap-8 rounded-3xl border-2 border-zinc-700 bg-zinc-950/80 p-6 sm:p-8 lg:grid-cols-2">
              {/* Product Image */}
              <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-96 w-full rounded-xl object-contain"
                  />
                ) : (
                  <div className="flex h-80 w-full items-center justify-center text-sm font-semibold text-zinc-500">
                    {product.category}
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-0.5 text-xs font-semibold text-purple-300">
                      {product.group}
                    </span>
                    <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-0.5 text-xs font-semibold text-zinc-300">
                      {product.category}
                    </span>
                    <span className="text-xs font-semibold text-amber-400">
                      ★ {product.rating.toFixed(1)}
                    </span>
                  </div>

                  <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {product.name}
                  </h1>

                  <p className="mt-1.5 text-sm font-medium text-zinc-400">
                    Pack / Size:{" "}
                    <span className="text-zinc-200">{product.unit}</span>
                  </p>

                  <div className="mt-5 flex items-baseline gap-5">
                    <span className="text-2xl font-extrabold text-white sm:text-3xl">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    <span
                      className={`px-2.5 text-sm font-semibold ${
                        isAvailable
                          ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          : "border border-red-500/30 bg-red-500/15 text-red-300"
                      }`}
                    >
                      {isAvailable
                        ? `In Stock (${remainingStock} left)`
                        : "Out of Stock"}
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-zinc-300">
                    {product.description}
                  </p>

                  {/* Highlights */}
                  <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-xs text-zinc-300">
                    <div>
                      <p className="font-semibold text-purple-300">
                        Quality Check
                      </p>
                      <p className="mt-0.5 text-zinc-400">
                        Authentic &amp; sealed batch
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-purple-300">
                        Dispatch
                      </p>
                      <p className="mt-0.5 text-zinc-400">
                        Ships within 24 hours
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quantity & Add to Cart */}
                <div className="mt-8 flex flex-col gap-4 border-t border-zinc-800 pt-6 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-between rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 sm:w-36">
                    <button
                      type="button"
                      disabled={!isAvailable || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-2 text-lg font-bold text-zinc-300 transition hover:text-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="text-base font-bold text-white">
                      {isAvailable ? quantity : 0}
                    </span>
                    <button
                      type="button"
                      disabled={!isAvailable || quantity >= remainingStock}
                      onClick={() =>
                        setQuantity((q) => Math.min(remainingStock, q + 1))
                      }
                      className="px-2 text-lg font-bold text-zinc-300 transition hover:text-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!isAvailable || quantity < 1}
                    onClick={handleAddToCart}
                    className={`flex-1 rounded-xl px-6 py-3 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      justAdded
                        ? "bg-emerald-400 text-zinc-950"
                        : "bg-purple-500 text-zinc-950 hover:bg-purple-400"
                    }`}
                  >
                    {justAdded
                      ? "Added"
                      : isAvailable
                      ? quantity >= 1
                        ? `Add to Cart • ₹${(
                            product.price * quantity
                          ).toLocaleString("en-IN")}`
                        : "Add to Cart"
                      : "Out of Stock"}
                  </button>
                </div>
              </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <section className="mt-12">
                <h2 className="text-xl font-extrabold text-white">
                  More in {product.category}
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedProducts.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.id}`}
                      className="group flex flex-col justify-between rounded-2xl border border-zinc-700 bg-zinc-950/70 p-4 transition hover:border-purple-500/60"
                    >
                      <div>
                        <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-zinc-900 p-2">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <h3 className="mt-3 text-base font-bold text-white group-hover:text-purple-400">
                          {item.name}
                        </h3>
                        <p className="text-xs text-zinc-400">{item.unit}</p>
                      </div>
                      <p className="mt-3 text-base font-extrabold text-purple-300">
                        ₹{item.price.toLocaleString("en-IN")}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}