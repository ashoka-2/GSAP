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
- **Display / Headings:** `Bodoni Moda` (`400`, `500`, `600`, italic) — high-contrast editorial serif.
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
