import React from "react";
import { Link } from "react-router-dom";

const SITES = [
  {
    path: "/vetiva",
    name: "Vetiva",
    product: "Extrait de parfum — fluted crystal bottle & opaque amber resin",
    swatch: "#3B0A14",
    accent: "#C97B2D",
    font: "'Bodoni Moda', Georgia, serif",
    weight: 900,
  },
  {
    path: "/halden",
    name: "Halden",
    product: "Over-ear acoustic monitor — exploded transducer & pointer sound rings",
    swatch: "#23262B",
    accent: "#2743FF",
    font: "'Clash Display', 'Space Grotesk', sans-serif",
    weight: 700,
  },
  {
    path: "/mala",
    name: "Mala",
    product: "Single-origin Indian coffee — pouring beans coalescing into pouch",
    swatch: "#2A1810",
    accent: "#B3202A",
    font: "'Fraunces', Georgia, serif",
    weight: 900,
  },
  {
    path: "/kite",
    name: "Kite",
    product: "Performance runner — depth type marquee, forefoot flex & velocity wake",
    swatch: "#14102B",
    accent: "#B8F2D8",
    font: "'Syne', 'Anton', sans-serif",
    weight: 800,
  },
  {
    path: "/tide",
    name: "Tide",
    product: "Mechanical dive watch — water caustics, abyssal lume & movement reveal",
    swatch: "#04202C",
    accent: "#B08D57",
    font: "'Cormorant Garamond', Georgia, serif",
    weight: 700,
  },
];

/**
 * Index route linking all five distinct product hero websites and the /studio sandbox.
 */
const IndexPage = () => {
  return (
    <div
      className="min-h-screen w-full bg-[#121214] px-6 py-12 text-[#F2F2F2] md:px-14 md:py-16"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="mx-auto max-w-4xl">
        <header className="flex items-baseline justify-between border-b border-white/10 pb-6">
          <h1 className="text-[30px] font-medium tracking-[-0.03em]">
            Product Studies
          </h1>
          <Link
            to="/studio"
            className="text-[14px] text-white/60 transition-colors hover:text-white"
          >
            Effects Sandbox
          </Link>
        </header>

        <div className="mt-8 divide-y divide-white/10 border-b border-white/10">
          {SITES.map((site) => (
            <Link
              key={site.path}
              to={site.path}
              className="group flex flex-col justify-between gap-4 py-6 transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:px-3"
            >
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/15"
                  style={{ backgroundColor: site.swatch }}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: site.accent }}
                  />
                </span>
                <div>
                  <h2
                    className="text-[32px] leading-none tracking-[-0.02em] text-white"
                    style={{ fontFamily: site.font, fontWeight: site.weight }}
                  >
                    {site.name}
                  </h2>
                  <p className="mt-1.5 text-[14px] text-white/60">
                    {site.product}
                  </p>
                </div>
              </div>
              <span className="inline-flex h-10 w-fit items-center border border-white/25 px-5 text-[13px] font-medium text-white transition-colors group-hover:border-white group-hover:bg-white group-hover:text-[#121214]">
                Open {site.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IndexPage;
