# DESIGN.md — Site A: VETIVA (Parfum)

## 1. Workspace Audit (Existing Sites)

Before building the five new routes, here is what is wrong with the current hero sites in `e:\GitProjects\GSAP\THREEJS\ThreejsProject`:

1. **Identical layout across all six sites:** `CoffeeSite.jsx`, `JuiceSite.jsx`, `MobileSite.jsx`, `PerfumeSite.jsx`, `SneakerSite.jsx`, and `AudioSite.jsx` all reuse the same structural skeleton: one top mono metadata bar, one left-aligned `h1` with variant buttons, a bottom mono bar, and two `min-h-[70vh]` stacked chapter blocks.
2. **Wrong or mismatched 3D subjects:** `PerfumeHeroScene.jsx` uses `glass_vase.glb` (a flower vase) instead of a refractive perfume flacon with internal liquid and separable components.
3. **Uncoordinated scroll & camera:** `App.jsx` passes a raw `scrollProgressRef` that only spins `rotation.y`, while `ScrollTrigger` runs isolated `once: true` fade-ups. Camera, 3D parts, typography, and background color are not driven by one pinned, scrubbed timeline.
4. **Missing stack & architecture:** No `lenis` smooth scroll, no URL routes (`/`, `/vetiva`, `/halden`, `/mala`, `/kite`, `/tide`), no `CREDITS.md`, no Draco/Meshopt + KTX2 pipeline, and no designed WebGL loader or non-WebGL fallback.
5. **No dedicated mobile composition:** At `390px`, the desktop left-column copy overlaps the `position={[1.4, -0.15, 0]}` 3D scene instead of using a dedicated mobile layout.

---

## 2. Site A — VETIVA (Extrait de Parfum)

### Concept & Studio Voice
- **Studio persona:** Parisian botanical fragrance house meets tactile glass-and-liquid sculptural studio.
- **Product story:** *VETIVA* is a raw Haitian vetiver, Damascus rose, and fossilized amber resin extrait. Rather than listing notes in generic cards, scrolling deconstructs the physical flacon in mid-air into its hardware layers and generated botanical cutouts with depth/parallax, then reassembles and seals the bottle cleanly.

### Palette (Brand Tokens)
| Role | Token | Hex |
|---|---|---|
| Primary Deep Ground | `--vetiva-oxblood` | `#3B0A14` |
| Editorial Light Ground | `--vetiva-ivory` | `#F3E9E4` |
| Botanical Accent | `--vetiva-rose` | `#D99A9F` |
| Liquid / Amber Accent | `--vetiva-amber` | `#C97B2D` |
| Deep Shadow / Ink | `--vetiva-ink` | `#1C0409` |
| Rose Hairline | `--vetiva-hairline` | `rgba(217, 154, 159, 0.24)` |

### Typography
- **Display / Headings:** `Bodoni Moda` Black (`900`, italic `900`, self-hosted in `public/fonts/`) — monumental high-contrast editorial Didone serif.
- **Body / UI / Labels:** `Jost` (`300`, `400`, `500`) — clean geometric humanist sans.
- **Typographic hygiene:** No numbered chapter prefixes, no all-caps eyebrows, no bracketed navigation labels, no bullet separators, and no percentage ratios.

### Layout Wireframe

#### Desktop (`1440 × 900`)
```text
+-------------------------------------------------------------------+
| Vetiva                             Flacon    Notes    Acquire     |
|-------------------------------------------------------------------|
|                                  |                                |
|  Root, resin,                    |        [ 3D REFRACTIVE ]       |
|  and suspended                   |        [  GLASS BOTTLE ]       |
|  amber.                          |        [  WITH OPAQUE  ]       |
|                                  |        [  AMBER LIQUID ]       |
|  Haitian vetiver, Damascus       |                                |
|  rose, and amber resin.          |     (Contact shadow floor)     |
+----------------------------------+--------------------------------+
```

#### Mobile (`390 × 844`) — Dedicated Composition
```text
+-----------------------------------+
| Vetiva                      Menu  |
|-----------------------------------|
|                                   |
|      [ 3D BOTTLE CENTERED ]       |  Upper 54% dedicated 3D stage
|      [  TOUCH-DRAG TILT   ]       |  (centered X=0, clean framing)
|                                   |
|-----------------------------------|
|  Root, resin, and                 |  Lower 46% editorial block
|  suspended amber.                 |  with safe-area padding &
|                                   |  scrubbed chapter progression
+-----------------------------------+
```

