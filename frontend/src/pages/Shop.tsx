import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import Navbar from "../components/Navbar";
import { UseAppDispatch, UseAppSelector } from "../app/hooks";
import { addToCart } from "../features/cart/cartSlice";
import Footer from "../components/Footer";

export interface Product {
  id: string;
  name: string;
  group: "Consumables" | "Gear & Accessories";
  category: string;
  price: number;
  unit: string;
  rating: number;
  inStock: boolean;
  stock: number;
  image: string;
  description: string;
}

type SortOrder = "default" | "price-asc" | "price-desc";

const GROUPS = ["All", "Consumables", "Gear & Accessories"] as const;

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const dispatch = UseAppDispatch();
  const cartItems = UseAppSelector((state) => state.cart.items);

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
          setError("Could not load products right now.");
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

  const categories = useMemo(() => {
    const pool =
      selectedGroup === "All"
        ? products
        : products.filter((p) => p.group === selectedGroup);
    return ["All", ...Array.from(new Set(pool.map((p) => p.category)))];
  }, [products, selectedGroup]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const matchGroup =
        selectedGroup === "All" || item.group === selectedGroup;
      const matchCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchSearch =
        query === "" ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchGroup && matchCategory && matchSearch;
    });

    if (sortOrder === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedGroup, selectedCategory, searchQuery, sortOrder]);

  const handleGroupSelect = (group: string) => {
    setSelectedGroup(group);
    setSelectedCategory("All");
  };

  const handleAddToCart = (product: Product) => {
    const baseStock = Math.max(0, product.stock ?? 5);
    const inCartQty =
      cartItems.find((item) => item.productId === product.id)?.quantity ?? 0;
    const remainingStock = Math.max(0, baseStock - inCartQty);

    if (!product.inStock || remainingStock <= 0) return;

    dispatch(addToCart({ product, quantity: 1 }));

    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
    }, 1000);
  };

  const user = UseAppSelector((state)=>state.auth.user)

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-full flex-1 px-5 py-9 sm:px-8">
        {/* Page Heading + Right Side Quick Info */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-block rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-0.5 text-xs font-semibold text-purple-300">
                FitWit Store
              </span>

              {user && (
                <span className="text-base font-bold text-zinc-200 sm:text-lg">
                  Hello, <span className="text-purple-400">{user.name}</span>!
                </span>
              )}
            </div>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Power Your Workouts With{" "}
              <span className="text-purple-400">Clean Supplements &amp; Gear</span>
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Supplements, daily nutrition, and reliable gym essentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-zinc-700 bg-zinc-950/80 px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Showing
              </p>
              <p className="text-lg font-extrabold text-purple-400">
                {filteredProducts.length} Items
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-700 bg-zinc-950/80 px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Stack &amp; Gear
              </p>
              <p className="py-1 text-sm font-bold text-zinc-200">
                8 Categories • Daily Dispatch
              </p>
            </div>
          </div>
        </div>

        {/* Group Filter Tabs + Search Bar (Same Line) */}
        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-xl border border-zinc-600 bg-zinc-950 py-1.5 pl-3.5 pr-8 text-sm text-white placeholder-zinc-500 transition focus:border-purple-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-600 bg-zinc-900 p-1">
            {GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => handleGroupSelect(group)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  selectedGroup === group
                    ? "bg-purple-500 text-zinc-950"
                    : "text-zinc-300 hover:text-white"
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Category Filter Pills + Sort by Price */}
        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                  selectedCategory === cat
                    ? "border-purple-500 bg-purple-500/20 text-purple-200"
                    : "border-zinc-600 bg-zinc-900/70 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label
              htmlFor="sort-price"
              className="text-base font-medium text-zinc-400"
            >
              Sort by:
            </label>
            <select
              id="sort-price"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="rounded-xl border border-zinc-600 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white focus:border-purple-500 focus:outline-none sm:text-sm"
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Status / Product Grid */}
        {loading && (
          <p className="mt-10 text-sm text-zinc-400">Loading products...</p>
        )}

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="mt-10 rounded-2xl border border-zinc-700 bg-zinc-950/60 p-8 text-center">
            <p className="text-base font-semibold text-zinc-200">
              No products found matching your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedGroup("All");
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-3 rounded-xl bg-purple-500 px-4 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-purple-400"
            >
              Reset Filters
            </button>
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const baseStock = Math.max(0, product.stock ?? 5);
              const inCartQty =
                cartItems.find((item) => item.productId === product.id)
                  ?.quantity ?? 0;
              const remainingStock = Math.max(0, baseStock - inCartQty);
              const isAvailable = product.inStock && remainingStock > 0;
              const isAdded = Boolean(addedIds[product.id]);

              return (
                <div
                  key={product.id}
                  className="group flex flex-col justify-between rounded-2xl border-2 border-zinc-600 bg-zinc-900/80 p-5 transition hover:border-purple-500/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-300">
                        {product.category}
                      </span>
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                        <span>{remainingStock} left</span>
                        <span>• ★ {product.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="relative mb-4 mt-4 block h-50 w-full overflow-hidden rounded-xl bg-zinc-950"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-zinc-500">
                          {product.category}
                        </div>
                      )}
                    </Link>

                    <Link to={`/product/${product.id}`}>
                      <h2 className="mt-3 text-lg font-bold text-white transition hover:text-purple-400">
                        {product.name}
                      </h2>
                    </Link>
                    <p className="text-xs text-zinc-500">
                      {product.group} • {product.unit}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t-3 border-zinc-700 pt-4">
                    <span className="text-lg font-extrabold text-white">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleAddToCart(product)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        isAdded
                          ? "bg-emerald-400 text-zinc-950"
                          : "bg-purple-500 text-zinc-950 hover:bg-purple-400"
                      }`}
                    >
                      {isAdded
                        ? "Added"
                        : isAvailable
                        ? "Add to Cart"
                        : "Out of Stock"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}