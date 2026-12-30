import { useGSAP } from "@gsap/react";
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Leva } from "leva";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Experience from "./components/Experience.jsx";
import EffectIcon from "./components/shared/EffectIcon.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { EFFECTS } from "./Data/effects.js";
import { images } from "./Data/Images.js";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const isDev = import.meta.env.DEV;

const MenuIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4 7H20M4 12H20M4 17H20"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const ArrowIcon = ({ direction }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d={direction === "prev" ? "M15 18L9 12L15 6" : "M9 18L15 12L9 6"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const App = () => {
  const [showDebug, setShowDebug] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 840);
  const [theme, setTheme] = useState("dark");
  const [activeEffectId, setActiveEffectId] = useState(EFFECTS[0].id);
  const [siteVariant, setSiteVariant] = useState(0);
  const [stageGradientOverride, setStageGradientOverride] = useState(null);

  const stageRef = useRef(null);
  const siteScrollerRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const hudRef = useRef(null);
  const cursorRingRef = useRef(null);

  const activeIndex = Math.max(
    0,
    EFFECTS.findIndex((effect) => effect.id === activeEffectId)
  );
  const activeEffect = EFFECTS[activeIndex] || EFFECTS[0];
  const SiteComponent = activeEffect.siteComponent;

  const selectEffect = useCallback((id) => {
    setActiveEffectId(id);
    setSiteVariant(0);
    setStageGradientOverride(null);
    scrollProgressRef.current = 0;
    if (siteScrollerRef.current) {
      siteScrollerRef.current.scrollTop = 0;
    }
  }, []);

  const stepEffect = useCallback(
    (delta) => {
      const nextIndex = (activeIndex + delta + EFFECTS.length) % EFFECTS.length;
      selectEffect(EFFECTS[nextIndex].id);
    },
    [activeIndex, selectEffect]
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        stepEffect(1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        stepEffect(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepEffect]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!hudRef.current) return;
      gsap.fromTo(
        hudRef.current,
        { y: -8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: stageRef, dependencies: [activeEffectId] }
  );

  useGSAP(
    (_, contextSafe) => {
      const stage = stageRef.current;
      const ring = cursorRingRef.current;
      if (!stage || !ring) return;
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches
      ) {
        ring.style.display = "none";
        return;
      }

      const xTo = gsap.quickTo(ring, "x", { duration: 0.24, ease: "power3.out" });
      const yTo = gsap.quickTo(ring, "y", { duration: 0.24, ease: "power3.out" });

      const onMove = contextSafe((event) => {
        const rect = stage.getBoundingClientRect();
        xTo(event.clientX - rect.left);
        yTo(event.clientY - rect.top);
      });

      const onEnter = contextSafe(() => {
        gsap.to(ring, { opacity: 1, scale: 1, duration: 0.2 });
      });

      const onLeave = contextSafe(() => {
        gsap.to(ring, { opacity: 0, scale: 0.7, duration: 0.2 });
      });

      const onDown = contextSafe(() => {
        gsap.to(ring, { scale: 0.75, duration: 0.12 });
      });

      const onUp = contextSafe(() => {
        gsap.to(ring, { scale: 1, duration: 0.22, ease: "back.out(2)" });
      });

      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerenter", onEnter);
      stage.addEventListener("pointerleave", onLeave);
      stage.addEventListener("pointerdown", onDown);
      stage.addEventListener("pointerup", onUp);

      return () => {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerenter", onEnter);
        stage.removeEventListener("pointerleave", onLeave);
        stage.removeEventListener("pointerdown", onDown);
        stage.removeEventListener("pointerup", onUp);
      };
    },
    { scope: stageRef }
  );

  const handleSiteScroll = useCallback((event) => {
    const el = event.currentTarget;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    scrollProgressRef.current = el.scrollTop / maxScroll;
  }, []);

  const activeBackground = stageGradientOverride || activeEffect.bgGradient;
  const isFlatOrbit = activeEffect.orbitPreset === "flat";

  return (
    <div className="relative flex h-screen w-full bg-bg text-text">
      <Leva hidden={!isDev || !showDebug || Boolean(SiteComponent)} />

      <Sidebar
        effects={EFFECTS}
        activeEffectId={activeEffectId}
        onSelectEffect={selectEffect}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === "dark" ? "light" : "dark"))
        }
      />

      <main
        ref={stageRef}
        className="relative h-full min-w-0 flex-1 overflow-hidden bg-bg transition-[background] duration-500 ease-ui"
        style={activeBackground ? { background: activeBackground } : undefined}
      >
        <div
          ref={cursorRingRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-pill border border-accent/55 opacity-0"
          style={{ position: "absolute" }}
        />

        {/* Top floating switcher HUD */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            {!sidebarOpen && (
              <button
                type="button"
                className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-pill border border-line bg-raised px-4 text-[14px] font-medium text-text shadow-float transition-[background,transform] duration-150 ease-ui hover:bg-surface-2 active:scale-[0.98]"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open effects sidebar"
              >
                <MenuIcon />
                <span>Effects</span>
              </button>
            )}

            <div
              ref={hudRef}
              className="flex h-[44px] items-center gap-2.5 rounded-pill border border-line bg-raised pr-2.5 pl-1.5 shadow-float"
            >
              <EffectIcon id={activeEffect.id} active />
              <span className="rounded-pill bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-accent-text">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(EFFECTS.length).padStart(2, "0")}
              </span>
              <span className="max-w-[200px] truncate text-[14px] font-medium text-text">
                {activeEffect.name}
              </span>
              <div className="hidden items-center gap-1 sm:flex">
                <button
                  type="button"
                  onClick={() => stepEffect(-1)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-pill bg-surface text-muted transition-[background,color] duration-150 hover:bg-surface-2 hover:text-text"
                  aria-label="Previous effect"
                >
                  <ArrowIcon direction="prev" />
                </button>
                <button
                  type="button"
                  onClick={() => stepEffect(1)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-pill bg-surface text-muted transition-[background,color] duration-150 hover:bg-surface-2 hover:text-text"
                  aria-label="Next effect"
                >
                  <ArrowIcon direction="next" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {!SiteComponent && (
          <div
            className="pointer-events-none absolute bottom-4 left-1/2 z-20 hidden h-9 -translate-x-1/2 items-center gap-2 rounded-pill border border-line bg-raised px-4 text-[12px] font-medium text-muted shadow-float md:inline-flex"
            aria-live="polite"
          >
            <span className="h-1.5 w-1.5 rounded-pill bg-accent" />
            <span>
              {activeEffect.usesScroll
                ? "Scroll to move • Hover • Click • Double-Click"
                : "Hover • Click • Double-Click"}
            </span>
          </div>
        )}

        {isDev && !SiteComponent && (
          <button
            type="button"
            className={`fixed right-4 bottom-4 z-1000 inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-pill border px-4 text-[14px] font-medium shadow-float transition-[background,transform] duration-150 ease-ui active:scale-[0.98] ${
              showDebug
                ? "border-transparent bg-accent text-on-accent hover:bg-accent-hover"
                : "border-line bg-raised text-text hover:bg-surface-2"
            }`}
            onClick={() => setShowDebug((prev) => !prev)}
          >
            {showDebug ? "Hide Debug" : "Debug"}
          </button>
        )}

        {SiteComponent ? (
          <div
            ref={siteScrollerRef}
            onScroll={handleSiteScroll}
            className="relative h-full w-full overflow-y-auto overflow-x-hidden scroll-smooth"
          >
            <div className="sticky top-0 left-0 h-screen w-full">
              <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
                {/* Tightly constrained orbit on Hero sites: user cannot pan, zoom, or drag model out of composition */}
                <OrbitControls
                  makeDefault
                  enableDamping
                  dampingFactor={0.05}
                  enablePan={false}
                  enableZoom={false}
                  minPolarAngle={Math.PI / 2 - 0.25}
                  maxPolarAngle={Math.PI / 2 + 0.15}
                  minAzimuthAngle={-0.38}
                  maxAzimuthAngle={0.38}
                />
                <Experience
                  activeEffectId={activeEffectId}
                  images={images}
                  scrollProgressRef={scrollProgressRef}
                  siteVariant={siteVariant}
                />
              </Canvas>
            </div>

            <div className="pointer-events-none relative z-10 -mt-[100vh]">
              <SiteComponent
                key={activeEffect.id}
                scrollerRef={siteScrollerRef}
                siteVariant={siteVariant}
                onSelectVariant={setSiteVariant}
                onStageGradientChange={setStageGradientOverride}
              />
            </div>
          </div>
        ) : (
          <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
            <OrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.05}
              enablePan={false}
              enableZoom={!activeEffect.usesScroll}
              minDistance={5}
              maxDistance={16}
              minPolarAngle={isFlatOrbit ? Math.PI * 0.35 : Math.PI * 0.18}
              maxPolarAngle={isFlatOrbit ? Math.PI * 0.65 : Math.PI * 0.82}
              minAzimuthAngle={isFlatOrbit ? -0.45 : -Infinity}
              maxAzimuthAngle={isFlatOrbit ? 0.45 : Infinity}
            />
            <Experience activeEffectId={activeEffectId} images={images} />
          </Canvas>
        )}
      </main>
    </div>
  );
};

export default App;
