import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/NavbarLP";
import AboutUs from "./AboutUs";
import lp1 from "../assets/lp1.jpg";
import lp2 from "../assets/lp2.jpg";
import lp3 from "../assets/lp3.jpg";
import Footer from "../components/Footer";
import FAQs from "../components/FAQs";
import { useState,useEffect } from "react";

export default function LandingPage() {
  const [isLaunching, setIsLaunching] = useState(false);
  const navigate = useNavigate();

  const handleGoToShop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isLaunching) return;

    setIsLaunching(true);
    setTimeout(() => {
      navigate("/shop");
    }, 1000);
  };

  useEffect(() => {
    document.documentElement.classList.add("landing-scale");
    return () => {
      document.documentElement.classList.remove("landing-scale");
    };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-800 text-zinc-900">
      <Navbar />
      <main className="max-w-full px-4 py-6 sm:px-6">
        <section className="grid items-center gap-8 rounded-3xl border-3 border-zinc-700 bg-zinc-950 p-6 text-white sm:p-10 lg:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-block rounded-full bg-purple-500/20 px-3.5 py-1 text-xs sm:text-base font-semibold uppercase tracking-wider text-purple-300">
              Welcome to FitWit
            </span>
            <h1 className="text-2xl font-extrabold leading-tight sm:text-5xl">
              Smart Fuel. <span className="text-purple-400">Serious Gear.</span>
            </h1>
            <p className="text-base leading-relaxed text-zinc-300 sm:text-lg">
              FitWit is your spot for daily training essentials, bringing together
              clean consumables like protein powders, creatine, pre-workouts, and
              protein bars alongside reliable gym gear like bags, shakers,
              gloves, and belts.
            </p>
            <div className="overflow-hidden pt-1">
              <Link
                to="/shop"
                onClick={handleGoToShop}
                className={`inline-block rounded-xl bg-purple-500 px-6 py-3 text-sm sm:text-base font-bold text-zinc-950 transition hover:bg-purple-400 ${
                  isLaunching ? "animate-slide-right-fast" : ""
                }`}
              >
                <span>{isLaunching ? "Let's go" : "Go to Shop"}</span>
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border-3 border-zinc-700">
            <img
              src={lp1}
              alt="Training session at gym"
              className="h-72 w-full object-cover sm:h-80"
            />
          </div>
        </section>

        <section className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border-3 border-zinc-700 bg-zinc-950 p-6 text-white">
            <img
              src={lp2}
              alt="Supplements and nutrition"
              className="mb-4 h-48 border-3 border-zinc-700 w-full rounded-xl object-cover"
            />
            <h2 className="text-lg font-bold text-purple-400 sm:text-xl">Consumables</h2>
            <p className="mt-2 text-base leading-relaxed text-zinc-300 sm:text-lg">
              Protein powders, creatine, pre-workouts, and protein bars picked
              to support daily recovery, energy, and consistency.
            </p>
          </div>

          <div className="rounded-2xl border-3 border-zinc-700 bg-zinc-950 p-6 text-white">
            <img
              src={lp3}
              alt="Gym bags, shakers, gloves and belts"
              className="mb-4 h-48 border-3 border-zinc-700 w-full rounded-xl object-cover"
            />
            <h2 className="text-lg font-bold text-purple-400 sm:text-xl">
              Gear & Accessories
            </h2>
            <p className="mt-2 text-base leading-relaxed text-zinc-300 sm:text-lg">
              Gym bags, shakers, gloves, and gym belts made for everyday
              sessions, grip, and support without fuss.
            </p>
          </div>
        </section>
      </main>
      <AboutUs />
      <FAQs />
      <Footer />
    </div>
  );
}