import { Link } from "react-router-dom";
import { UseAppSelector } from "../app/hooks";
import CartIcon from "./CartIcon";

export default function Navbarr() {
  const user = UseAppSelector((state) => state.auth.user);

  return (
    <header className="sticky top-0 z-50 border-b-4 border-purple-500 bg-zinc-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8 sm:py-4 sm:max-w-full">
        <Link to="/" className="flex shrink-0 items-center">
          <span className="text-xl font-bold leading-none tracking-tight text-white sm:text-3xl">
            Fit<span className="text-purple-500">Wit</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-xs font-medium leading-none sm:gap-5 sm:text-base">
          <Link
            to="/"
            className="whitespace-nowrap text-zinc-200 transition hover:text-purple-400"
          >
            Home
          </Link>
          {user ? (
            <Link
              to="/profile"
              className="whitespace-nowrap text-zinc-200 transition hover:text-purple-400"
            >
              Profile
            </Link>
          ) : (
            <Link
              to="/signorlog"
              className="whitespace-nowrap text-zinc-200 transition hover:text-purple-400"
            >
              Sign In
            </Link>
          )}
          <div className="inline-flex h-8 items-center sm:h-9">
            <CartIcon />
          </div>
        </nav>
      </div>
    </header>
  );
}