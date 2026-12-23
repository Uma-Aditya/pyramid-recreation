# Pyramid Innovations (`PyramidRecreation`) — Project State, Animations & Layout Handoff

This document captures the exact current state of `PyramidRecreation`, all implemented animations/preloader effects, what has been changed so far, what **must be preserved**, and what **must be excluded or redesigned** in the next layout pass.

---

## 1. Tech Stack & Dependencies

- **Root Directory:** `PyramidRecreation/`
- **Framework:** React `19.0.0` + Vite `6.2.0` (`npm run dev`, `npm run build`)
- **Routing:** `react-router-dom` `^7.18.8`
- **Animation:** `gsap` `^3.12.7` (`ScrollTrigger` registered)
- **Icons:** `@hugeicons/react` `^1.1.11` + `@hugeicons/core-free-icons` `^4.5.1`
- **Styling:** Single global stylesheet `src/styles.css` + component CSS (`src/components/BranchedMenu.css`)

---

## 2. Current File Architecture

```text
PyramidRecreation/
├── src/
│   ├── App.jsx                          # BrowserRouter, PageWipeProvider, RogoNavbar, Routes, Footer, Preloader
│   ├── main.jsx                         # React root entry
│   ├── styles.css                       # Global design tokens, layout, animations, responsive rules
│   ├── lib/
│   │   └── flyThroughMotion.js          # GSAP ScrollTrigger choreography + prefersReducedMotion()
│   ├── pages/
│   │   ├── HomePage.jsx                 # / (Hero, ColorSweepSection, ExploreScrollSection, MesmerizingGallery, CTA)
│   │   ├── ProgramsPage.jsx             # /programs (240h Method + BranchedMenu syllabus explorer)
│   │   ├── PlatformsPage.jsx            # /platforms (5 EdTech platforms BranchedMenu spotlight)
│   │   ├── AboutPage.jsx                # /founder (Ram S Jeevan quote, story, ParallaxCarousel)
│   │   └── ContactPage.jsx              # /contact (Institutional inquiry form)
│   └── components/
│       ├── Preloader.jsx                # SVG calligraphy stroke-draw preloader + handoff to navbar logo
│       ├── PyramidLogo.jsx              # Brand SVG logo with stroke/mask refs for Preloader
│       ├── RogoNavbar.jsx               # Top announcement bar, desktop mega-drawer, mobile BranchedMenu drawer
│       ├── VoxelPyramidCanvas.jsx       # Fixed 3D-projected HTML5 canvas voxel pyramid + setActiveTier()
│       ├── PageWipeTransition.jsx       # Osmo-style bottom-to-top GSAP screen/tab wipe overlay
│       ├── ColorSweepSection.jsx        # Pinned scroll-scrubbed "OUTCOMES" scale & color morph
│       ├── ExploreScrollSection.jsx     # Pinned 3D vertical scroll-expanding list (#do) — TO BE EXCLUDED
│       ├── MesmerizingGallery.jsx       # Horizontal elastic flex image showcase (desktop) / accordion (mobile)
│       ├── ParallaxCarousel.jsx         # Drag/keyboard/autoplay image carousel with counter-parallax
│       ├── BranchedMenu.jsx             # React Bits collapsible SVG-branched tree menu (+ BranchedMenu.css)
│       ├── PyramidEcosystem.jsx         # Unused capability split component with BranchedMenu
│       ├── ClientMarquee.jsx            # Dual-row logo marquee (removed from HomePage)
│       ├── ScrollMask.jsx               # Scroll mask utility
│       └── ScrollReveal.jsx             # IntersectionObserver blur-to-sharp reveal wrapper
```

---

## 3. Current Stage & Work Completed So Far

1. **Cross-Page Content Deduplication:**
   - Removed repeated stats, copy, and duplicate imagery across `HomePage`, `ProgramsPage`, `PlatformsPage`, `AboutPage`, and `ContactPage`.
   - Replaced `ParallaxCarousel` slides on `AboutPage` (`/founder`) with chronological company milestones so it no longer repeats `HomePage`.
   - Removed `ClientMarquee` ("Partnering with institutions.") from `HomePage.jsx`.
2. **React Bits `BranchedMenu` Integration:**
   - Installed `@hugeicons/react` and `@hugeicons/core-free-icons`.
   - Replaced vertical/flat menus in `RogoNavbar` (mobile drawer), `ProgramsPage` (syllabus tracks), `PlatformsPage`, and `PyramidEcosystem` with `BranchedMenu`.
3. **Osmo `page-name-transition-wipe` Integration:**
   - Built `PageWipeTransition.jsx` and wired it globally to all internal route transitions and `ProgramsPage` track switches (explicitly **disabled** on `PlatformsPage` tab clicks).
4. **Section Iteration (`#do`):**
   - Converted `#do` ("What Pyramid does.") from a 2×2 grid to a pinned 3D card stack, then to a vertical scroll-expanding accordion (`ExploreScrollSection.jsx`), removed its 3D isometric box, and toned down the green palette.
   - All builds pass cleanly (`vite build` exit code `0`).

---

## 4. Animations & Effects Inventory (MUST INCLUDE / PRESERVE)

### A. Signature Calligraphy Preloader (`Preloader.jsx` + `PyramidLogo.jsx`)
- Plays on initial `/` load (`?slow=1` scales duration 4×).
- Locks `document.documentElement.overflow = 'hidden'` and sets `pageRef.current.inert = true` while hiding `navLogoRef`.
- Sequentially draws the SVG mask paths for `'P', 'y', 'r', 'a', 'm', 'i', 'd', 'i-dot'`, animates the flower mark, and reveals `"INNOVATIONS"`.
- Includes an `8000ms` safety timeout (`32000ms` when `slow=true`), `resize`/`orientationchange` abort-to-handoff, and `prefers-reduced-motion` fast-path.
- Hands off in a single `requestAnimationFrame` to `navLogoRef` so the preloader logo seamlessly becomes the navbar logo.

