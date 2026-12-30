import FanGroup from "../components/FanGroup.jsx";
import ClothWaveEffect from "../components/effects/ClothWaveEffect.jsx";
import LiquidRippleEffect from "../components/effects/LiquidRippleEffect.jsx";
import ScrollSpiralEffect from "../components/effects/ScrollSpiralEffect.jsx";
import ScrollSkewGalleryEffect from "../components/effects/ScrollSkewGalleryEffect.jsx";
import ScrollDepthStackEffect from "../components/effects/ScrollDepthStackEffect.jsx";
import GlitchSplitEffect from "../components/effects/GlitchSplitEffect.jsx";
import CylinderRingEffect from "../components/effects/CylinderRingEffect.jsx";
import MosaicTilesEffect from "../components/effects/MosaicTilesEffect.jsx";
import CubeGalleryEffect from "../components/effects/CubeGalleryEffect.jsx";
import SphereGlobeEffect from "../components/effects/SphereGlobeEffect.jsx";
import ParticleVortexEffect from "../components/effects/ParticleVortexEffect.jsx";
import OrigamiFoldEffect from "../components/effects/OrigamiFoldEffect.jsx";
import CurvedShowcaseEffect from "../components/effects/CurvedShowcaseEffect.jsx";
import ImageMorphEffect from "../components/effects/ImageMorphEffect.jsx";
import GooeyEffect from "../components/effects/GooeyEffect.jsx";
import DepthParallaxEffect from "../components/effects/DepthParallaxEffect.jsx";
import KineticTextEffect from "../components/effects/KineticTextEffect.jsx";
import LiquidTextShaderEffect from "../components/effects/LiquidTextShaderEffect.jsx";
import ScrollSceneJourneyEffect from "../components/effects/ScrollSceneJourneyEffect.jsx";
import MuseumDioramaScene from "../components/effects/MuseumDioramaScene.jsx";
import CoffeeHeroScene from "../components/heroes/CoffeeHeroScene.jsx";
import JuiceHeroScene from "../components/heroes/JuiceHeroScene.jsx";
import MobileHeroScene from "../components/heroes/MobileHeroScene.jsx";
import PerfumeHeroScene from "../components/heroes/PerfumeHeroScene.jsx";
import SneakerHeroScene from "../components/heroes/SneakerHeroScene.jsx";
import AudioHeroScene from "../components/heroes/AudioHeroScene.jsx";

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
  {
    id: "scroll-spiral",
    name: "Spiral on Scroll",
    category: "Scroll",
    description: "Helical 3D image spiral driven by scroll",
    usesScroll: true,
    component: ScrollSpiralEffect,
  },
  {
    id: "scroll-skew",
    name: "Scroll Velocity Skew",
    category: "Scroll",
    description: "Infinite rail that bends & warps with scroll speed",
    usesScroll: true,
    component: ScrollSkewGalleryEffect,
  },
  {
    id: "scroll-depth-stack",
    name: "Scroll Depth Stack",
    category: "Scroll",
    description: "Perspective Z-corridor gliding through stacked cards",
    usesScroll: true,
    component: ScrollDepthStackEffect,
  },
  {
    id: "glitch-split",
    name: "RGB Glitch Split",
    category: "Shader",
    description: "Chromatic channel split, slice jitter & scanlines",
    usesScroll: false,
    component: GlitchSplitEffect,
  },
  {
    id: "cylinder-ring",
    name: "Kinetic Cylinder Ring",
    category: "Layout",
    description: "Multi-tier 360-degree carousel with hover focus",
    usesScroll: false,
    component: CylinderRingEffect,
  },
  {
    id: "mosaic-tiles",
    name: "Voxel Mosaic Explosion",
    category: "Geometry",
    description: "UV-sliced 3D tile grid with wave flip & explode",
    usesScroll: false,
    component: MosaicTilesEffect,
  },
  {
    id: "cube-gallery",
    name: "3D Cube Gallery Wall",
    category: "Geometry",
    description: "Multi-textured 6-face cubes tumbling in waves",
    usesScroll: false,
    component: CubeGalleryEffect,
  },
  {
    id: "sphere-globe",
    name: "Fibonacci Globe",
    category: "Layout",
    description: "Evenly distributed spherical constellation of images",
    usesScroll: false,
    component: SphereGlobeEffect,
  },
  {
    id: "particle-vortex",
    name: "Pixel Particle Vortex",
    category: "Shader",
    description: "Image sampled as GPU particles swirling in 3D",
    usesScroll: false,
    component: ParticleVortexEffect,
  },
  {
    id: "origami-fold",
    name: "Origami Accordion",
    category: "Geometry",
    description: "Hinged image strips folding in 3D concertina motion",
    usesScroll: false,
    component: OrigamiFoldEffect,
  },
  {
    id: "curved-showcase",
    name: "Curved Parallax Arc",
    category: "Shader",
    description: "Vertex-bent panoramic panels with pointer parallax",
    usesScroll: false,
    component: CurvedShowcaseEffect,
  },
  {
    id: "image-morph",
    name: "Noise Image Morph",
    category: "Shader",
    description: "GLSL noise crossfade with GSAP click transitions",
    usesScroll: false,
    component: ImageMorphEffect,
  },
  {
    id: "gooey-reveal",
    name: "Gooey Blob Reveal",
    category: "Shader",
    description: "Sticky metaball SDF portal revealing a hidden layer",
    usesScroll: false,
    component: GooeyEffect,
  },
  {
    id: "depth-parallax",
    name: "Layered Depth Diorama",
    category: "Geometry",
    description: "Foreground over background with 3D parallax & Z-split",
    usesScroll: false,
    component: DepthParallaxEffect,
  },
  {
    id: "kinetic-text",
    name: "Kinetic 3D Typography",
    category: "Text",
    description: "Counter-rotating 3D text rings around core imagery",
    usesScroll: false,
    component: KineticTextEffect,
  },
  {
    id: "liquid-text",
    name: "Liquid Shader Text",
    category: "Text",
    description: "Refractive chrome typography with click cycling",
    usesScroll: false,
    component: LiquidTextShaderEffect,
  },
  {
    id: "scroll-scene-journey",
    name: "Scroll Scene Journey",
    category: "Scene",
    description: "Full 3D spline world moving smoothly on scroll",
    usesScroll: true,
    component: ScrollSceneJourneyEffect,
  },
  {
    id: "museum-diorama",
    name: "Museum Diorama Stage",
    category: "Scene",
    description: "Interactive 3D gallery with click-to-feature pedestals",
    usesScroll: false,
    component: MuseumDioramaScene,
  },
  {
    id: "hero-coffee",
    name: "Roastery Hero",
    category: "Hero",
    description: "Coffee & matcha roastery hero with floating beans",
    usesScroll: false,
    bgGradient:
      "radial-gradient(circle at 72% 45%, #4d2c17 0%, #1c110b 52%, #0c0806 100%)",
    hero: {
      eyebrow: "KŌHĪ ROASTERY • KYOTO & PORTLAND",
      title: "Single-origin ritual,",
      accentTitle: "slow roasted.",
      subtitle:
        "Ceremonial Uji matcha and micro-lot espresso roasted in small cast-iron batches for layered sweetness and velvet crema.",
      accent: "#d98236",
      variants: ["Single Origin", "Ceremonial Matcha", "Cold Steep"],
      primaryCta: "Explore Roast",
      secondaryCta: "Brew Guide",
      ctaFeedback: "Roast batch #042 reserved",
      secondaryFeedback: "93°C • 28s extraction guide opened",
      metrics: [
        { value: "1,950m", label: "Elevation" },
        { value: "93°C", label: "Brew Temp" },
        { value: "48h", label: "Roast-to-Ship" },
      ],
    },
    component: CoffeeHeroScene,
  },
  {
    id: "hero-juice",
    name: "Cold-Pressed Juice Hero",
    category: "Hero",
    description: "Citrus elixir hero with liquid droplets & shader wave",
    usesScroll: false,
    bgGradient:
      "radial-gradient(circle at 72% 45%, #165936 0%, #152b1a 50%, #09120c 100%)",
    hero: {
      eyebrow: "SOLARIS ELIXIR • COLD-PRESSED BOTANICALS",
      title: "Raw citrus,",
      accentTitle: "pressed alive.",
      subtitle:
        "Hydraulic cold-pressed blood orange, wild yuzu, and ceremonial green botanicals bottled within 4 hours of harvest.",
      accent: "#ff6b2b",
      variants: ["Blood Orange", "Matcha Yuzu", "Ruby Hibiscus"],
      primaryCta: "Taste Fresh",
      secondaryCta: "Nutrition Lab",
      ctaFeedback: "6-pack chilled crate queued",
      secondaryFeedback: "100% raw • 0g added sugar verified",
      metrics: [
        { value: "4h", label: "Farm-to-Bottle" },
        { value: "0g", label: "Added Sugar" },
        { value: "HPP", label: "Cold Pressure" },
      ],
    },
    component: JuiceHeroScene,
  },
  {
    id: "hero-mobile",
    name: "Flagship Mobile Hero",
    category: "Hero",
    description: "3D titanium smartphone launch with live finish swap",
    usesScroll: false,
    bgGradient:
      "radial-gradient(circle at 72% 45%, #1d3670 0%, #0d1629 52%, #070a12 100%)",
    hero: {
      eyebrow: "AETHER PHONE X • GRADE 5 TITANIUM",
      title: "Precision carved,",
      accentTitle: "zero bezel.",
      subtitle:
        "Aerospace titanium unibody paired with a 120Hz micro-OLED glass canvas and neural spatial optics.",
      accent: "#3566ef",
      variants: ["Natural Titanium", "Cobalt Blue", "Obsidian"],
      primaryCta: "Pre-order Now",
      secondaryCta: "Keynote Tour",
      ctaFeedback: "Titanium reservation priority locked",
      secondaryFeedback: "360° hardware inspection active",
      metrics: [
        { value: "120Hz", label: "Pro OLED" },
        { value: "5nm", label: "Neural NPU" },
        { value: "168g", label: "Grade 5 Ti" },
      ],
    },
    component: MobileHeroScene,
  },
  {
    id: "hero-perfume",
    name: "Luxury Fragrance Hero",
    category: "Hero",
    description: "Haute parfumerie hero with glass prisms & mist",
    usesScroll: false,
    bgGradient:
      "radial-gradient(circle at 72% 45%, #4a233d 0%, #1c101b 52%, #0c080d 100%)",
    hero: {
      eyebrow: "MAISON LUMIÈRE • EXTRAIT DE PARFUM",
      title: "Smoked amber,",
      accentTitle: "bottled light.",
      subtitle:
        "Cold-macerated Calabrian bergamot, Florentine iris butter, and aged cedarwood sealed in hand-cut crystal glass.",
      accent: "#e5a96d",
      variants: ["50ml Extrait", "100ml Flacon", "Refill Atelier"],
      primaryCta: "Discover Scent",
      secondaryCta: "Olfactory Notes",
      ctaFeedback: "Atelier discovery coffret selected",
      secondaryFeedback: "Top: Bergamot • Heart: Iris • Base: Cedar",
      metrics: [
        { value: "32%", label: "Oil Extrait" },
        { value: "180d", label: "Maceration" },
        { value: "Grasse", label: "Origin" },
      ],
    },
    component: PerfumeHeroScene,
  },
  {
    id: "hero-sneaker",
    name: "Sneaker Drop Hero",
    category: "Hero",
    description: "Kinetic footwear launch with 3D marquee & bounce",
    usesScroll: false,
    bgGradient:
      "radial-gradient(circle at 72% 45%, #1d2e5c 0%, #12151f 52%, #090a0f 100%)",
    hero: {
      eyebrow: "VORTEX LAB 09 • AERO CARBON SERIES",
      title: "Engineered for",
      accentTitle: "zero drag.",
      subtitle:
        "3D-knitted carbon monofilament upper suspended over nitrogen-infused dual-density foam.",
      accent: "#3566ef",
      variants: ["Cobalt Carbon", "Ice Cyan", "Chalk Bone"],
      primaryCta: "Enter Drop",
      secondaryCta: "Tech Spec",
      ctaFeedback: "Drop draw ticket #0914 confirmed",
      secondaryFeedback: "189g • Dual carbon plate unlocked",
      metrics: [
        { value: "189g", label: "Total Weight" },
        { value: "88%", label: "Energy Return" },
        { value: "900", label: "Numbered Pairs" },
      ],
    },
    component: SneakerHeroScene,
  },
  {
    id: "hero-audio",
    name: "Spatial Audio Hero",
    category: "Hero",
    description: "Acoustic studio hero with pulsing 3D soundwave rings",
    usesScroll: false,
    bgGradient:
      "radial-gradient(circle at 72% 45%, #12364d 0%, #0d1824 52%, #070b10 100%)",
    hero: {
      eyebrow: "SONIC MONOLITH • REFERENCE WIRELESS",
      title: "Pure acoustics,",
      accentTitle: "zero noise.",
      subtitle:
        "CNC-milled titanium drivers with 24-bit lossless spatial audio and adaptive acoustic wave cancellation.",
      accent: "#38bdf8",
      variants: ["Studio Flat", "Spatial 360", "Sub Bass"],
      primaryCta: "Listen Now",
      secondaryCta: "Acoustic Lab",
      ctaFeedback: "24-bit spatial EQ profile active",
      secondaryFeedback: "48dB adaptive ANC engaged",
      metrics: [
        { value: "40mm", label: "Beryllium Driver" },
        { value: "48dB", label: "Hybrid ANC" },
        { value: "42h", label: "Battery Life" },
      ],
    },
    component: AudioHeroScene,
  },
];
