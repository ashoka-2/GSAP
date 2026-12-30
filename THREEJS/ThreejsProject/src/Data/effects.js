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
import CoffeeSite from "../components/sites/CoffeeSite.jsx";
import JuiceSite from "../components/sites/JuiceSite.jsx";
import MobileSite from "../components/sites/MobileSite.jsx";
import PerfumeSite from "../components/sites/PerfumeSite.jsx";
import SneakerSite from "../components/sites/SneakerSite.jsx";
import AudioSite from "../components/sites/AudioSite.jsx";

export const EFFECTS = [
  {
    id: "book-fan",
    name: "Book Fan",
    category: "Layout",
    description: "Rotating radial fan of image planes",
    usesScroll: false,
    orbitPreset: "orbit",
    component: FanGroup,
  },
  {
    id: "cloth-wave",
    name: "Cloth Wave",
    category: "Shader",
    description: "Wind-driven fabric waves with fold shading",
    usesScroll: false,
    orbitPreset: "flat",
    component: ClothWaveEffect,
  },
  {
    id: "liquid-ripple",
    name: "Liquid Ripple",
    category: "Shader",
    description: "Hover-reactive water ripples & UV refraction",
    usesScroll: false,
    orbitPreset: "flat",
    component: LiquidRippleEffect,
  },
  {
    id: "scroll-spiral",
    name: "Spiral on Scroll",
    category: "Scroll",
    description: "Helical 3D image spiral driven by scroll",
    usesScroll: true,
    orbitPreset: "orbit",
    component: ScrollSpiralEffect,
  },
  {
    id: "scroll-skew",
    name: "Scroll Velocity Skew",
    category: "Scroll",
    description: "Infinite rail that bends & warps with scroll speed",
    usesScroll: true,
    orbitPreset: "flat",
    component: ScrollSkewGalleryEffect,
  },
  {
    id: "scroll-depth-stack",
    name: "Scroll Depth Stack",
    category: "Scroll",
    description: "Perspective Z-corridor gliding through stacked cards",
    usesScroll: true,
    orbitPreset: "flat",
    component: ScrollDepthStackEffect,
  },
  {
    id: "glitch-split",
    name: "RGB Glitch Split",
    category: "Shader",
    description: "Chromatic channel split, slice jitter & scanlines",
    usesScroll: false,
    orbitPreset: "flat",
    component: GlitchSplitEffect,
  },
  {
    id: "cylinder-ring",
    name: "Kinetic Cylinder Ring",
    category: "Layout",
    description: "Multi-tier 360-degree carousel with hover focus",
    usesScroll: false,
    orbitPreset: "orbit",
    component: CylinderRingEffect,
  },
  {
    id: "mosaic-tiles",
    name: "Voxel Mosaic Explosion",
    category: "Geometry",
    description: "UV-sliced 3D tile grid with wave flip & explode",
    usesScroll: false,
    orbitPreset: "flat",
    component: MosaicTilesEffect,
  },
  {
    id: "cube-gallery",
    name: "3D Cube Gallery Wall",
    category: "Geometry",
    description: "Multi-textured 6-face cubes tumbling in waves",
    usesScroll: false,
    orbitPreset: "flat",
    component: CubeGalleryEffect,
  },
  {
    id: "sphere-globe",
    name: "Fibonacci Globe",
    category: "Layout",
    description: "Evenly distributed spherical constellation of images",
    usesScroll: false,
    orbitPreset: "orbit",
    component: SphereGlobeEffect,
  },
  {
    id: "particle-vortex",
    name: "Pixel Particle Vortex",
    category: "Shader",
    description: "Image sampled as GPU particles swirling in 3D",
    usesScroll: false,
    orbitPreset: "flat",
    component: ParticleVortexEffect,
  },
  {
    id: "origami-fold",
    name: "Origami Accordion",
    category: "Geometry",
    description: "Hinged image strips folding in 3D concertina motion",
    usesScroll: false,
    orbitPreset: "flat",
    component: OrigamiFoldEffect,
  },
  {
    id: "curved-showcase",
    name: "Curved Parallax Arc",
    category: "Shader",
    description: "Vertex-bent panoramic panels with pointer parallax",
    usesScroll: false,
    orbitPreset: "flat",
    component: CurvedShowcaseEffect,
  },
  {
    id: "image-morph",
    name: "Noise Image Morph",
    category: "Shader",
    description: "GLSL noise crossfade with GSAP click transitions",
    usesScroll: false,
    orbitPreset: "flat",
    component: ImageMorphEffect,
  },
  {
    id: "gooey-reveal",
    name: "Gooey Blob Reveal",
    category: "Shader",
    description: "Sticky metaball SDF portal revealing a hidden layer",
    usesScroll: false,
    orbitPreset: "flat",
    component: GooeyEffect,
  },
  {
    id: "depth-parallax",
    name: "Layered Depth Diorama",
    category: "Geometry",
    description: "Foreground over background with 3D parallax & Z-split",
    usesScroll: false,
    orbitPreset: "flat",
    component: DepthParallaxEffect,
  },
  {
    id: "kinetic-text",
    name: "Kinetic 3D Typography",
    category: "Text",
    description: "Counter-rotating 3D text rings around core imagery",
    usesScroll: false,
    orbitPreset: "orbit",
    component: KineticTextEffect,
  },
  {
    id: "liquid-text",
    name: "Liquid Shader Text",
    category: "Text",
    description: "Refractive chrome typography with click cycling",
    usesScroll: false,
    orbitPreset: "flat",
    component: LiquidTextShaderEffect,
  },
  {
    id: "scroll-scene-journey",
    name: "Scroll Scene Journey",
    category: "Scene",
    description: "Full 3D spline world moving smoothly on scroll",
    usesScroll: true,
    orbitPreset: "flat",
    component: ScrollSceneJourneyEffect,
  },
  {
    id: "museum-diorama",
    name: "Museum Diorama Stage",
    category: "Scene",
    description: "Interactive 3D gallery with click-to-feature pedestals",
    usesScroll: false,
    orbitPreset: "orbit",
    component: MuseumDioramaScene,
  },
  {
    id: "hero-coffee",
    name: "KŌHĪ Tea Atelier",
    category: "Hero",
    description: "Poly Haven ceramic tea set GLTF on warm stone",
    usesScroll: false,
    bgGradient: "#EAE3D5",
    siteComponent: CoffeeSite,
    component: CoffeeHeroScene,
  },
  {
    id: "hero-juice",
    name: "SOLARIS Botanicals",
    category: "Hero",
    description: "Khronos steel bottle GLB on mineral teal stage",
    usesScroll: false,
    bgGradient: "#0E2424",
    siteComponent: JuiceSite,
    component: JuiceHeroScene,
  },
  {
    id: "hero-mobile",
    name: "CHRONO Horology",
    category: "Hero",
    description: "Khronos watch GLB with 4 KHR material variants",
    usesScroll: false,
    bgGradient: "#12151C",
    siteComponent: MobileSite,
    component: MobileHeroScene,
  },
  {
    id: "hero-perfume",
    name: "Maison Lumière",
    category: "Hero",
    description: "Khronos crystal vase GLB on warm gallery plaster",
    usesScroll: false,
    bgGradient: "#EFE4E1",
    siteComponent: PerfumeSite,
    component: PerfumeHeroScene,
  },
  {
    id: "hero-sneaker",
    name: "VORTEX 09 Runner",
    category: "Hero",
    description: "Khronos sneaker GLB with 3 KHR colorway variants",
    usesScroll: false,
    bgGradient: "#0E1322",
    siteComponent: SneakerSite,
    component: SneakerHeroScene,
  },
  {
    id: "hero-audio",
    name: "Sonic Monolith",
    category: "Hero",
    description: "Khronos BoomBox GLB on warm obsidian studio",
    usesScroll: false,
    bgGradient: "#14110E",
    siteComponent: AudioSite,
    component: AudioHeroScene,
  },
];
