import React, { useState } from "react";
import { Link } from "react-router-dom";

const EDITIONS = [
  {
    id: "50ml",
    label: "50 ml Fluted Flacon",
    price: "$290",
    concentration: "28% Extrait de Parfum",
    vessel: "12-rib annealed crystal, 12-facet smoked stopper, turned brass collar",
    batch: "Batch G-04, Grasse",
  },
  {
    id: "100ml",
    label: "100 ml Atelier Carafe",
    price: "$460",
    concentration: "28% Extrait de Parfum",
    vessel: "Hand-numbered apothecary decanter with refillable brass atomizer",
    batch: "Batch G-04, Limited 150 pcs",
  },
  {
    id: "2ml",
    label: "2 ml Discovery Study",
    price: "$38",
    concentration: "28% Extrait de Parfum",
    vessel: "Amber borosilicate vial with cotton-rag olfactory blotter card",
    batch: "Complimentary credit toward 50 ml flacon",
  },
];

const EXTRACTION_LEDGER = [
  {
    label: "Maceration Cycle",
    value: "Eight weeks in cool dark stone vessels before cold filtration",
  },
  {
    label: "Heart Extraction",
    value: "Steam-distilled Haitian vetiver rhizomes folded into dawn Damascus petals",
  },
  {
    label: "Fixative Core",
    value: "Fossilized amber resin tincture aged fourteen months in linen-sealed glass",
  },
  {
    label: "Vessel Architecture",
    value: "Twelve radial glass flutes poured to refract light across the amber column",
  },
];

const RAW_MATERIALS = [
  {
    src: "/vetiva/vetiver.webp",
    name: "Haitian Vetiver Root",
    origin: "Les Cayes Coastal Loam",
    note: "Dry earthen smoke, green sap, dark cedar root washed and dried over volcanic basalt.",
    offsetClass: "md:mt-0",
  },
  {
    src: "/vetiva/rose.webp",
    name: "Damascus Rose",
    origin: "First-Light Petal Pick",
    note: "Honeyed crimson spice captured before solar heat draws volatile rose alcohols away.",
    offsetClass: "md:mt-16",
  },
  {
    src: "/vetiva/amber-resin.webp",
    name: "Amber Resin",
    origin: "Aged Botanical Fixative",
    note: "Warm translucent fossil resin melting salt, toasted benzoin, and honeyed skin depth.",
    offsetClass: "md:mt-32",
  },
];

/**
 * Fixed editorial navigation bar bridging pinned video chapters, atelier sections,
 * and study routes cleanly across desktop and 390px mobile viewports.
 */
