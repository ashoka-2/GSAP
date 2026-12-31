import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLenisScrollTrigger } from "../../../hooks/useLenisScrollTrigger.js";
import { VetivaLoader, VetivaWebGLFallback } from "./VetivaFallback.jsx";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const VetivaScene = lazy(() => import("./VetivaScene.jsx"));

function checkWebGLSupport() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

const BOTANICALS = [
  {
    src: "/vetiva/vetiver.webp",
    title: "Haitian vetiver root",
    origin: "Les Cayes harvest",
    posClass: "left-[5%] top-[14%] md:left-[7%] md:top-[18%]",
    depth: 1.0,
  },
  {
    src: "/vetiva/rose.webp",
    title: "Damascus rose",
    origin: "Dawn petal extraction",
    posClass: "right-[5%] top-[16%] md:right-[7%] md:top-[16%]",
    depth: 1.35,
  },
  {
    src: "/vetiva/amber-resin.webp",
    title: "Amber resin",
    origin: "Aged warm fixative",
    posClass: "left-[8%] bottom-[13%] md:left-[11%] md:bottom-[14%]",
    depth: 0.85,
  },
];

/**
 * VETIVA Stage 2 Experience (/vetiva): Lenis smooth scroll + pinned GSAP ScrollTrigger
 * choreography, SplitText intro, botanical depth plates, and high-contrast ink thresholds.
 */
