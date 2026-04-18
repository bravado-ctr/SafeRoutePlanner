import { Link } from "react-router-dom";

import heroImg from "../assets/hero.png";
import sectionImg from "../assets/section.png";

const features = [
  {
    icon: "🗺️",
    title: "Safe Route Planning",
    description: "Find the cleanest path between two locations."
  },
  {
    icon: "📍",
    title: "Hyper-Local AQI",
    description: "Explore air quality at neighborhood level."
  },
  {
    icon: "📊",
    title: "Pollution Insights",
    description: "Understand why pollution rises in your area."
  }
];

function LandingPage() {
  return (
    <main className="bg-bgDark text-white">
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 text-center">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <img
            src={heroImg}
            alt=""
            className="h-full min-h-[100vh] w-full object-cover"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgb(10,12,18)]/75 to-[rgb(10,12,18)]/88" />
        </div>
        <div className="absolute left-6 top-6 z-10 flex items-center gap-2 md:left-10 md:top-10">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-lg font-bold shadow-glow backdrop-blur-sm"
            aria-hidden
          >
            A
          </div>
          <span className="text-sm font-semibold tracking-tight text-white/90">AQI</span>
        </div>
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            Find cleaner air, near you.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-gray-300 md:text-lg">
            Explore real-time AQI, discover safer routes, and plan your day with cleaner air in
            mind.
          </p>
          <Link
            to="/dashboard"
            className="mt-8 inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:shadow-soft"
          >
            Check your area
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:items-center">
        <img
          src={sectionImg}
          alt="Air quality visual"
          className="h-72 w-full rounded-2xl object-cover shadow-soft ring-1 ring-white/10 md:h-96"
          width={1200}
          height={800}
          loading="lazy"
          decoding="async"
        />
        <div>
          <h2 className="text-3xl font-semibold">Air quality, made understandable.</h2>
          <p className="mt-4 text-gray-300">
            Most platforms show numbers. We show meaning. Understand where the air is safer, when
            to step out, and why pollution rises around you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 pt-4">
        <h2 className="mb-12 text-center text-3xl font-semibold md:text-left">Platform Features</h2>
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-white/10 bg-cardDark p-8 shadow-glow"
            >
              <span className="text-3xl" aria-hidden>
                {feature.icon}
              </span>
              <h3 className="mt-5 text-xl font-semibold">{feature.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-gray-300">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 text-sm text-gray-300">
          <p>AQI Platform Prototype | Built for cleaner urban decisions</p>
          <p>
            Contact:{" "}
            <a href="mailto:contact@aqiplatform.example" className="text-white/90 underline-offset-2 hover:underline">
              contact@aqiplatform.example
            </a>
          </p>
          <div className="flex items-center gap-4">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-base"
              title="Social (placeholder)"
              aria-label="Social link placeholder"
            >
              📷
            </span>
            <a
              href="mailto:contact@aqiplatform.example"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-base transition hover:bg-white/10"
              title="Email"
              aria-label="Email"
            >
              ✉️
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
