import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLenisScrollTrigger } from "../../../hooks/useLenisScrollTrigger.js";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const HaldenScene = lazy(() => import("./HaldenScene.jsx"));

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

const HaldenLoader = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#23262B] px-6 text-center text-[#FFFFFF]">
    <p
      className="text-[28px] font-semibold tracking-[-0.03em]"
      style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
    >
      Halden
    </p>
    <p className="mt-2 text-[13px] text-[#C9CED6]/75" style={{ fontFamily: "'Inter Tight', sans-serif" }}>
      Calibrating acoustic layers
    </p>
  </div>
);

const HaldenFallback = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#23262B] px-6 text-center text-[#FFFFFF]">
    <h1
      className="text-[48px] font-bold tracking-[-0.035em]"
      style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
    >
      Halden One
    </h1>
    <p className="mt-3 max-w-md text-[15px] text-[#C9CED6]">
      Machined graphite over-ear reference monitor with 40 mm beryllium drivers. Enable WebGL to inspect exploded acoustic layers.
    </p>
    <Link
      to="/"
      className="mt-8 border border-white/25 px-6 py-2.5 text-[13px] text-white transition-colors hover:bg-white hover:text-[#23262B]"
    >
      Return to Index
    </Link>
  </div>
);

/**
 * HALDEN (/halden): Industrial acoustic exploded-layer monitor + pointer sound waves.
 */