const VetivaPage = () => {
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);
  const trackRef = useRef(null);
  const introTitleRef = useRef(null);
  const headerRef = useRef(null);
  const arrivalRef = useRef(null);
  const uncorkRef = useRef(null);
  const notesRef = useRef(null);
  const infusionRef = useRef(null);
  const sealedRef = useRef(null);
  const botanicalRefs = useRef([]);

  const scrollStateRef = useRef({ progress: 0 });
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useLenisScrollTrigger({ enabled: true });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;

      botanicalRefs.current.forEach((el, idx) => {
        if (!el) return;
        const depth = BOTANICALS[idx]?.depth ?? 1;
        gsap.to(el, {
          x: nx * 16 * depth,
          y: ny * 12 * depth,
          duration: 0.65,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    };

    const onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      pointerRef.current.x = (t.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (t.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  useGSAP(
    () => {
      let splitInstance;
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      // 1. Intro SplitText reveal on arrival headline
      if (introTitleRef.current && !prefersReduced) {
        splitInstance = SplitText.create(introTitleRef.current, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) => {
            return gsap.from(self.lines, {
              yPercent: 105,
              opacity: 0,
              duration: 0.95,
              stagger: 0.1,
              ease: "power3.out",
            });
          },
        });
      }

      // 2. Discrete opacity/ink envelopes aligned with background thresholds:
      // 0.00..0.32 oxblood (#F3E9E4 ink)
      // 0.41..0.59 ivory (#3B0A14 ink)
      // 0.66..1.00 oxblood (#F3E9E4 ink)
      const updateChapterLayers = (p) => {
        const setLayer = (el, vis, yOffset = 0) => {
          if (!el) return;
          el.style.opacity = vis.toFixed(3);
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
          el.style.pointerEvents = vis > 0.25 ? "auto" : "none";
        };

        // Arrival: 0 -> 0.16 fade out by 0.21
        const aVis = 1 - gsap.utils.clamp(0, 1, (p - 0.12) / 0.09);
        setLayer(arrivalRef.current, aVis, -p * 60);

        // Uncork: visible 0.18 -> 0.34 (well before ivory background switches at 0.35..0.40)
        const uIn = gsap.utils.clamp(0, 1, (p - 0.17) / 0.06);
        const uOut = 1 - gsap.utils.clamp(0, 1, (p - 0.29) / 0.05);
        setLayer(uncorkRef.current, uIn * uOut, (1 - uIn) * 24 - (1 - uOut) * 24);

        // Botanical Notes on ivory: strictly inside 0.41 -> 0.59 so contrast stays >10:1
        const nIn = gsap.utils.clamp(0, 1, (p - 0.405) / 0.05);
        const nOut = 1 - gsap.utils.clamp(0, 1, (p - 0.545) / 0.045);
        const nVis = nIn * nOut;
        setLayer(notesRef.current, nVis, (1 - nIn) * 26);

        // Infusion: strictly inside 0.66 -> 0.86 after oxblood ground restores
        const iIn = gsap.utils.clamp(0, 1, (p - 0.655) / 0.06);
        const iOut = 1 - gsap.utils.clamp(0, 1, (p - 0.82) / 0.05);
        setLayer(infusionRef.current, iIn * iOut, (1 - iIn) * 24);

        // Sealed finale: 0.86 -> 1.00
        const sIn = gsap.utils.clamp(0, 1, (p - 0.855) / 0.065);
        setLayer(sealedRef.current, sIn, (1 - sIn) * 22);

        // Header ink flip strictly inside ivory chapter (0.40..0.60)
        if (headerRef.current) {
          const onIvory = p >= 0.39 && p <= 0.61;
          headerRef.current.style.color = onIvory ? "#3B0A14" : "#F3E9E4";
        }
      };

      updateChapterLayers(0);

      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          updateChapterLayers(self.progress);
        },
      });

      return () => {
        splitInstance?.revert();
      };
    },
    { scope: trackRef }
  );

  return (
    <div
      ref={trackRef}
      className="relative min-h-[500vh] w-full bg-[#3B0A14] text-[#F3E9E4]"
      style={{ fontFamily: "'Jost', sans-serif" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Persistent 3D WebGL stage */}
        <div className="absolute inset-0 z-0">
          {hasWebGL ? (
            <Suspense fallback={<VetivaLoader />}>
              <VetivaScene
                scrollStateRef={scrollStateRef}
                pointerRef={pointerRef}
                isMobile={isMobile}
              />
            </Suspense>
          ) : (
            <VetivaWebGLFallback />
          )}
        </div>

        {/* Quiet Top Navigation */}
        <header
          ref={headerRef}
          className="pointer-events-none absolute top-0 left-0 right-0 z-30 flex h-16 items-center justify-between px-6 transition-colors duration-200 md:px-12"
          style={{ color: "#F3E9E4" }}
        >
          <Link
            to="/"
            className="pointer-events-auto text-[24px] font-black tracking-[-0.02em] transition-opacity hover:opacity-75"
            style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
          >
            Vetiva
          </Link>
          <div className="pointer-events-auto flex items-center gap-6 text-[13px] opacity-80">
            <Link to="/halden" className="transition-opacity hover:opacity-100">
              Next: Halden
            </Link>
            <Link to="/" className="transition-opacity hover:opacity-100">
              Index
            </Link>
          </div>
        </header>

        {/* Chapter 0% — Arrival */}
        <section
          ref={arrivalRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[74vw]">
            <h1
              ref={introTitleRef}
              className="text-[clamp(3.2rem,7.8vw,7.5rem)] leading-[0.86] font-black tracking-[-0.03em] text-[#F3E9E4] drop-shadow-[0_14px_38px_rgba(20,2,6,0.55)]"
              style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
            >
              Root, resin,
              <br />
              <span className="italic text-[#D99A9F]">warm amber.</span>
            </h1>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#F3E9E4]/85 md:text-[16px]">
              Haitian vetiver, Damascus rose, and fossilized amber resin macerated into warm glass.
            </p>
          </div>
        </section>

        {/* Chapter 25% — Uncorking */}
        <section
          ref={uncorkRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:ml-2 md:max-w-[68vw]">
            <h2
              className="text-[clamp(3rem,7.8vw,7.6rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#F3E9E4] drop-shadow-[0_12px_34px_rgba(20,2,6,0.5)]"
              style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
            >
              Lifted in
              <br />
              <span className="italic text-[#C97B2D]">heavy crystal.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#F3E9E4]/85">
              A 12-facet smoked stopper and turned brass collar release the atomizer core, exposing aged amber extract inside fluted French glass.
            </p>
          </div>
        </section>

        {/* Chapter 50% — Botanical Deconstruction on Ivory (#F3E9E4 ground, #3B0A14 ink) */}
        <section
          ref={notesRef}
          className="pointer-events-none absolute inset-0 z-10 opacity-0"
        >
          {/* Floating CC BY-SA Botanical Macro Specimens with pointer parallax */}
          {BOTANICALS.map((item, idx) => (
            <figure
              key={item.title}
              ref={(el) => {
                botanicalRefs.current[idx] = el;
              }}
              className={`absolute hidden w-36 overflow-hidden border border-[#3B0A14]/18 bg-[#F3E9E4] shadow-[0_18px_40px_rgba(28,4,9,0.16)] sm:block lg:w-44 ${item.posClass}`}
            >
              <img
                src={item.src}
                alt={item.title}
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
              />
              <figcaption className="px-3 py-2 text-[11px] leading-tight text-[#3B0A14]">
                <span className="block font-medium">{item.title}</span>
                <span className="text-[#3B0A14]/65">{item.origin}</span>
              </figcaption>
            </figure>
          ))}

          {/* Mobile + Desktop Central Editorial Notes Overlay */}
          <div className="flex h-full flex-col justify-end px-6 pb-6 md:items-end md:justify-end md:px-14 md:pb-10">
            <div className="w-full md:max-w-[54vw] md:text-right">
              <h2
                className="text-[clamp(2.4rem,5.8vw,5.4rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#3B0A14]"
                style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
              >
                Three raw elements,
                <br />
                nothing synthetic.
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 sm:hidden">
              {BOTANICALS.map((item) => (
                <div
                  key={item.title}
                  className="overflow-hidden border border-[#3B0A14]/15 bg-[#F3E9E4]"
                >
                  <img
                    src={item.src}
                    alt={item.title}
                    className="aspect-[5/4] w-full object-cover"
                    loading="lazy"
                  />
                  <p className="px-1.5 py-1.5 text-[10px] leading-tight font-medium text-[#3B0A14]">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 75% — Reassembly & Infusion */}
        <section
          ref={infusionRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:items-end md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[64vw] md:text-right">
            <h2
              className="text-[clamp(3rem,7.8vw,7.4rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#F3E9E4] drop-shadow-[0_12px_34px_rgba(20,2,6,0.5)]"
              style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
            >
              Sealed at
              <br />
              <span className="italic text-[#D99A9F]">nightfall.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#F3E9E4]/85 md:ml-auto">
              Eight weeks in cool dark stone let smoky vetiver roots settle into resinous amber warmth.
            </p>
          </div>
        </section>

        {/* Chapter 100% — Sealed Edition */}
        <section
          ref={sealedRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[68vw]">
            <h2
              className="text-[clamp(3.3rem,8.2vw,7.8rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#F3E9E4] drop-shadow-[0_12px_34px_rgba(20,2,6,0.5)]"
              style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
            >
              Vetiva
              <br />
              Extrait
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#F3E9E4]/85">
              Haitian vetiver root, Damascus rose, and amber resin. Fluted 50 ml crystal flacon.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/halden"
                className="inline-flex h-11 items-center border border-[#F3E9E4] bg-[#F3E9E4] px-6 text-[13px] font-medium text-[#3B0A14] transition-colors hover:bg-transparent hover:text-[#F3E9E4]"
              >
                Explore Halden
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center border border-[#D99A9F]/40 px-6 text-[13px] text-[#F3E9E4] transition-colors hover:border-[#F3E9E4]"
              >
                All Studies
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default VetivaPage;
