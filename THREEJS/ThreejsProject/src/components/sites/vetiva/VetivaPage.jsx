import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLenisScrollTrigger } from "../../../hooks/useLenisScrollTrigger.js";
import { VetivaDossierAndFooter, VetivaNavbar } from "./VetivaDossierAndFooter.jsx";
import VetivaVideoCanvas from "./VetivaVideoCanvas.jsx";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * VETIVA (/vetiva): Scroll-scrubbed cinema built around the 10s–20s sequence of
 * gemini_generated_video_08be913f.mp4, synchronized GSAP chapters, fixed atelier navbar,
 * botanical dossier sections, and multi-column footer.
 */
const VetivaPage = () => {
  const pageRef = useRef(null);
  const cinemaTrackRef = useRef(null);
  const introTitleRef = useRef(null);
  const progressBarRef = useRef(null);

  const c0Ref = useRef(null);
  const c25Ref = useRef(null);
  const c50Ref = useRef(null);
  const c75Ref = useRef(null);
  const c100Ref = useRef(null);

  const scrollStateRef = useRef({ progress: 0 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const lenisRef = useLenisScrollTrigger({ enabled: true });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleJumpSection = useCallback(
    (target) => {
      const scrollToPos = (y) => {
        if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.2 });
        else window.scrollTo({ top: y, behavior: "smooth" });
      };

      if (target === "hero") {
        scrollToPos(0);
        return;
      }

      if (target === "accord" && cinemaTrackRef.current) {
        const trackTop = cinemaTrackRef.current.getBoundingClientRect().top + window.scrollY;
        const maxTrack = Math.max(cinemaTrackRef.current.offsetHeight - window.innerHeight, 0);
        scrollToPos(trackTop + maxTrack * 0.5);
        return;
      }

      const domTarget = document.getElementById(target);
      if (domTarget) {
        if (lenisRef.current) lenisRef.current.scrollTo(domTarget, { offset: -64, duration: 1.25 });
        else domTarget.scrollIntoView({ behavior: "smooth" });
      }
    },
    [lenisRef]
  );

  useGSAP(
    () => {
      let splitInstance;
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      if (introTitleRef.current && !prefersReduced) {
        splitInstance = SplitText.create(introTitleRef.current, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
            }),
        });
      }

      const updateCinemaChapters = (p) => {
        const setLayer = (el, vis, yOffset = 0) => {
          if (!el) return;
          el.style.opacity = vis.toFixed(3);
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
          el.style.pointerEvents = vis > 0.25 ? "auto" : "none";
        };

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${gsap.utils.clamp(0, 1, p).toFixed(4)})`;
        }

        // 0% (10.0s): Suspended teardrop bottle inside swirling amber ribbons & VETIVA serif
        setLayer(c0Ref.current, 1 - gsap.utils.clamp(0, 1, (p - 0.11) / 0.08), -p * 36);

        // 25% (12.2s): Camera enters ribbed crystal wall into amber core
        const vIn = gsap.utils.clamp(0, 1, (p - 0.17) / 0.06);
        const vOut = 1 - gsap.utils.clamp(0, 1, (p - 0.30) / 0.06);
        setLayer(c25Ref.current, vIn * vOut, (1 - vIn) * 18);

        // 50% (14.5s): Submerged VETIVA / ROSA / AMBRA chamber with roots, petals, amber resin
        const aIn = gsap.utils.clamp(0, 1, (p - 0.38) / 0.06);
        const aOut = 1 - gsap.utils.clamp(0, 1, (p - 0.56) / 0.06);
        setLayer(c50Ref.current, aIn * aOut, (1 - aIn) * 18);

        // 75% (17.3s): Suspended drop falling onto mirror surface & crown splash
        const dIn = gsap.utils.clamp(0, 1, (p - 0.65) / 0.06);
        const dOut = 1 - gsap.utils.clamp(0, 1, (p - 0.81) / 0.06);
        setLayer(c75Ref.current, dIn * dOut, (1 - dIn) * 18);

        // 100% (19.5s): Flacon rises on concentric gold ripples before entering atelier dossier
        const eIn = gsap.utils.clamp(0, 1, (p - 0.86) / 0.06);
        setLayer(c100Ref.current, eIn, (1 - eIn) * 18);
      };

      updateCinemaChapters(0);

      ScrollTrigger.create({
        trigger: cinemaTrackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          updateCinemaChapters(self.progress);
        },
      });

      return () => splitInstance?.revert();
    },
    { scope: pageRef }
  );

  return (
    <div
      ref={pageRef}
      className="relative w-full bg-[#140605] text-[#F3E9E4]"
      style={{ fontFamily: "'Jost', sans-serif" }}
    >
      <VetivaNavbar onJumpSection={handleJumpSection} />

      {/* Act I — 520vh Scroll-Scrubbed Cinema Sequence (10.0s to 20.0s) */}
      <section ref={cinemaTrackRef} className="relative h-[520vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div className="absolute inset-0 z-0">
            <VetivaVideoCanvas scrollStateRef={scrollStateRef} isMobile={isMobile} />
          </div>

          {/* 0% (10.0s) — Hero Arrival */}
          <div
            ref={c0Ref}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-8 md:px-14 md:pb-12"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-[13px] tracking-[0.04em] text-[#D8B78E]">
                  Extrait de Parfum, Grasse
                </p>
                <h1
                  ref={introTitleRef}
                  className="mt-2 text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#F3E9E4] drop-shadow-[0_12px_32px_rgba(12,4,3,0.85)]"
                  style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
                >
                  Root, resin,
                  <br />
                  <span className="italic text-[#D99A9F]">warm amber.</span>
                </h1>
              </div>

              <div className="flex flex-col items-start gap-3 md:items-end md:text-right">
                <p className="max-w-xs text-[14px] leading-relaxed text-[#F3E9E4]/82">
                  Haitian vetiver root, Damascus rose petal, and fossilized Baltic amber macerated inside fluted French crystal.
                </p>
                <span className="text-[12px] tracking-[0.08em] text-[#D8B78E]">
                  Scroll to distil ↓
                </span>
              </div>
            </div>
          </div>

          {/* 25% (12.2s) — Entering Crystal Flutes */}
          <div
            ref={c25Ref}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:px-14 md:pb-12"
          >
            <div className="max-w-lg">
              <p className="text-[13px] tracking-[0.04em] text-[#D8B78E]">Crystal vessel</p>
              <h2
                className="mt-2 text-[clamp(2.3rem,5vw,4.6rem)] leading-[0.9] font-black tracking-[-0.025em] text-[#F3E9E4] drop-shadow-[0_12px_32px_rgba(12,4,3,0.85)]"
                style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
              >
                Twelve ribs of
                <br />
                <span className="italic text-[#D8B78E]">annealed amber.</span>
              </h2>
              <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-[#F3E9E4]/82">
                Stepping inside the heavy optical glass reveals glowing currents suspended cleanly in oil.
              </p>
            </div>
          </div>

          {/* 50% (14.5s) — The Accord (Submerged Roots, Rose, Amber Resin) */}
          <div
            ref={c50Ref}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-8 opacity-0 md:px-14 md:pb-12"
          >
            <div className="flex flex-col justify-between gap-4 border-t border-[#D8B78E]/25 pt-4 md:flex-row md:items-end">
              <div>
                <p className="text-[13px] tracking-[0.04em] text-[#D8B78E]">
                  The submerged accord
                </p>
                <h2
                  className="mt-1.5 text-[clamp(2.1rem,4.6vw,4.2rem)] leading-[0.92] font-black tracking-[-0.025em] text-[#F3E9E4]"
                  style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
                >
                  Vetiva, Rosa, Ambra
                </h2>
              </div>
              <div className="grid max-w-md grid-cols-3 gap-4 text-[12px] text-[#F3E9E4]/85">
                <div>
                  <span className="block font-medium text-[#D8B78E]">Base</span>
                  Haitian Vetiver
                </div>
                <div>
                  <span className="block font-medium text-[#D99A9F]">Heart</span>
                  Damascus Rose
                </div>
                <div>
                  <span className="block font-medium text-[#C97B2D]">Fixative</span>
                  Amber Resin
                </div>
              </div>
            </div>
          </div>

          {/* 75% (17.3s) — Single Drop Crown Splash */}
          <div
            ref={c75Ref}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:items-end md:px-14 md:pb-12"
          >
            <div className="max-w-lg md:text-right">
              <p className="text-[13px] tracking-[0.04em] text-[#D8B78E]">
                Pure concentration
              </p>
              <h2
                className="mt-2 text-[clamp(2.4rem,5.2vw,4.8rem)] leading-[0.9] font-black tracking-[-0.025em] text-[#F3E9E4] drop-shadow-[0_12px_32px_rgba(12,4,3,0.85)]"
                style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
              >
                One molten
                <br />
                <span className="italic text-[#D8B78E]">first drop.</span>
              </h2>
              <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-[#F3E9E4]/82 md:ml-auto">
                Unfiltered 28% oil extrait draws petal spices and charred root fibers onto mirror glass ripples.
              </p>
            </div>
          </div>

          {/* 100% (19.5s) — Emerged Flacon & Bridge into Atelier Dossier */}
          <div
            ref={c100Ref}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-8 opacity-0 md:px-14 md:pb-10"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <h2
                  className="text-[clamp(2.2rem,4.6vw,4.3rem)] leading-[0.92] font-black tracking-[-0.025em] text-[#F3E9E4]"
                  style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
                >
                  Bottled after <span className="italic text-[#D8B78E]">eight weeks.</span>
                </h2>
              </div>
              <div className="pointer-events-auto flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleJumpSection("ingredients")}
                  className="inline-flex h-10 cursor-pointer items-center border border-[#D8B78E]/65 bg-[#140605]/80 px-5 text-[12px] tracking-[0.12em] uppercase text-[#F3E9E4] transition-colors hover:bg-[#D8B78E] hover:text-[#140605]"
                >
                  Explore Ingredients ↓
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Cinema Scrub Progress Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[#D8B78E]/15"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#D8B78E]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </section>

      {/* Act II — Editorial Botanical Dossier, Extraction Ledger, Reserve Selector & Footer */}
      <VetivaDossierAndFooter onJumpSection={handleJumpSection} />
    </div>
  );
};

export default VetivaPage;
