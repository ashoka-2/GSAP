# CREDITS.md — 3D Models, Photography & Fonts

All third-party 3D models, botanical photography, and typefaces used across the five product study routes are documented below with verified source metadata and license terms.

---

## 1. 3D Models & Video Sequence (`public/`)

- **Site A — VETIVA (`/vetiva` — `public/vetiva/`):**
  - Scroll-scrubbed cinema stage sourced from `gemini_generated_video_08be913f.mp4` (`10.0s → 20.0s` segment trimmed into intra-frame `vetiva-10-20.mp4` and extracted into `180` optimized WebP frames in `public/vetiva/frames/` via `ffmpeg`).
  - Botanical macro plates (`vetiver.webp`, `rose.webp`, `amber-resin.webp`) paired in the Ingredients Atelier Dossier below the cinema stage.
- **Site B — HALDEN (`/halden`):**
  - Bespoke procedural multi-layer open-back acoustic monitor (`HaldenHeadphones.jsx`: spring-steel headband, pebbled lambskin ear cushions, perforated CNC aluminum grilles, copper voice coils, neodymium drivers, cobalt acoustic PCB, and GLSL frequency rings). No third-party mesh required.
- **Site C — MALA (`/mala`):**
  - Bespoke procedural sculpted coffee beans (2,400 `InstancedMesh` instances with carved S-crease grooves) & gusseted kraft/parchment estate pouch with canvas stamp artwork and brass degassing valve (`MalaBeansAndBag.jsx`). No third-party mesh required.
- **Site D — KITE (`/kite` — `public/models/sneaker.glb`):**
  - **Asset:** Khronos Group *MaterialsVariantsShoe* (`KHR_materials_variants`).
  - **Source:** [KhronosGroup/glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets).
  - **License:** CC0 / Sample Asset License (Khronos Group public glTF sample asset).
  - **Modifications:** Cloned cleanly and augmented at runtime with GPU vertex flex & midfoot torsion (`onBeforeCompile`) driven by Lenis/ScrollTrigger velocity.
- **Site E — TIDE (`/tide` — `public/models/watch.glb`):**
  - **Asset:** *ChronographWatch* (adapted from *Chronograph Watch Mudmaster*, `https://skfb.ly/oAsPA`).
  - **Author / Attribution:** Original asset by **graphiccompressor**; adapted by **Eric Chadwick**; Asset copyright **2025 Darmstadt Graphics Group GmbH**, processed with RapidPipeline (`Khronos` & `DGG` sample metadata preserved in `watch.glb`).
  - **License:** [CC BY 4.0 International](https://creativecommons.org/licenses/by/4.0/).
  - **Modifications:** Preserved original named sub-meshes (`Backplate Khronos`, `Hand Hours/Minutes/Seconds`, `Glass Face`, `Watch Face`), added underwater abyssal Super-LumiNova emissive ramping and removable rear plate exposing a procedural brass gear train.

---

## 2. Botanical Macro Photography (`public/vetiva/`)

All three specimen plates for VETIVA Chapter 3 (`50%` scroll) are sourced from Wikimedia Commons and converted to optimized `.webp` (`640×800`) using `ffmpeg`:

1. **`public/vetiva/vetiver.webp`**
   - **Original File:** `File:Fragrant root vetti-ver.jpg`
   - **Author:** Sengai Podhuvan
   - **License:** CC BY-SA 3.0
   - **Source:** Wikimedia Commons (`commons.wikimedia.org/wiki/File:Fragrant_root_vetti-ver.jpg`)
2. **`public/vetiva/rose.webp`**
   - **Original File:** `File:Rosa damascena pink damask rose used for jam making close up in Dnipro by baby-bear.org.jpg`
   - **Author:** Natalka Ukraine
   - **License:** CC BY-SA 4.0
   - **Source:** Wikimedia Commons (`commons.wikimedia.org/wiki/File:Rosa_damascena_pink_damask_rose_used_for_jam_making_close_up_in_Dnipro_by_baby-bear.org.jpg`)
3. **`public/vetiva/amber-resin.webp`**
   - **Original File:** `File:Tumble-polished Baltic amber 2.jpg`
   - **Author:** W.carter
   - **License:** CC BY-SA 4.0
   - **Source:** Wikimedia Commons (`commons.wikimedia.org/wiki/File:Tumble-polished_Baltic_amber_2.jpg`)

---

## 3. Fonts (Self-Hosted in `public/fonts/` + Google Fonts Fallback)

All bold display weights are hosted locally in `public/fonts/` via `@font-face` (`src/index.css`):

- **VETIVA:** `Bodoni Moda` Black (`900`, `900 italic`, OFL — `BodoniModa-900.woff2`, `BodoniModa-900-Italic.woff2`) + `Jost`
- **HALDEN:** `Clash Display` Bold (`700`, Fontshare Free License / Indian Type Foundry — `ClashDisplay-Bold.woff2`) + `Space Grotesk` + `Inter Tight`
- **MALA:** `Fraunces` Black (`900`, `900 italic`, OFL — `Fraunces-900.woff2`, `Fraunces-900-Italic.woff2`) + `Work Sans`
- **KITE:** `Anton` (`400` Heavy Condensed, OFL — `Anton-400.woff2`) & `Syne` ExtraBold (`800`, OFL — `Syne-800.woff2`) + `Manrope`
- **TIDE:** `Cormorant Garamond` Bold (`700`, `700 italic`, OFL — `CormorantGaramond-700.woff2`, `CormorantGaramond-700-Italic.woff2`) & `Cinzel` Black (`900`, OFL — `Cinzel-900.woff2`) + `Archivo`
