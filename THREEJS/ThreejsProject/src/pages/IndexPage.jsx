import React from "react";
import { Link } from "react-router-dom";

const SITES = [
  {
    path: "/vetiva",
    name: "Vetiva",
    product: "Extrait de parfum",
    status: "Stage 1 active",
    ready: true,
  },
  {
    path: "/halden",
    name: "Halden",
    product: "Over-ear headphones",
    status: "Queued",
    ready: false,
  },
  {
    path: "/mala",
    name: "Mala",
    product: "Single-origin Indian coffee",
    status: "Queued",
    ready: false,
  },
  {
    path: "/kite",
    name: "Kite",
    product: "Running shoe",
    status: "Queued",
    ready: false,
  },
  {
    path: "/tide",
    name: "Tide",
    product: "Mechanical dive watch",
    status: "Queued",
    ready: false,
  },
];

/**
 * Simple index route linking each product site and the shader effects sandbox.
 */
const IndexPage = () => {
  return (
    <div
      className="min-h-screen w-full overflow-y-auto bg-[#121214] px-6 py-12 text-[#F2F2F2] md:px-14 md:py-16"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="mx-auto max-w-4xl">
        <header className="flex items-baseline justify-between border-b border-white/10 pb-6">
          <h1 className="text-[28px] font-medium tracking-[-0.03em]">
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
            <div
              key={site.path}
              className="flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-[24px] font-normal tracking-[-0.02em]">
                  {site.name}
                </h2>
                <p className="mt-1 text-[14px] text-white/55">{site.product}</p>
              </div>
              {site.ready ? (
                <Link
                  to={site.path}
                  className="inline-flex h-10 w-fit items-center border border-white/25 px-5 text-[13px] font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-[#121214]"
                >
                  Open {site.name}
                </Link>
              ) : (
                <span className="text-[13px] text-white/40">{site.status}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IndexPage;