const HaldenPage = () => {
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);
  const trackRef = useRef(null);
  const introTitleRef = useRef(null);
  const headerRef = useRef(null);
  const c0Ref = useRef(null);
  const c25Ref = useRef(null);
  const c50Ref = useRef(null);
  const c75Ref = useRef(null);
  const c100Ref = useRef(null);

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
      pointerRef.current.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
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

      if (introTitleRef.current && !prefersReduced) {
        splitInstance = SplitText.create(introTitleRef.current, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              opacity: 0,
              duration: 0.85,
              stagger: 0.08,
              ease: "power3.out",
            }),
        });
      }

      const updateChapters = (p) => {
        const setLayer = (el, vis, yOffset = 0) => {
          if (!el) return;
          el.style.opacity = vis.toFixed(3);
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
          el.style.pointerEvents = vis > 0.25 ? "auto" : "none";
        };

        // c0: 0..0.18
        setLayer(c0Ref.current, 1 - gsap.utils.clamp(0, 1, (p - 0.12) / 0.08), -p * 50);

        // c25: 0.18..0.34 (still graphite ground, white ink)
        const uIn = gsap.utils.clamp(0, 1, (p - 0.17) / 0.06);
        const uOut = 1 - gsap.utils.clamp(0, 1, (p - 0.29) / 0.05);
        setLayer(c25Ref.current, uIn * uOut, (1 - uIn) * 20);

        // c50: strictly inside Fog ground (#C9CED6) 0.41..0.59, #23262B ink
        const fIn = gsap.utils.clamp(0, 1, (p - 0.405) / 0.05);
        const fOut = 1 - gsap.utils.clamp(0, 1, (p - 0.545) / 0.045);
        setLayer(c50Ref.current, fIn * fOut, (1 - fIn) * 22);

        // c75: cobalt ground (#142168) 0.66..0.82
        const bIn = gsap.utils.clamp(0, 1, (p - 0.655) / 0.05);
        const bOut = 1 - gsap.utils.clamp(0, 1, (p - 0.785) / 0.04);
        setLayer(c75Ref.current, bIn * bOut, (1 - bIn) * 20);

        // c100: graphite ground 0.87..1.00
        const eIn = gsap.utils.clamp(0, 1, (p - 0.86) / 0.06);
        setLayer(c100Ref.current, eIn, (1 - eIn) * 20);

        if (headerRef.current) {
          const onFog = p >= 0.39 && p <= 0.605;
          headerRef.current.style.color = onFog ? "#23262B" : "#FFFFFF";
        }
      };

      updateChapters(0);

      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          updateChapters(self.progress);
        },
      });

      return () => splitInstance?.revert();
    },
    { scope: trackRef }
  );

  return (
    <div
      ref={trackRef}
      className="relative min-h-[500vh] w-full bg-[#23262B] text-[#FFFFFF]"
      style={{ fontFamily: "'Inter Tight', sans-serif" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          {hasWebGL ? (
            <Suspense fallback={<HaldenLoader />}>
              <HaldenScene
                scrollStateRef={scrollStateRef}
                pointerRef={pointerRef}
                isMobile={isMobile}
              />
            </Suspense>
          ) : (
            <HaldenFallback />
          )}
        </div>

        {/* Quiet Top Bar */}
        <header
          ref={headerRef}
          className="pointer-events-none absolute top-0 left-0 right-0 z-30 flex h-16 items-center justify-between px-6 transition-colors duration-200 md:px-12"
          style={{ color: "#FFFFFF" }}
        >
          <Link
            to="/"
            className="pointer-events-auto text-[22px] font-bold tracking-[-0.03em]"
            style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
          >
            Halden
          </Link>
          <div className="pointer-events-auto flex items-center gap-6 text-[13px] opacity-80">
            <Link to="/mala" className="transition-opacity hover:opacity-100">
              Next: Mala
            </Link>
            <Link to="/" className="transition-opacity hover:opacity-100">
              Index
            </Link>
          </div>
        </header>

        {/* 0% Arrival */}
        <section
          ref={c0Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[74vw]">
            <h1
              ref={introTitleRef}
              className="text-[clamp(3rem,8.4vw,8.5rem)] leading-[0.86] font-bold tracking-[-0.035em] text-[#FFFFFF] drop-shadow-[0_14px_38px_rgba(10,12,16,0.55)]"
              style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
            >
              Machined
              <br />
              around
              <br />
              <span className="text-[#C9CED6]">silence.</span>
            </h1>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#C9CED6]/90">
              Open-back studio reference headphones with CNC aluminum housings and cobalt acoustic damping.
            </p>
          </div>
        </section>

        {/* 25% Outer Housing Separation */}
        <section
          ref={c25Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[68vw]">
            <h2
              className="text-[clamp(2.85rem,7.5vw,7.4rem)] leading-[0.88] font-bold tracking-[-0.035em] text-[#FFFFFF] drop-shadow-[0_12px_34px_rgba(10,12,16,0.55)]"
              style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
            >
              Copper coil,
              <br />
              cobalt damping.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#C9CED6]/88">
              Move the cursor across either earcup to modulate the open-grille acoustic field.
            </p>
          </div>
        </section>

        {/* 50% Exploded View on Fog Ground (#C9CED6, #23262B ink) */}
        <section
          ref={c50Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-7 opacity-0 md:justify-between md:px-14 md:py-16"
        >
          <div className="w-full md:max-w-[44vw]">
            <h2
              className="text-[clamp(2.35rem,5.2vw,5rem)] leading-[0.88] font-bold tracking-[-0.035em] text-[#23262B]"
              style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
            >
              Six axial
              <br />
              acoustic layers.
            </h2>
          </div>
          <div className="mt-3 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-2 border-t border-[#23262B]/20 pt-3 text-[12px] text-[#23262B]/85 md:grid-cols-3 md:text-[13px]">
            <span>Perforated lambskin pad</span>
            <span>Graphite baffle frame</span>
            <span>Beryllium diaphragm</span>
            <span>Copper voice coil</span>
            <span>Cobalt circuit disc</span>
            <span>CNC drilled grille cap</span>
          </div>
        </section>

        {/* 75% Re-compression in Cobalt Resonance */}
        <section
          ref={c75Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:items-end md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[60vw] md:text-right">
            <h2
              className="text-[clamp(2.9rem,7.4vw,7.2rem)] leading-[0.88] font-bold tracking-[-0.035em] text-[#FFFFFF] drop-shadow-[0_12px_34px_rgba(10,12,24,0.5)]"
              style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
            >
              Zero plastic
              <br />
              cavity.
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#C9CED6]/90 md:ml-auto">
              Spring-steel arch and dual-axis aluminum gimbals seal uniform clamp pressure without resonance.
            </p>
          </div>
        </section>

        {/* 100% Closing Silhouette */}
        <section
          ref={c100Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[68vw]">
            <h2
              className="text-[clamp(3.2rem,8.4vw,8.4rem)] leading-[0.88] font-bold tracking-[-0.04em] text-[#FFFFFF] drop-shadow-[0_14px_38px_rgba(10,12,16,0.55)]"
              style={{ fontFamily: "'Clash Display', 'Space Grotesk', sans-serif" }}
            >
              Halden One
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#C9CED6]/88">
              Graphite aluminum, lambskin cushions, 40 mm beryllium drivers.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-4">
              <Link
                to="/mala"
                className="inline-flex h-11 items-center border border-[#2743FF] bg-[#2743FF] px-6 text-[13px] font-medium text-white transition-colors hover:bg-transparent"
              >
                Explore Mala
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center border border-[#C9CED6]/35 px-6 text-[13px] text-white transition-colors hover:border-white"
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

export default HaldenPage;
