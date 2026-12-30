import React from "react";

const ICON_PATHS = {
  "book-fan": (
    <>
      <path d="M12 19V5M12 19L5 7M12 19L19 7M12 19L3 13M12 19L21 13" />
    </>
  ),
  "cloth-wave": (
    <>
      <path d="M4 6C7 4 10 8 13 6C16 4 18 7 20 6V17C18 18 16 15 13 17C10 19 7 15 4 17V6Z" />
    </>
  ),
  "liquid-ripple": (
    <>
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="12" r="5.5" />
      <circle cx="12" cy="12" r="9" />
    </>
  ),
  "scroll-spiral": (
    <>
      <path d="M12 12C12 10.3 13.3 9 15 9C17.2 9 19 10.8 19 13C19 16.3 16.3 19 13 19C8.6 19 5 15.4 5 11C5 6 9 2 14 2" />
    </>
  ),
  "scroll-skew": (
    <>
      <path d="M5 7L19 4L17 17L3 20L5 7Z" />
      <path d="M10 10L14 9M9 14L13 13" />
    </>
  ),
  "scroll-depth-stack": (
    <>
      <rect x="3" y="7" width="10" height="12" rx="2" />
      <path d="M9 5H17C18.1 5 19 5.9 19 7V16" />
      <path d="M13 3H20C21.1 3 22 3.9 22 5V13" />
    </>
  ),
  "glitch-split": (
    <>
      <path d="M4 7H17M7 12H20M3 17H15" />
      <rect x="6" y="4" width="12" height="16" rx="2" strokeDasharray="3 2" />
    </>
  ),
  "cylinder-ring": (
    <>
      <ellipse cx="12" cy="7" rx="8" ry="3" />
      <path d="M4 7V17C4 18.7 7.6 20 12 20C16.4 20 20 18.7 20 17V7" />
    </>
  ),
  "mosaic-tiles": (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="8" height="8" rx="1.5" />
      <rect x="4" y="13" width="8" height="8" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  "cube-gallery": (
    <>
      <path d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z" />
      <path d="M12 22V12M20 6.5L12 12L4 6.5" />
    </>
  ),
  "sphere-globe": (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12H21" />
    </>
  ),
  "particle-vortex": (
    <>
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="7" cy="8" r="1.2" />
      <circle cx="17" cy="7" r="1.2" />
      <circle cx="18" cy="15" r="1.2" />
      <circle cx="6" cy="16" r="1.2" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </>
  ),
  "origami-fold": (
    <>
      <path d="M3 6L8 4L12 7L16 4L21 6V18L16 16L12 19L8 16L3 18V6Z" />
      <path d="M8 4V16M12 7V19M16 4V16" />
    </>
  ),
  "curved-showcase": (
    <>
      <path d="M3 6C8 9 16 9 21 6V18C16 15 8 15 3 18V6Z" />
    </>
  ),
  "image-morph": (
    <>
      <circle cx="9" cy="12" r="5" />
      <rect x="10" y="7" width="10" height="10" rx="2.5" />
    </>
  ),
  "gooey-reveal": (
    <>
      <path d="M8 17C5.2 17 3 14.8 3 12C3 9.2 5.2 7 8 7C9.8 7 11.4 8 12 9.4C12.6 8 14.2 7 16 7C18.8 7 21 9.2 21 12C21 14.8 18.8 17 16 17C14.2 17 12.6 16 12 14.6C11.4 16 9.8 17 8 17Z" />
    </>
  ),
  "depth-parallax": (
    <>
      <rect x="3" y="4" width="12" height="14" rx="2" />
      <rect x="9" y="6" width="12" height="14" rx="2" />
    </>
  ),
  "kinetic-text": (
    <>
      <path d="M5 6H19M12 6V19M8 19H16" />
      <path d="M3 12C6 10 18 10 21 12" strokeDasharray="2 2" />
    </>
  ),
  "liquid-text": (
    <>
      <path d="M5 7C8 5 11 9 14 7C17 5 19 7 20 7" />
      <path d="M7 18L12 9L17 18M9 15H15" />
    </>
  ),
  "scroll-scene-journey": (
    <>
      <path d="M4 19C7 14 17 14 20 19" />
      <path d="M12 3V13M8 8L12 3L16 8" />
    </>
  ),
  "museum-diorama": (
    <>
      <path d="M3 18L12 21L21 18" />
      <rect x="7" y="4" width="10" height="11" rx="2" />
      <path d="M12 15V21" />
    </>
  ),
  "hero-coffee": (
    <>
      <path d="M5 10H16V15C16 18.3 13.3 20 10.5 20C7.7 20 5 18.3 5 15V10Z" />
      <path d="M16 11H18.5C19.6 11 20.5 11.9 20.5 13C20.5 14.1 19.6 15 18.5 15H16" />
      <path d="M8 6C8 4.5 9.5 4.5 9.5 3M12 6C12 4.5 13.5 4.5 13.5 3" />
    </>
  ),
  "hero-juice": (
    <>
      <path d="M12 3C12 3 6.5 9.5 6.5 14C6.5 17 9 19.5 12 19.5C15 19.5 17.5 17 17.5 14C17.5 9.5 12 3 12 3Z" />
      <path d="M10 14.5C10 15.6 10.9 16.5 12 16.5" />
    </>
  ),
  "hero-mobile": (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.5" />
      <path d="M10.5 6H13.5" />
      <circle cx="12" cy="17.5" r="0.8" />
    </>
  ),
  "hero-perfume": (
    <>
      <rect x="9" y="3" width="6" height="3.5" rx="1" />
      <path d="M6 10.5L12 7L18 10.5V18.5L12 21L6 18.5V10.5Z" />
    </>
  ),
  "hero-sneaker": (
    <>
      <path d="M3 16H21V18.5C21 19.3 20.3 20 19.5 20H4.5C3.7 20 3 19.3 3 18.5V16Z" />
      <path d="M4 16L6 9L10.5 11.5L14 8L20 13V16" />
    </>
  ),
  "hero-audio": (
    <>
      <path d="M4 14V12C4 7.6 7.6 4 12 4C16.4 4 20 7.6 20 12V14" />
      <rect x="3" y="13" width="4" height="6.5" rx="2" />
      <rect x="17" y="13" width="4" height="6.5" rx="2" />
    </>
  ),
};

/**
 * Custom 20x20 geometric SVG icon for each Three.js effect.
 */
const EffectIcon = ({ id, active = false }) => {
  const paths = ICON_PATHS[id] || (
    <circle cx="12" cy="12" r="7" />
  );

  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[background,border-color,color] duration-150 ease-ui ${
        active
          ? "border-accent/40 bg-accent-soft text-accent-text"
          : "border-line bg-surface-2 text-muted"
      }`}
      aria-hidden="true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths}
      </svg>
    </span>
  );
};

export default EffectIcon;
