import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t-5 border-purple-500 bg-zinc-950 px-6 py-3 text-zinc-300">
      <div className="mx-auto flex max-w-full flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <Link to="/">
          <span className="text-lg font-bold tracking-tight text-white">
            Fit<span className="text-purple-500">Wit</span>
          </span>
        </Link>

        <p className="text-xs text-zinc-400">
          Smart fuel and reliable training gear for everyday sessions.
        </p>
      </div>

      <div className="mx-auto mt-2.5 flex max-w-full flex-col items-center justify-between gap-1 border-t-3 border-zinc-800/80 pt-2 text-[11px] text-zinc-500 sm:flex-row">
        <p>&copy; {new Date().getFullYear()} FitWit. All rights reserved.</p>
        <p>Consumables &bull; Gear &amp; Accessories</p>
      </div>
    </footer>
  );
}