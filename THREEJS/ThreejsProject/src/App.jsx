import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Leva } from "leva";
import Experience from "./components/Experience.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { EFFECTS } from "./Data/effects.js";
import { images } from "./Data/Images.js";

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

const App = () => {
  const [showDebug, setShowDebug] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 840);
  const [theme, setTheme] = useState("dark");
  const [activeEffectId, setActiveEffectId] = useState(EFFECTS[0].id);

  const activeEffect =
    EFFECTS.find((effect) => effect.id === activeEffectId) || EFFECTS[0];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="relative flex h-screen w-full bg-bg text-text">
      <Leva hidden={!isDev || !showDebug} />

      <Sidebar
        effects={EFFECTS}
        activeEffectId={activeEffectId}
        onSelectEffect={setActiveEffectId}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === "dark" ? "light" : "dark"))
        }
      />

      <main className="relative h-full min-w-0 flex-1 bg-bg">
        {!sidebarOpen && (
          <div className="absolute top-4 left-4 z-25 flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-pill border border-line bg-raised px-4 text-[14px] font-medium text-text shadow-float transition-[background,transform] duration-150 ease-ui hover:bg-surface-2 active:scale-[0.98]"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open effects sidebar"
            >
              <MenuIcon />
              <span>{activeEffect.name}</span>
            </button>
          </div>
        )}

        {activeEffect.usesScroll && (
          <div
            className="pointer-events-none absolute bottom-4 left-1/2 z-20 inline-flex h-9 -translate-x-1/2 items-center gap-2 rounded-pill border border-line bg-raised px-4 text-[12px] font-medium text-muted shadow-float"
            aria-live="polite"
          >
            <span className="h-1.5 w-1.5 rounded-pill bg-accent" />
            <span>Scroll to animate • Drag to orbit</span>
          </div>
        )}

        {isDev && (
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

        <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
          <OrbitControls
            makeDefault
            enableDamping
            enableZoom={!activeEffect.usesScroll}
          />
          <Experience activeEffectId={activeEffectId} images={images} />
        </Canvas>
      </main>
    </div>
  );
};

export default App;