export const VetivaNavbar = ({ onJumpSection }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const jump = (target) => {
    setMenuOpen(false);
    onJumpSection(target);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#D8B78E]/15 bg-[#140605]/78 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-12">
        <Link
          to="/"
          className="text-[23px] font-black tracking-[0.04em] text-[#F3E9E4] transition-opacity hover:opacity-80"
          style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
        >
          VETIVA
        </Link>

        <nav
          aria-label="Vetiva chapter navigation"
          className="hidden items-center gap-8 text-[13px] tracking-[0.04em] text-[#F3E9E4]/80 md:flex"
        >
          <button
            type="button"
            onClick={() => jump("hero")}
            className="cursor-pointer transition-colors hover:text-[#D8B78E]"
          >
            Distillation
          </button>
          <button
            type="button"
            onClick={() => jump("accord")}
            className="cursor-pointer transition-colors hover:text-[#D8B78E]"
          >
            The Accord
          </button>
          <button
            type="button"
            onClick={() => jump("ingredients")}
            className="cursor-pointer transition-colors hover:text-[#D8B78E]"
          >
            Ingredients
          </button>
          <button
            type="button"
            onClick={() => jump("extraction")}
            className="cursor-pointer transition-colors hover:text-[#D8B78E]"
          >
            Maceration
          </button>
        </nav>

        <div className="flex items-center gap-4 text-[13px]">
          <Link
            to="/halden"
            className="hidden text-[#F3E9E4]/75 transition-colors hover:text-[#D8B78E] sm:inline-block"
          >
            Next: Halden
          </Link>
          <Link
            to="/"
            className="hidden text-[#F3E9E4]/75 transition-colors hover:text-[#D8B78E] sm:inline-block"
          >
            Index
          </Link>
          <button
            type="button"
            onClick={() => jump("collection")}
            className="inline-flex h-9 cursor-pointer items-center border border-[#D8B78E]/65 px-4 text-[12px] font-medium tracking-[0.08em] uppercase text-[#F3E9E4] transition-colors hover:bg-[#D8B78E] hover:text-[#140605]"
          >
            Reserve
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D8B78E]/25 text-[#F3E9E4] md:hidden"
          >
            {menuOpen ? "×" : "≡"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#D8B78E]/15 bg-[#140605] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-3 text-[15px] text-[#F3E9E4]">
            <button type="button" onClick={() => jump("hero")} className="py-1 text-left">
              Distillation Cinema
            </button>
            <button type="button" onClick={() => jump("accord")} className="py-1 text-left">
              The Accord
            </button>
            <button type="button" onClick={() => jump("ingredients")} className="py-1 text-left">
              Ingredients Dossier
            </button>
            <button type="button" onClick={() => jump("collection")} className="py-1 text-left">
              Collection & Reserve
            </button>
            <div className="mt-2 flex gap-5 border-t border-[#D8B78E]/15 pt-3 text-[13px] text-[#D8B78E]">
              <Link to="/halden">Next: Halden</Link>
              <Link to="/">All Studies</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

/**
 * Post-scroll editorial atelier sections: staggered botanical plates, maceration ledger,
 * interactive bottle reserve selector, and Paris/Grasse architectural footer.
 */
export const VetivaDossierAndFooter = ({ onJumpSection }) => {
  const [selectedId, setSelectedId] = useState("50ml");
  const [reserved, setReserved] = useState(false);

  const activeEdition = EDITIONS.find((e) => e.id === selectedId) || EDITIONS[0];

  return (
    <div className="relative z-20 bg-[#140605] text-[#F3E9E4]">
      {/* Section 1 — Raw Materials Dossier */}
      <section
        id="ingredients"
        className="mx-auto max-w-[1440px] border-t border-[#D8B78E]/20 px-6 py-24 md:px-14 md:py-32"
      >
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="text-[13px] tracking-[0.04em] text-[#D8B78E]">
              Botanical provenance
            </p>
            <h2
              className="mt-4 text-[clamp(2.8rem,6.6vw,6.2rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#F3E9E4]"
              style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
            >
              Three wild
              <br />
              <span className="italic text-[#D99A9F]">isolates, uncut.</span>
            </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-[#F3E9E4]/78 md:col-span-5">
            Formulated without synthetic musks or optical dyes. The warm amber luminescence visible inside every fluted flacon comes purely from slow amber resin maceration in alcohol.
          </p>
        </div>

        {/* Staggered asymmetric editorial gallery */}
        <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          {RAW_MATERIALS.map((item) => (
            <article key={item.name} className={`group ${item.offsetClass}`}>
              <div className="overflow-hidden border border-[#D8B78E]/20 bg-[#1D0A08]">
                <img
                  src={item.src}
                  alt={item.name}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-4 border-t border-[#D8B78E]/20 pt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    className="text-[24px] font-black text-[#F3E9E4]"
                    style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
                  >
                    {item.name}
                  </h3>
                  <span className="text-[11px] tracking-[0.14em] uppercase text-[#D8B78E]">
                    {item.origin}
                  </span>
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-[#F3E9E4]/72">{item.note}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2 — Extraction Ledger */}
      <section
        id="extraction"
        className="border-t border-[#D8B78E]/15 bg-[#1B0907] py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-14">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[12px] tracking-[0.2em] uppercase text-[#D8B78E]">
                Grasse Cellar Protocol
              </p>
              <h2
                className="mt-4 text-[clamp(2.5rem,5.4vw,4.9rem)] leading-[0.9] font-black tracking-[-0.025em] text-[#F3E9E4]"
                style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
              >
                Distilled slowly
                <br />
                in small crystal.
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#F3E9E4]/76">
                Every bottle opens with sharp smoky root, softens rapidly through spiced crimson rosewater, and rests on skin as dark molten resin through dusk.
              </p>
            </div>

            <div className="divide-y divide-[#D8B78E]/20 border-y border-[#D8B78E]/20 lg:col-span-7">
              {EXTRACTION_LEDGER.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <dt className="text-[12px] tracking-[0.14em] uppercase text-[#D8B78E] sm:col-span-4">
                    {row.label}
                  </dt>
                  <dd className="text-[16px] leading-relaxed text-[#F3E9E4]/88 sm:col-span-8">
                    {row.value}
                  </dd>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 — Allocation & Edition Selector */}
      <section
        id="collection"
        className="border-t border-[#D8B78E]/15 bg-[#140605] py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-14">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-[12px] tracking-[0.2em] uppercase text-[#D8B78E]">
                Numbered Release
              </p>
              <h2
                className="mt-4 text-[clamp(2.8rem,6vw,5.8rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#F3E9E4]"
                style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
              >
                Vetiva Extrait
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#F3E9E4]/78">
                Select vessel volume from the Grasse autumn pouring. Orders ship wrapped in waxed cotton paper with an unbleached blotter strip.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {EDITIONS.map((edition) => {
                  const active = edition.id === selectedId;
                  return (
                    <button
                      key={edition.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(edition.id);
                        setReserved(false);
                      }}
                      className={`cursor-pointer border px-5 py-3 text-left transition-colors ${
                        active
                          ? "border-[#D8B78E] bg-[#D8B78E] text-[#140605]"
                          : "border-[#D8B78E]/30 bg-transparent text-[#F3E9E4] hover:border-[#D8B78E]"
                      }`}
                    >
                      <span className="block text-[13px] font-medium">{edition.label}</span>
                      <span
                        className={`mt-0.5 block text-[12px] ${
                          active ? "text-[#140605]/80" : "text-[#D8B78E]"
                        }`}
                      >
                        {edition.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-[#D8B78E]/25 bg-[#1B0907] p-8 md:p-10 lg:col-span-6">
              <div className="flex items-baseline justify-between border-b border-[#D8B78E]/20 pb-5">
                <div>
                  <h3
                    className="text-[28px] font-black text-[#F3E9E4]"
                    style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
                  >
                    {activeEdition.label}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#D8B78E]">{activeEdition.concentration}</p>
                </div>
                <span
                  className="text-[32px] font-black text-[#F3E9E4]"
                  style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
                >
                  {activeEdition.price}
                </span>
              </div>

              <div className="mt-6 space-y-3 text-[14px] text-[#F3E9E4]/80">
                <p>{activeEdition.vessel}</p>
                <p className="text-[#D99A9F]">{activeEdition.batch}</p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setReserved((r) => !r)}
                  className={`inline-flex h-12 cursor-pointer items-center border px-7 text-[13px] font-medium tracking-[0.08em] uppercase transition-colors ${
                    reserved
                      ? "border-[#D99A9F] bg-[#D99A9F] text-[#140605]"
                      : "border-[#F3E9E4] bg-[#F3E9E4] text-[#140605] hover:bg-transparent hover:text-[#F3E9E4]"
                  }`}
                >
                  {reserved ? "Allocation Reserved ✓" : `Reserve ${activeEdition.label}`}
                </button>
                <button
                  type="button"
                  onClick={() => onJumpSection("hero")}
                  className="inline-flex h-12 cursor-pointer items-center border border-[#D8B78E]/35 px-6 text-[13px] text-[#F3E9E4] transition-colors hover:border-[#D8B78E]"
                >
                  Replay Film
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Luxury Footer */}
      <footer className="border-t border-[#D8B78E]/20 bg-[#0E0403] px-6 pt-16 pb-12 text-[#F3E9E4] md:px-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="border-b border-[#D8B78E]/15 pb-10">
            <p
              className="text-[clamp(3.6rem,11vw,10.5rem)] leading-[0.82] font-black tracking-[-0.03em] text-[#D8B78E]/90"
              style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
            >
              VETIVA
            </p>
          </div>

          <div className="mt-10 grid gap-10 text-[13px] text-[#F3E9E4]/72 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-medium tracking-[0.12em] uppercase text-[#D8B78E]">
                Maison Vetiva
              </p>
              <p className="mt-3 leading-relaxed">
                14 Rue Jean Ossola
                <br />
                06130 Grasse, France
              </p>
            </div>

            <div>
              <p className="font-medium tracking-[0.12em] uppercase text-[#D8B78E]">Chapters</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpSection("hero")}
                    className="cursor-pointer transition-colors hover:text-[#F3E9E4]"
                  >
                    Suspended Flacon
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpSection("accord")}
                    className="cursor-pointer transition-colors hover:text-[#F3E9E4]"
                  >
                    Submerged Accord
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpSection("ingredients")}
                    className="cursor-pointer transition-colors hover:text-[#F3E9E4]"
                  >
                    Botanical Plates
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpSection("collection")}
                    className="cursor-pointer transition-colors hover:text-[#F3E9E4]"
                  >
                    Bottle Allocation
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-medium tracking-[0.12em] uppercase text-[#D8B78E]">
                Five Product Studies
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link to="/halden" className="transition-colors hover:text-[#F3E9E4]">
                    Halden — Acoustic Monitor
                  </Link>
                </li>
                <li>
                  <Link to="/mala" className="transition-colors hover:text-[#F3E9E4]">
                    Mala — Chikmagalur Coffee
                  </Link>
                </li>
                <li>
                  <Link to="/kite" className="transition-colors hover:text-[#F3E9E4]">
                    Kite — Running Footwear
                  </Link>
                </li>
                <li>
                  <Link to="/tide" className="transition-colors hover:text-[#F3E9E4]">
                    Tide — Dive Chronometer
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-medium tracking-[0.12em] uppercase text-[#D8B78E]">Archive</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link to="/" className="transition-colors hover:text-[#F3E9E4]">
                    Studio Index
                  </Link>
                </li>
                <li>
                  <Link to="/studio" className="transition-colors hover:text-[#F3E9E4]">
                    Shader Sandbox
                  </Link>
                </li>
                <li>
                  <span className="text-[#F3E9E4]/50">Extrait 50 ml · Edition G-04</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#D8B78E]/15 pt-6 text-[12px] text-[#F3E9E4]/50 sm:flex-row">
            <span>© 2026 Vetiva Parfumeur Grasse. Fictional product study.</span>
            <span>Root, Rose & Amber Resin</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
