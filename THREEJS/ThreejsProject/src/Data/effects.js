import FanGroup from "../components/FanGroup.jsx";
import ClothWaveEffect from "../components/effects/ClothWaveEffect.jsx";
import LiquidRippleEffect from "../components/effects/LiquidRippleEffect.jsx";

export const EFFECTS = [
  {
    id: "book-fan",
    name: "Book Fan",
    category: "Layout",
    description: "Rotating radial fan of image planes",
    usesScroll: false,
    component: FanGroup,
  },
  {
    id: "cloth-wave",
    name: "Cloth Wave",
    category: "Shader",
    description: "Wind-driven fabric waves with fold shading",
    usesScroll: false,
    component: ClothWaveEffect,
  },
  {
    id: "liquid-ripple",
    name: "Liquid Ripple",
    category: "Shader",
    description: "Hover-reactive water ripples & UV refraction",
    usesScroll: false,
    component: LiquidRippleEffect,
  },
];
