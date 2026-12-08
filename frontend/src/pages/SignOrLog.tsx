import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import sp2 from "../assets/sp2.png";
import axios from "axios";
import axiosClient from "../api/axiosClient";
import { UseAppDispatch } from "../app/hooks";
import { setUser } from "../features/auth/authSlice";

export default function SignOrLog() {
  const [mode, setMode] = useState<"login" | "signup">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isSignup = mode === "signup";

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const dispatch = UseAppDispatch();
  const navigate = useNavigate();

  const handleModeChange = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    setMessage(null);
    setName("");
    setEmail("");
    setUsername("");
    setPassword("");
    setShowPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (
      !username.trim() ||
      !password ||
      (isSignup && (!name.trim() || !email.trim()))
    ) {
      setMessage({ type: "error", text: "Please fill all required fields." });
      return;
    }

    if (isSignup) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        setMessage({
          type: "error",
          text: "Please enter a valid email address.",
        });
        return;
      }

      if (username.trim().length < 6) {
        setMessage({
          type: "error",
          text: "Username must be at least 6 characters long.",
        });
        return;
      }

      const hasLetter = /[a-zA-Z]/.test(password);
      const hasNumber = /\d/.test(password);

      if (password.length < 8 || !hasLetter || !hasNumber) {
        setMessage({
          type: "error",
          text: "Password must be at least 8 characters (letters+numbers)",
        });
        return;
      }
    }

    try {
      setLoading(true);
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";
      const payload = isSignup
        ? {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            username: username.trim(),
            password,
          }
        : { username: username.trim(), password };

      const { data } = await axiosClient.post(endpoint, payload);
      dispatch(setUser(data.user));
      setMessage({ type: "success", text: data.message });
      setTimeout(() => navigate("/shop"), 500);
    } catch (err) {
      const errMsg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : "Something went wrong.";
      setMessage({ type: "error", text: errMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-zinc-950 text-white lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Left Form Panel */}
      <div className="flex w-full flex-col overflow-y-auto p-5 sm:p-7 lg:h-full lg:w-[30%]">
        {/* Top Brand + Home */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
          >
            Fit<span className="text-purple-500">Wit</span>
          </Link>

          <Link
            to="/"
            className="text-base font-medium text-zinc-400 transition hover:text-purple-400"
          >
            &larr; Home
          </Link>
        </div>

        {/* Fixed-Position Sign In / Sign Up Switcher */}
        <div className="mt-8 grid grid-cols-2 rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => handleModeChange("login")}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === "login"
                ? "bg-purple-500 text-zinc-950"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("signup")}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === "signup"
                ? "bg-purple-500 text-zinc-950"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        {message && (
          <p
            className={`mt-5 rounded-xl border px-3.5 py-2 text-xs font-medium sm:text-sm ${
              message.type === "error"
                ? "border-red-500/50 bg-red-950/50 text-red-200"
                : "border-purple-500/50 bg-purple-950/50 text-purple-200"
            }`}
          >
            {message.text}
          </p>
        )}

        {/* Expandable / Contractable Form Area */}
        <div className="mt-4">
          <h1 className="text-xl font-bold text-white sm:text-2xl">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            {mode === "login"
              ? "Sign in to view your profile and orders."
              : "Sign up to get started with FitWit."}
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {/* Smooth height expand/contract for Full Name & Email */}
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isSignup
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="space-y-3 pb-1">
                  <div>
                    <label className="mb-1.5 ml-1 block text-xs font-medium text-zinc-300 sm:text-sm">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      tabIndex={isSignup ? 0 : -1}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 ml-1 block text-xs font-medium text-zinc-300 sm:text-sm">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      tabIndex={isSignup ? 0 : -1}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 ml-1 block text-xs font-medium text-zinc-300 sm:text-sm">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter Username"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 ml-1 block text-xs font-medium text-zinc-300 sm:text-sm">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 py-2 pr-10 pl-3.5 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 transition hover:text-purple-400"
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-purple-500 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Sign Up"}
            </button>
          </form>
        </div>

        <p className="mt-auto pt-5 text-base text-zinc-300">
          Smart fuel &amp; reliable training gear.
        </p>
      </div>

      {/* Right Single Theme Image Panel */}
      <div className="relative flex h-80 w-full overflow-hidden bg-zinc-900 lg:h-full lg:w-[70%] lg:border-t-0">
        <img
          src={sp2}
          alt="FitWit training essentials"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-linear-to-tr from-zinc-950/80 via-purple-950/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <span className="inline-block rounded-full border border-purple-500/40 bg-purple-500/20 px-3 py-1 text-xs font-semibold text-purple-300">
            FitWit Member Access
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Fuel Smart. Lift Consistent.
          </h2>
          <p className="mt-1 mb-4 max-w-xl text-sm text-zinc-300">
            Keep track of your profile and orders across consumables and gym
            gear.
          </p>
        </div>
      </div>
    </div>
  );
}