### B. Fixed 3D Voxel Pyramid Canvas (`VoxelPyramidCanvas.jsx`)
- Mounted on `/` (`location.pathname === '/'`) behind `.page-shell`.
- Generates a 20-step stepped hollow voxel pyramid (`base`, `core`, `apex` tiers + capstone cluster) projected onto a HiDPI 2D canvas.
- Exposes `setActiveTier('all' | 'base' | 'core' | 'apex')` to highlight/scale specific pyramid tiers from UI interactions.

### C. Osmo-Style Page Name Transition Wipe (`PageWipeTransition.jsx`)
- Global `PageWipeProvider` wrapping `AppShell` inside `BrowserRouter`.
- Intercepts internal `<Link>` / `<a>` clicks and exposes `wipeNavigate(to, label)` and `triggerWipe(label, onSwap)`.
- **Choreography:**
  1. Solid flat-edged overlay (`#244231`, `z-index: 9999`) wipes **bottom-to-top** (`yPercent: 100 → 0`, `0.38s`, `power3.inOut`).
  2. Centered bracketed monospace label (`[ HOME ]`, `[ PROGRAMS ]`, etc., `#a7e3be`) fades/slides in (`0.22s`).
  3. Executes route/state swap while screen is 100% covered, holds `0.34s`, fades label out (`0.18s`).
  4. Continues wiping **upward off the top edge** (`yPercent: 0 → -100`, `0.38s`, `power3.inOut`).

### D. Color Sweep Typography Transition (`ColorSweepSection.jsx`)
- Pinned `ScrollTrigger` (`scrub: 0.6`) over `.color-sweep-track`.
- Scales oversized `"OUTCOMES"` headline (`scale: 1 → 13` on desktop, `6.5` on mobile, `power2.in`) while morphing background and text color into the next section.

### E. Fly-Through Scroll Choreography (`flyThroughMotion.js`)
- `initPyramidFlyThrough(rootRef.current)` using `gsap.matchMedia()`:
  - `[data-fly-heading]`: `y: 36, opacity: 0` fly-in at `top 86%`.
  - `[data-parallax-depth]`: Scrubbed vertical parallax (`y: speed → -speed`).
  - Desktop hero exit (`#top`): `scale: 0.92, opacity: 0.25, y: -36` scrubbed on scroll.

### F. Interactive Media & UI Micro-Animations
- **Elastic Gallery (`MesmerizingGallery.jsx`):** 4-panel horizontal flex-expanding showcase on desktop (`onMouseEnter` / click) and vertical accordion on mobile.
- **Parallax Carousel (`ParallaxCarousel.jsx`):** Pointer-drag, keyboard arrow, and autoplay carousel with counter-translating image parallax (`translate3d`).
- **ScrollReveal (`ScrollReveal.jsx`):** Lightweight `IntersectionObserver` wrapper animating `opacity`, `distance`, and `blur` into focus.
- **BranchedMenu (`BranchedMenu.jsx` + `BranchedMenu.css`):** Collapsible tree nav with SVG trunk/branch paths and animated `strokeDashoffset` reach lines.

---

## 5. Navbar Requirement (KEEP EXACTLY THE SAME)

Keep `RogoNavbar.jsx` intact across all pages:
- Top dismissible announcement bar (`rogo-announcement`).
- Left: `PyramidLogo` (linked to `/` and connected to `navLogoRef` for the `Preloader` handoff).
- Center nav: `Programs ▾` (mega-drawer), `Platforms` (link), `Resources ▾` (mega-drawer).
- Right actions: `Founder` (link) and `Transform Institution` CTA pill (`/contact`).
- Mobile: Hamburger toggle opening `.rogo-mobile-drawer` with `BranchedMenu`.

---

## 6. Next Task for Claude: Layout Fix, New Content & Explicit Exclusions

**Goal:** Fix the overall website layout and provide fresh, cohesive content across the site while **keeping** the `RogoNavbar`, **keeping** all animations and `Preloader` effects described in Section 4, and **excluding** the specific sections/layouts shown in the 3 reference screenshots:

1. **Exclude / Replace Image 1 Layout (Current Home Hero):**
   - Do **not** keep the current cramped Home hero layout (specifically the narrow, multi-line wrapped CTA pill buttons `"Book an Institutional Audit"` / `"Explore Ecosystem →"` and the boxed `fly-hero-stats` card layout shown in Screenshot 1). Redesign the hero layout cleanly with fresh content while keeping the preloader handoff, hero scroll-out animation, and 3D canvas integration.
2. **Exclude Image 2 Section (`#do` / `ExploreScrollSection.jsx`):**
   - Remove the dark-charcoal `"What Pyramid does."` vertical scroll-expanding accordion section (`01 Campus Training` – `04 EdTech Platforms` + 4-column metrics row) shown in Screenshot 2.
3. **Exclude Image 3 Section (`PlatformsPage.jsx` Hero + `BranchedMenu` Spotlight):**
   - Remove the `PlatformsPage` hero + `BranchedMenu` two-column card spotlight layout (`Institutional Core` / `Employability & AI` + `CampusEZee` card) shown in Screenshot 3.
   - **Important:** Only the `PlatformsPage` content/layout below the header is excluded — **keep the top `RogoNavbar` shown at the top of Screenshot 3 identical**.
