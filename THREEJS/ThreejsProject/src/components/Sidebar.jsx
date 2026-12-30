import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import React, { useMemo, useRef, useState } from "react";
import EffectIcon from "./shared/EffectIcon.jsx";

gsap.registerPlugin(useGSAP);

const CATEGORIES = ["All", "Hero", "Layout", "Shader", "Scroll", "Geometry", "Text", "Scene"];

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M15 18L9 12L15 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path
      d="M20 20L16.65 16.65"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const ThemeIcon = ({ theme }) =>
  theme === "dark" ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

/**
 * GSAP-animated minimal-ai-ui left sidebar for choosing reusable 3D effects.
 */
const Sidebar = ({
  effects,
  activeEffectId,
  onSelectEffect,
  isOpen,
  onToggle,
  theme,
  onToggleTheme,
}) => {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const sidebarRef = useRef(null);

  const filteredEffects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return effects.filter((effect) => {
      const matchesCategory =
        selectedCategory === "All" || effect.category === selectedCategory;
      const matchesQuery =
        !normalized ||
        effect.name.toLowerCase().includes(normalized) ||
        effect.description.toLowerCase().includes(normalized) ||
        effect.category.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [effects, query, selectedCategory]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".gsap-sidebar-head", {
        y: -10,
        opacity: 0,
        duration: 0.35,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: sidebarRef }
  );

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".gsap-effect-row",
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          stagger: 0.025,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: sidebarRef, dependencies: [selectedCategory, query] }
  );

  const handleSelect = (id) => {
    onSelectEffect(id);
    if (window.innerWidth < 840) {
      onToggle();
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-25 bg-scrim min-[840px]:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <aside
        ref={sidebarRef}
        className={`fixed top-0 left-0 z-30 flex h-full shrink-0 flex-col bg-bg transition-[width,transform] duration-300 ease-ui min-[840px]:static ${
          isOpen
            ? "w-[min(84vw,336px)] translate-x-0 border-r border-line shadow-float min-[840px]:w-[336px] min-[840px]:shadow-none"
            : "w-[min(84vw,336px)] -translate-x-full overflow-hidden border-r-0 min-[840px]:w-0 min-[840px]:translate-x-0"
        }`}
        aria-label="Three.js Effects & Scenes"
      >
        <div className="gsap-sidebar-head flex items-center justify-between gap-2 p-4">
          <div className="min-w-0">
            <h1 className="truncate text-[18px] leading-6 font-semibold text-text">
              Spatial Studio
            </h1>
            <p className="text-[14px] leading-5 text-muted">
              {effects.length} interactive 3D scenes
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-surface text-text transition-[background,transform] duration-150 ease-ui hover:bg-surface-2 active:scale-[0.98]"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              <ThemeIcon theme={theme} />
            </button>
            <button
              type="button"
              className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-surface text-text transition-[background,transform] duration-150 ease-ui hover:bg-surface-2 active:scale-[0.98]"
              onClick={onToggle}
              aria-label="Collapse sidebar"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 px-4 pb-3">
          <label className="flex h-[44px] items-center gap-2 rounded-pill border border-line bg-surface px-4 text-muted transition-[border-color] duration-150 focus-within:border-accent">
            <SearchIcon />
            <input
              type="search"
              className="w-full border-none bg-transparent text-[14px] text-text outline-none placeholder:text-subtle"
              placeholder="Search effects, text, scenes..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search effects"
            />
          </label>

          <div
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5"
            role="tablist"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((category) => {
              const selected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`h-9 shrink-0 cursor-pointer rounded-pill border px-4 text-[14px] font-medium whitespace-nowrap transition-[background,color,transform] duration-200 ease-ui active:scale-[0.98] ${
                    selected
                      ? "border-transparent bg-text text-bg"
                      : "border-transparent bg-surface text-muted hover:bg-surface-2 hover:text-text"
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex flex-1 flex-col gap-[2px] overflow-y-auto px-4 pb-4"
          role="listbox"
          aria-label="Effects list"
        >
          {filteredEffects.length === 0 ? (
            <div className="rounded-card bg-surface px-4 py-6 text-center text-[14px] text-muted">
              No effects match your search.
            </div>
          ) : (
            filteredEffects.map((effect) => {
              const isActive = effect.id === activeEffectId;
              const globalIdx = effects.findIndex((item) => item.id === effect.id);
              return (
                <button
                  key={effect.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`gsap-effect-row flex min-h-[72px] w-full cursor-pointer items-center justify-between gap-3 rounded-inner border px-4 py-3 text-left transition-[background,border-color,transform] duration-150 ease-ui first:rounded-t-card last:rounded-b-card active:scale-[0.99] ${
                    isActive
                      ? "border-accent bg-raised"
                      : "border-transparent bg-surface hover:bg-surface-2"
                  }`}
                  onClick={() => handleSelect(effect.id)}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <EffectIcon id={effect.id} active={isActive} />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-medium tabular-nums text-subtle">
                          {String(globalIdx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`truncate text-[16px] leading-[22px] font-medium ${
                            isActive ? "text-accent-text" : "text-text"
                          }`}
                        >
                          {effect.name}
                        </span>
                      </div>
                      <span className="truncate text-[14px] leading-[18px] text-muted">
                        {effect.description}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-pill px-2.5 py-1 text-[12px] leading-4 font-medium ${
                      isActive
                        ? "bg-accent-soft text-accent-text"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    {effect.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
