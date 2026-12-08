import { Link, useLocation } from "react-router-dom";
import { UseAppSelector } from "../app/hooks";

export default function Navbar() {
  const location = useLocation();
  const user = UseAppSelector((state) => state.auth.user);

  const handleAboutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (location.pathname === "/") {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleFAQsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (location.pathname === "/") {
      document.getElementById("FAQs")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b-4 border-purple-500 bg-zinc-950/95 backdrop-blur">
      <nav className="mx-auto flex max-w-full items-center justify-between px-[16px] py-[12px] sm:px-[32px] sm:py-[16px]">
        <Link to="/" className="flex shrink-0 items-center">
          <span className="text-[20px] font-bold leading-none tracking-tight text-white sm:text-[30px]">
            Fit<span className="text-purple-500">Wit</span>
          </span>
        </Link>

        <div className="flex items-center gap-[12px] text-[12px] font-medium leading-none text-zinc-300 sm:gap-[24px] sm:text-[16px]">
          <Link to="/shop" className="whitespace-nowrap transition hover:text-purple-400">
            Shop
          </Link>
          <a
            href="#about"
            onClick={handleAboutClick}
            className="whitespace-nowrap transition hover:text-purple-400"
          >
            About Us
          </a>
          <a
            href="#FAQs"
            onClick={handleFAQsClick}
            className="whitespace-nowrap transition hover:text-purple-400"
          >
            FAQs
          </a>
          {user ? (
            <Link
              to="/profile"
              className="inline-flex h-[32px] items-center justify-center rounded-[8px] border border-purple-500/40 bg-purple-500/15 px-[12px] text-[12px] font-semibold text-purple-300 transition hover:bg-purple-500/25 sm:h-[36px] sm:rounded-[12px] sm:px-[16px] sm:text-[14px]"
            >
              Profile
            </Link>
          ) : (
            <Link
              to="/signorlog"
              className="inline-flex h-[32px] items-center justify-center rounded-[8px] bg-purple-500 px-[12px] text-[12px] font-bold text-zinc-950 transition hover:bg-purple-400 sm:h-[36px] sm:rounded-[12px] sm:px-[16px] sm:text-[14px]"
            >
              Sign In
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}