### Build Stages
- **Stage 1 (Current Milestone — Approval Gate):**
  - Build **only** the centered 3D perfume bottle, opaque amber liquid inside, studio HDRI lighting, `<ContactShadows>`, and physical glass/brass/crystal materials on `/vetiva` (with `/` studio index link).
  - **No scroll animation**, **no mist**, **no click-to-inspect**, and **no botanical cutouts** in Stage 1.
  - Capture real browser screenshots at `1440px` and `390px`, critique and refine, and stop for user approval before Stage 2.
- **Stage 2 (After Stage 1 Approval):**
  - Add Lenis smooth scroll + pinned scrubbed GSAP `ScrollTrigger` timeline, `SplitText` intro, and generated `.webp` botanical ingredient cutouts (`Haitian vetiver root`, `Damascus rose`, `amber resin`) with real Z-depth and parallax (removing any cutout that looks artificial).

### Signature Interaction (Full Experience)
- **Refractive Glass Bottle with Opaque Amber Liquid + Scroll Disassembly/Reassembly:**
  - Multi-part 3D flacon (`MeshPhysicalMaterial` with `transmission: 1`, `ior: 1.52`, `thickness: 1.2`, `roughness: 0.03`, studio HDRI `<Environment>` lightformers, ACES Filmic tone mapping, `<ContactShadows>`) housing an **opaque warm amber resin liquid volume** (`#C97B2D` with sculpted surface meniscus so the liquid remains crisp and clearly readable through the transmissive glass).
  - **Readable Color Transitions:** When transitioning between `#3B0A14` oxblood and `#F3E9E4` ivory across scroll, typography switches contrast cleanly at step thresholds or uses separate masked layers so foreground text and background never pass through low-contrast mid-tones.

### Scroll Storyboard (`0%` → `100%`, Stage 2)
- **0% — Arrival (`#3B0A14` Oxblood ground, `#F3E9E4` Ivory type):**
  - Assembled VETIVA flacon framed with `SplitText` reveal of *"Root, resin, and suspended amber."*
- **25% — Uncorking & Layer Separation (`#3B0A14` → `#24060C`):**
  - Faceted crystal stopper and brushed brass collar lift upward; glass atomizer stem extends while the camera arcs to a three-quarter angle exposing the opaque amber liquid core.
- **50% — Botanical Deconstruction (`#F3E9E4` Ivory ground, `#3B0A14` Oxblood ink):**
  - Flacon separates cleanly while generated `.webp` cutouts of vetiver root, Damascus rose, and amber resin fan out across staggered Z-depth layers with pointer/touch parallax.
- **75% — Reassembly & Infusion (`#3B0A14` Oxblood ground, `#F3E9E4` Ivory ink):**
  - Botanical layers draw back into the core; the fluted crystal shell lowers over the amber liquid, brass collar locks, and stopper seals down.
- **100% — Sealed Edition (`#3B0A14` Oxblood):**
  - Bottle rests sealed on `<ContactShadows>` beside the acquisition section (*Vetiva Extrait, 50 ml*), with WebGL-unavailable static fallback parity and link back to `/`.


---

## 3. Site B — HALDEN (Over-Ear Studio Headphones)

### Concept & Studio Voice
- **Studio persona:** Danish industrial acoustics atelier — exposed tolerances, machined aluminum surfaces, silent negative space, zero consumer-tech hype.
- **Product story:** *Halden One* strips an over-ear studio monitor down to six concentric mechanical layers along the earcup axis while cursor-reactive acoustic rings map resonance around the beryllium transducers.

### Palette
| Role | Token | Hex |
|---|---|---|
| Primary Ground | `--halden-graphite` | `#23262B` |
| Exploded Technical Ground | `--halden-fog` | `#C9CED6` |
| Acoustic Accent | `--halden-cobalt` | `#2743FF` |
| Ink / Highlights | `--halden-white` | `#FFFFFF` |

### Typography
- **Display:** `Clash Display` Bold (`700`, self-hosted in `public/fonts/`) + `Space Grotesk` (`700`) — monumental flat-terminal industrial geometry.
- **Body:** `Inter Tight` (`400`, `500`) — utilitarian industrial legibility.

