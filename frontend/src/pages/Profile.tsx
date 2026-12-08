import { Link, Navigate, useNavigate } from "react-router-dom";
import { UseAppDispatch, UseAppSelector } from "../app/hooks";
import { logout } from "../features/auth/authSlice";
import Footer from "../components/Footer";
import OrderHistorySection from "../components/OrderHistorySection";
import Navbar from "../components/Navbar";

export default function Profile() {
  const user = UseAppSelector((state) => state.auth.user);
  const dispatch = UseAppDispatch();
  const navigate = useNavigate();

  if (!user) {
    return <Navigate to="/signorlog" replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-800 text-white">
      {/* Top Bar */}
      <Navbar />

      {/* Main Profile Content */}
      <main className="relative z-10 mx-auto max-w-3xl px-5 pt-20 pb-5 sm:px-8">
        <div className="relative animate-gentle-hang">
          {/* Straight Hanging Ropes & Clips */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-10 right-10 z-0 h-20 sm:left-16 sm:right-16"
          >
            <svg
              viewBox="0 0 600 64"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              {/* Left Straight Rope */}
              <line
                x1="70"
                y1="0"
                x2="70"
                y2="94"
                stroke="#a855f7"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Right Straight Rope */}
              <line
                x1="530"
                y1="0"
                x2="530"
                y2="94"
                stroke="#a855f7"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Top Mount Pins */}
              <circle
                cx="70"
                cy="0"
                r="5"
                fill="#18181b"
                stroke="#c084fc"
                strokeWidth="2.5"
              />
              <circle
                cx="530"
                cy="0"
                r="5"
                fill="#18181b"
                stroke="#c084fc"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          {/* Left & Right Card Clips aligned with x=70 and x=530 */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-[calc(20.67%-10px)] z-20 h-4 w-5 rounded-md border-2 border-purple-400 bg-zinc-950 shadow-sm sm:left-[calc(18.67%-10px)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 right-[calc(20.67%-10px)] z-20 h-4 w-5 rounded-md border-2 border-purple-400 bg-zinc-950 shadow-sm sm:right-[calc(18.67%-10px)]"
          />

          {/* Hanging Profile Card */}
          <div className="relative z-10 rounded-2xl border-3 border-purple-500 bg-zinc-900 p-6 backdrop-blur-md sm:p-8">
            {/* Avatar + Heading + Logout */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-purple-500/40 bg-purple-500/20 text-xl font-extrabold text-purple-300">
                  {initials || "FW"}
                </div>
                <div className="-mt-0.5">
                  <span className="inline-block rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-xs font-semibold text-purple-300">
                    FitWit Member
                  </span>
                  <h1 className="mt-1.5 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                    {user.name}
                  </h1>
                  <p className="mt-0.5 text-sm text-zinc-400">
                    @{user.username}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="self-start rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:border-red-400 hover:bg-red-900/50 sm:self-auto"
              >
                Log Out
              </button>
            </div>

            {/* Account Details */}
            <div className="mt-7 grid gap-4 border-t-3 border-zinc-800 pt-6 sm:grid-cols-2">
              <div className="rounded-xl border-3 border-zinc-800 bg-zinc-950/75 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Full Name
                </p>
                <p className="mt-1 text-base font-semibold text-white">
                  {user.name}
                </p>
              </div>

              <div className="rounded-xl border-3 border-zinc-800 bg-zinc-950/75 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Username
                </p>
                <p className="mt-1 text-base font-semibold text-purple-300">
                  @{user.username}
                </p>
              </div>

              <div className="rounded-xl border-3 border-zinc-800 bg-zinc-950/75 p-4 sm:col-span-2">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Email Address
                </p>
                <p className="mt-1 break-all text-base font-semibold text-white">
                  {user.email || "Not provided"}
                </p>
              </div>
            </div>

            {/* Quick Actions + Order History Indicator in one line */}
            <div className="mt-6 flex flex-col gap-3 rounded-xl border-3 border-zinc-800 bg-zinc-950/75 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  Ready to restock your training essentials?
                </p>
                <p className="text-xs text-zinc-400">
                  Browse consumables and gym gear in the store.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="#order-history"
                  className="inline-flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-bold text-zinc-200 transition hover:border-purple-500/60 hover:text-purple-300 sm:text-sm"
                >
                  Order history below &darr;
                </a>
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center rounded-xl bg-purple-500 px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-purple-400"
                >
                  Go to Shop &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div id="order-history">
        <OrderHistorySection />
      </div>
      <Footer />
    </div>
  );
}