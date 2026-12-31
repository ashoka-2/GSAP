import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLenisScrollTrigger } from "../../../hooks/useLenisScrollTrigger.js";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const MalaScene = lazy(() => import("./MalaScene.jsx"));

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

const MalaLoader = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#2A1810] px-6 text-center text-[#E9DFC8]">
    <p className="text-[30px] italic" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
      Mala
    </p>
    <p className="mt-2 text-[13px] text-[#E9DFC8]/75" style={{ fontFamily: "'Work Sans', sans-serif" }}>
      Sifting estate roast
    </p>
  </div>
);

const MalaFallback = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#2A1810] px-6 text-center text-[#E9DFC8]">
    <h1 className="text-[44px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
      Mala Estate Roast
    </h1>
    <p className="mt-3 max-w-md text-[15px] text-[#E9DFC8]/80">
      Single-origin Chikmagalur peaberry grown at 1,450 m under silver oak shade. Enable WebGL to experience the bean cascade.
    </p>
    <Link
      to="/"
      className="mt-8 border border-[#E9DFC8]/30 px-6 py-2.5 text-[13px] text-[#E9DFC8] transition-colors hover:bg-[#E9DFC8] hover:text-[#2A1810]"
    >
      Return to Index
    </Link>
  </div>
);

/**
 * MALA (/mala): Single-origin Indian coffee study with 2,400 instanced roasted beans forming the pouch.
 */
const MalaPage = () => {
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
              duration: 0.9,
              stagger: 0.1,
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

        setLayer(c0Ref.current, 1 - gsap.utils.clamp(0, 1, (p - 0.12) / 0.08), -p * 50);

        const rIn = gsap.utils.clamp(0, 1, (p - 0.17) / 0.06);
        const rOut = 1 - gsap.utils.clamp(0, 1, (p - 0.29) / 0.05);
        setLayer(c25Ref.current, rIn * rOut, (1 - rIn) * 20);

        // Strictly inside parchment ground (#E9DFC8) 0.41..0.59, #2A1810 ink
        const pIn = gsap.utils.clamp(0, 1, (p - 0.405) / 0.05);
        const pOut = 1 - gsap.utils.clamp(0, 1, (p - 0.545) / 0.045);
        setLayer(c50Ref.current, pIn * pOut, (1 - pIn) * 22);

        // Leaf green ground (#1F4D36) 0.66..0.82
        const lIn = gsap.utils.clamp(0, 1, (p - 0.655) / 0.05);
        const lOut = 1 - gsap.utils.clamp(0, 1, (p - 0.785) / 0.04);
        setLayer(c75Ref.current, lIn * lOut, (1 - lIn) * 20);

        // Final roast ground 0.87..1.00
        const eIn = gsap.utils.clamp(0, 1, (p - 0.86) / 0.06);
        setLayer(c100Ref.current, eIn, (1 - eIn) * 20);

        if (headerRef.current) {
          const onParchment = p >= 0.39 && p <= 0.605;
          headerRef.current.style.color = onParchment ? "#2A1810" : "#E9DFC8";
        }
      };

      updateChapters(0);

      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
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
      className="relative min-h-[500vh] w-full bg-[#2A1810] text-[#E9DFC8]"
      style={{ fontFamily: "'Work Sans', sans-serif" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          {hasWebGL ? (
            <Suspense fallback={<MalaLoader />}>
              <MalaScene
                scrollStateRef={scrollStateRef}
                pointerRef={pointerRef}
                isMobile={isMobile}
              />
            </Suspense>
          ) : (
            <MalaFallback />
          )}
        </div>

        <header
          ref={headerRef}
          className="pointer-events-none absolute top-0 left-0 right-0 z-30 flex h-16 items-center justify-between px-6 transition-colors duration-200 md:px-12"
          style={{ color: "#E9DFC8" }}
        >
          <Link
            to="/"
            className="pointer-events-auto text-[24px] font-black tracking-[-0.025em]"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          >
            Mala
          </Link>
          <div className="pointer-events-auto flex items-center gap-6 text-[13px] opacity-85">
            <Link to="/kite" className="transition-opacity hover:opacity-100">
              Next: Kite
            </Link>
            <Link to="/" className="transition-opacity hover:opacity-100">
              Index
            </Link>
          </div>
        </header>

        {/* 0% Pour */}
        <section
          ref={c0Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[74vw]">
            <h1
              ref={introTitleRef}
              className="text-[clamp(3.2rem,8.8vw,8.8rem)] leading-[0.86] font-black tracking-[-0.035em] text-[#E9DFC8] drop-shadow-[0_14px_38px_rgba(16,8,5,0.65)]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              First crack
              <br />
              in the{" "}
              <span className="italic text-[#B3202A]">hills.</span>
            </h1>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#E9DFC8]/88">
              Chikmagalur shade-grown peaberry harvested by hand along the Bababudangiri slopes.
            </p>
          </div>
        </section>

        {/* 25% Swirl */}
        <section
          ref={c25Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[68vw]">
            <h2
              className="text-[clamp(2.9rem,7.6vw,7.4rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#E9DFC8] drop-shadow-[0_12px_34px_rgba(16,8,5,0.6)]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Roasted dark,
              <br />
              <span className="italic">cooled in air.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#E9DFC8]/86">
              Each bean tumbles straight from the drum into a crisp cooling draught to lock floral acidity.
            </p>
          </div>
        </section>

        {/* 50% Parchment Silhouette Aggregation (#E9DFC8 ground, #2A1810 ink) */}
        <section
          ref={c50Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-8 opacity-0 md:items-end md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[58vw] md:text-right">
            <h2
              className="text-[clamp(2.35rem,6.8vw,6.8rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#2A1810]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Bababudangiri
              <br />
              <span className="italic text-[#B3202A]">peaberry.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#2A1810]/88 md:ml-auto">
              Jaggery sweetness, toasted cacao nibs, and dark cardamom grown under silver oak canopy.
            </p>
          </div>
        </section>

        {/* 75% Sealed Leaf Pouch (#1F4D36 ground, #E9DFC8 ink) */}
        <section
          ref={c75Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[36vw]">
            <h2
              className="text-[clamp(2.7rem,6.2vw,5.9rem)] leading-[0.88] font-black tracking-[-0.03em] text-[#E9DFC8] drop-shadow-[0_12px_34px_rgba(8,22,15,0.45)]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Sealed
              <br />
              before
              <br />
              <span className="italic text-[#E9DFC8]">bloom fades.</span>
            </h2>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-[#E9DFC8]/88">
              Pressed cotton label, cherry wax seal, and one-way brass degassing valve on heavy green kraft.
            </p>
          </div>
        </section>

        {/* 100% Finished Bag */}
        <section
          ref={c100Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[38vw]">
            <h2
              className="text-[clamp(2.9rem,6.6vw,6.4rem)] leading-[0.88] font-black tracking-[-0.035em] text-[#E9DFC8] drop-shadow-[0_14px_38px_rgba(16,8,5,0.65)]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Mala
              <br />
              Estate Roast
            </h2>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-[#E9DFC8]/88">
              Single-estate Chikmagalur whole bean coffee, 250 g sealed pouch.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-4">
              <Link
                to="/kite"
                className="inline-flex h-11 items-center border border-[#B3202A] bg-[#B3202A] px-6 text-[13px] font-medium text-[#E9DFC8] transition-colors hover:bg-transparent"
              >
                Explore Kite
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center border border-[#E9DFC8]/35 px-6 text-[13px] text-[#E9DFC8] transition-colors hover:border-[#E9DFC8]"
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

export default MalaPage;
