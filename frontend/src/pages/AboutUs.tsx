export default function AboutUs() {
  return (
    <section
      id="about"
      className="max-w-full scroll-mt-24 px-4 pb-8 pt-2 sm:px-6"
    >
      <div className="rounded-3xl border-3 border-zinc-700 bg-zinc-950 p-6 text-white sm:p-10">
        <span className="inline-block rounded-full bg-purple-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-purple-300">
          About Us
        </span>

        <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
          Built for Consistent Daily Training
        </h2>

        <div className="mt-5 space-y-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
          <p>
            FitWit started with a simple goal: keep training essentials
            straightforward and reliable. Whether you are stocking up on daily
            consumables like protein powders, creatine, pre-workouts, and
            protein bars or picking up gym bags, shakers, gloves, and belts,
            everything is organized so you can find what fits your routine fast.
          </p>
          <p>
            Instead of cluttered catalogs or confusing choices, we focus on
            practical gear and clean everyday nutrition for people who show up
            session after session.
          </p>
          <p>
            From early-morning warmups and heavy compound sets to post-session
            recovery, FitWit is built to keep your everyday kit simple,
            dependable, and easy to restock whenever you need it.
          </p>
        </div>

        <div className="mt-8 grid gap-5 border-t-3 border-zinc-800 pt-7 md:grid-cols-2">
          <div className="rounded-2xl border-3 border-zinc-700/50 bg-zinc-900/80 p-5">
            <h3 className="text-base font-bold text-purple-400 sm:text-lg">
              Everyday Consumables
            </h3>
            <p className="mt-2 text-base leading-relaxed text-zinc-300 sm:text-lg">
              Protein powders, creatine, pre-workouts, and protein bars chosen
              to support daily training intensity, focus, and post-workout
              recovery.
            </p>
          </div>

          <div className="rounded-2xl border-3 border-zinc-700/50 bg-zinc-900/80 p-5">
            <h3 className="text-base sm:text-lg font-bold text-purple-400">
              Reliable Gym Gear
            </h3>
            <p className="mt-2 text-base sm:text-lg leading-relaxed text-zinc-300">
              Spacious gym bags, shakers, lifting gloves, and support belts
              built to handle regular sessions, travel, and heavy lifts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}