### Wireframe (Desktop 1440×900 & Mobile 390×844)
- **Desktop:** Full-bleed WebGL headphone assembly offset right-to-center; large `Space Grotesk` display type cuts across the left grid and overlaps subtle rim reflections without colliding with high-contrast driver hardware.
- **Mobile:** Headphones positioned in upper 54% above quiet lower typographic bands; pointer sound rings respond seamlessly to touch drag.

### Signature Interaction & Scroll Storyboard (`0% → 100%`)
- **0% (`#23262B`):** Assembled Halden headphones at subtle three-quarter pitch; pointer sweeps subtle sound waves around both grilles.
- **25% (`#23262B`):** Camera rotates toward side profile; outer machined aluminum caps and cobalt rings begin separating outward (`±X`), activating glowing `#2743FF` wavefront rings.
- **50% (`#C9CED6` Fog ground, `#23262B` dark ink):** Full 6-layer horizontal acoustic explosion (`outer cap`, `damping PCB`, `copper coil & magnet`, `beryllium diaphragm`, `baffle frame`, `perforated earpad`) with live pointer-tilted frequency rings.
- **75% (`#23262B` with high-energy `#2743FF` ring bloom):** Driver layers compress back inside the gimbal forks; transducer pulse responds to cursor proximity.
- **100% (`#23262B`):** Sealed industrial silhouette grounded over `<ContactShadows>`, closing on *"Halden One"* and route navigation.


---

## 4. Site C — MALA (Single-Origin Indian Coffee)

### Concept & Studio Voice
- **Studio persona:** Botanical roastery and tactile ceramic craft — warm paper grain, hand-roasted single-estate heritage from Chikmagalur (Bababudangiri hills, 1,450 m).
- **Product story:** *Mala* begins as thousands of individually shaded roasted whole beans cascading down a helical airstream, swirling through warm parchment light, and tightening directly into the sculptural silhouette of an embossed single-origin kraft & foil coffee pouch.

### Palette
| Role | Token | Hex |
|---|---|---|
| Primary Ground | `--mala-roast` | `#2A1810` |
| Estate Foliage Accent | `--mala-leaf` | `#1F4D36` |
| Parchment Paper Ground | `--mala-parchment` | `#E9DFC8` |
| Coffee Cherry Accent | `--mala-cherry` | `#B3202A` |

### Typography
- **Display:** `Fraunces` Black (`900`, italic `900`, self-hosted in `public/fonts/`) — heavy woodblock optical-size organic serif.
- **Body / Specs:** `Work Sans` (`400`, `500`) — clean grounded utilitarian sans.

### Wireframe (Desktop 1440×900 & Mobile 390×844)
- **Desktop:** Sticky WebGL stage centered-right while giant `Fraunces` headlines cut across the left grid and overlap pouring bean arcs; discrete shift to warm `#E9DFC8` parchment ground at 50% swirling aggregation before deepening back into roasted `#2A1810` as the formed bag seals.
- **Mobile:** Beans pour & form in the upper 56% above the lower editorial stack.

### Signature Interaction & Scroll Storyboard (`0% → 100%`)
- **0% (`#2A1810` Roast ground, `#E9DFC8` Parchment ink):** Loose cloud & steady helical stream of 2,800+ instanced roasted coffee beans tumbling with slow gravity drift and cursor breeze deflection.
- **25% (`#2A1810` Roast ground):** Stream accelerates into a tight double-helix vortex pulled toward the central vertical bag volume.
- **50% (`#E9DFC8` Parchment ground, `#2A1810` Roast ink):** Swirling beans lock cleanly onto the faceted gusseted pouch shell while subtle `#1F4D36` estate leaf accents and `#B3202A` cherry seal emerge cleanly across the parchment field.
- **75% (`#2A1810` Roast ground):** Tightly packed bean shell dissolves smoothly into the seamless gusseted forest-green & parchment cotton-label pouch of *Mala — Bababudangiri Peaberry*, crowned by a brass degassing valve and crimson cherry wax seal.
- **100% (`#2A1810` Roast ground):** Grounded finished coffee bag resting over `<ContactShadows>`, closing on *"Mala Estate Roast"* and route links (`Explore Kite`, `All Studies`).


---

## 5. Site D — KITE (Performance Running Shoe)

### Concept & Studio Voice
- **Studio persona:** Kinetic footwear engineering lab — stark graphic editorial scale, bold chromatic contrast (`#4B1FD1` ultraviolet / `#FF6B57` coral / `#B8F2D8` mint on `#14102B` ink), pure aerodynamic motion.
- **Product story:** *Kite Stride* places oversized condensed `Anton` typography passing physically *behind* the Khronos `MaterialsVariantsShoe` 3D runner mesh as scroll speed dynamically flexes the forefoot plate, twists the torsion midfoot, and sheds aerodynamic velocity ribbon particles along the slipstream.

### Palette
| Role | Token | Hex |
|---|---|---|
| Primary Deep Ground | `--kite-ink` | `#14102B` |
| Kinetic Brand Accent | `--kite-ultraviolet` | `#4B1FD1` |
| Velocity Highlight | `--kite-coral` | `#FF6B57` |
| High-Contrast Fresh Accent | `--kite-mint` | `#B8F2D8` |

### Typography
- **Display:** `Syne` ExtraBold (`800`) + `Anton` (`400`) (both self-hosted in `public/fonts/`) — heavy brutalist foreground poster heads layered over monumental kinetic `Anton` depth typography.
- **Body / Technical Specs:** `Manrope` (`400`, `500`, `600`).

### Signature Interaction & Scroll Storyboard (`0% → 100%`)
- **0% (`#14102B` Ink ground):** Side profile of runner resting poised at subtle strike angle ahead of giant *ULTRA LIGHT* condensed `Anton` wordmark (`#4B1FD1` / `#B8F2D8`).
- **25% (`#14102B` Ink ground):** As scroll drives forward momentum, giant background marquee (`KITE · TORSION · REBOUND`) translates behind the shoe while vertex shader bends & twists the sneaker midsole proportionally to smoothed scroll velocity.
- **50% (`#4B1FD1` Ultraviolet ground, `#B8F2D8` Mint & `#FFFFFF` ink):** Shoe banks dramatically in mid-stride; speed-scaled particle slipstream trails (`#FF6B57` coral + `#B8F2D8` mint) burst behind heel & midfoot according to `scrollVelocity`.
- **75% (`#14102B` Ink ground):** Forefoot toe-off flexes cleanly up (`bend = +0.35`) showing sole tread silhouette while pointer hover steers pitch/bank.
- **100% (`#14102B` Ink ground):** Shoe touches down flat over `<ContactShadows>`, closing on *"Kite Stride"* and navigation to *Tide*.


---

## 6. Site E — TIDE (Mechanical Dive Watch)

### Concept & Studio Voice
- **Studio persona:** Deep-sea horology observatory — brass chronograph instruments, abyssal pressure gradients, luminous phosphorescent markings calibrated against pure optical silence.
- **Product story:** *Tide Chronometer* takes the multi-part Khronos `ChronographWatch` assembly down a vertical thermocline dive (`#0E6E7E` sunlit teal -> `#04202C` abyss), intensifying `#CFF5E7` Super-LumiNova dial glow as ambient depth darkens before turning 180° and unscrewing `Backplate Khronos` to reveal an animated brass-and-ruby mechanical movement.

### Palette
| Role | Token | Hex |
|---|---|---|
| Abyssal Ground | `--tide-abyss` | `#04202C` |
| Sunlit Surface Teal | `--tide-teal` | `#0E6E7E` |
| Super-LumiNova Glow | `--tide-lume` | `#CFF5E7` |
| Horological Brass | `--tide-brass` | `#B08D57` |

### Typography
- **Display:** `Cormorant Garamond` Bold (`700`, italic `700`, self-hosted in `public/fonts/`) — carved heavy oceanic horology serif.
- **Technical Specs / UI:** `Archivo` (`400`, `500`, `600`).

### Signature Interaction & Scroll Storyboard (`0% → 100%`)
- **0% (`#0E6E7E` Teal surface):** Watch suspended under dynamic GLSL Voronoi water caustics canopy and sparse rising current bubbles; sweeping second hand ticks continuously.
- **25% (`#084350` Thermocline):** Dive depth cools ambient key light; caustic ribbons shimmer over the transmissive sapphire crystal and bezel frame.
- **50% (`#04202C` Abyss):** `#CFF5E7` lume hands and dial indices brighten smoothly to peak intensity as surroundings darken.
- **75% (`#04202C` Abyss):** Case pivots 180° to rear elevation; `Backplate Khronos` unlatches and retracts backward to unveil the internal Côtes de Genève `#B08D57` brass balance wheel, gear train, and ruby jewels.
- **100% (`#04202C` Abyss):** Case re-seals into clean three-quarter hero profile grounded over silt `<ContactShadows>`, closing on *"Tide Chronometer"* and study index navigation.
