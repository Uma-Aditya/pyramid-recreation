# Comprehensive Website UI/UX Audit — Pyramid Innovations

**Audited Application:** `PyramidRecreation` (`http://localhost:5173/`)  
**Viewports Inspected:** Desktop (`1440×900`) and Mobile (`390×844`) via live browser inspection (initial audit + post-redesign re-inspection) + full codebase/CSS review across all 6 routes (`/`, `/programs`, `/platforms`, `/founder`, `/testimonials`, `/contact`).  
**Scope & Limitations:** Live visual measurements, DOM checks, and interaction tests were performed in Chrome on desktop (`1440×900`) and mobile (`390×844`). Annotated image files were not exported to disk during this session; therefore, each issue references the exact live-observed viewport state, DOM/CSS measurements, and source file locations rather than fabricated image embeds. Untested states are explicitly listed in Section 4.

---

## Executive Summary

Pyramid Innovations has a strong editorial foundation—an intentional limestone/pine/gold palette, clear `Bricolage Grotesque` + `Instrument Sans` typography, cohesive institutional copy, and thoughtful reduced-motion support.

**Since the initial audit, the following Critical/High items were resolved and live-verified:**
- **`/testimonials` Hero & Redesign (Resolved & Verified):** Fixed the invisible cream-on-beige hero by applying `--pine-deep` (`rgb(19, 36, 25)`), `58.4px` `<h1>` with `TypingHeadline`, `CountUp` metrics, full-viewport fit (`height: 832px`, next section at `936.8px`), synchronized 3-item `OptionWheel` + 3-photo `CollegePhotoStack`, `44px` filter tabs, and `16/16` recruiter logos (`0` console errors, `0` horizontal overflow on `1440×900` and `390×844`).
- **`/` College Showcase `CloudMistTransition` & Recruiter Logos (Resolved & Verified):** Converted `CloudMistTransition` from single-scroll auto-play to native scroll-scrubbed pinning with a `28%` dwell zone, and added all `16` recruiter company logos (`32/32` loaded in marquee).

**Remaining Critical & High-Priority Blockers:**
1. **Broken Desktop Hero Composition on `/`:** A `1800px`-tall `.home-hero-pyramid` container renders blank above the fold in `1440×900` and pushes the hero campus photo down below `~1,390px` of empty beige space.
2. **Broken Mobile Navigation Drawer (`390×844`):** Slices the top navbar logo/button, truncates platform names, omits `/testimonials`, strips `#hash` anchors, and lacks a focus trap.
3. **Dead-End Conversion Form (`/contact`):** Submitting the primary institutional audit form tells users no backend is connected, and lacks email format validation.
4. **Heading Scale & Contrast Gaps on `/founder`, `/contact`, and `/platforms`:** `h1` is smaller than `h2` on `/founder` and `/contact`, and `--pi-gold` / `#fa4616` / muted cream labels fall below WCAG AA.

---

## 1. What Already Works Well (Preserve)

- **Single-`<h1>` Semantic Discipline:** Every page maintains one `<h1>` (`HomePage.jsx`, `ProgramsPage.jsx`, `PlatformsPage.jsx`, `AboutPage.jsx`, `TestimonialsPage.jsx`, `ContactPage.jsx`).
- **Editorial Grid & Golden-Ratio Proportions:** `.pyr-shell` (`max-width: 1440px`) and the 6-column mobile / 12-column desktop `.pyr-grid` provide consistent alignment. `.build-stone[data-tier="1..4"]` applies a clean `1.618` geometric taper (`100%`, `85.4%`, `72.9%`, `61.8%`).
- **Core Surface Contrast:** Primary text (`--ink` `#17201b` on `--limestone` `#e9e7dc` / `--sand` `#f4f1ea`, and `--limestone` on `--pine` `#244231` / `--pine-deep` `#132419`) is crisp and readable.
- **Scannable Value Split on `/`:** The `What students get` vs. `What the college gets` layout and `PlatformsPage` 3-bullet capability lists are easy to scan.
- **Keyboard Support in Custom Widgets:** `ElasticGallery.jsx` and `MilestoneTimeline.jsx` implement full `Arrow` / `Home` / `End` keyboard navigation, and `RogoNavbar.jsx` supports `Escape` and outside-click drawer dismissal.
- **Redesigned `/testimonials` Experience:** Full-viewport `--pine-deep` hero (`height: 832px`), `TypingHeadline` + `CountUp` micro-animations, 3-item `OptionWheel` + synchronized 3-photo `CollegePhotoStack`, `44px` filter tabs, and `16/16` recruiter logos with zero horizontal overflow on desktop and mobile.
- **Consistent Primary CTA:** `"Book an institutional audit"` is consistently positioned across pages and the footer.

---

## 2. Detailed Issue Findings (By Audit Area & Severity)

### Area 1: Color & Contrast

#### Issue 1.1 — Invisible Hero Heading & Stats on `/testimonials` *(Resolved & Verified)*
1. **Page and section:** `/testimonials` — Above-the-fold Hero section (`TestimonialsPage.jsx`, `styles.css:3591-3600`).
2. **Previous design problem:** The `<h1>` rendered in cream (`rgb(233, 231, 220)`) on a matching beige background (`~1:1` contrast) due to a missing `.pyr-dark` surface.
3. **Resolution & live verification:** Applied `.pyr-dark` and explicit `background: var(--pine-deep)` (`rgb(19, 36, 25)`), `color: var(--limestone)` (`rgb(233, 231, 220)`), and `min-height: calc(100svh - var(--nav-height, 68px))`. Re-inspection at `1440×900` confirmed `58.4px` `<h1>` contrast, full-viewport fit (`832px` height, `#campus-stories` starting at `936.8px`), and zero horizontal overflow.
4. **Status:** **Resolved**

#### Issue 1.2 — WCAG AA Contrast Failures on Gold, Hover Orange, and Muted Text
1. **Page and section:** Global / `/`, `/platforms`, `RogoNavbar`, `Footer`, `TestimonialsPage` (`styles.css`, `navbar.css`, `FlowingMenu.css`).
2. **Current design problem:**
   - `--pi-gold` (`#C99A32`) on `#fffdf9` / `#ffffff` / `#F5F2E8` yields `~2.55:1` contrast on `.partner-card-label` (`0.72rem`) and `.home-partners-testimonials-link:hover`.
   - Hover orange `#fa4616` on `--limestone` (`#e9e7dc`) in `.srg-cell:hover .srg-details-title` and `.srg-link-primary:hover` (`1rem`) yields `~2.83:1`.
   - Low-opacity cream text on dark pine: `.rogo-mega-label` (`rgba(246, 243, 236, 0.6)` at `12px`, `~3.0:1`), `.rb-photostack-hint` (`0.62` alpha, `~3.2:1`), and `.pyr-footer-meta` (`0.68` alpha, `~4.3:1`).
   - Interactive dimming: `.flowing-menu__item[data-dimmed]` drops to `opacity: 0.32`, and unfocused `.home-platform-row` drops to `opacity: 0.45`.
3. **Why it is a problem from a UI/UX perspective:** Small labels, hover states, and navigation group headings fall below WCAG 2.2 AA (`4.5:1`), making text illegible in bright ambient light or for low-vision users.
4. **Potential impact on the user's experience:** Users struggle to read card metadata (`COURSES TAUGHT`, `PARTNERSHIP IMPACT`), mega-menu category labels, and hover-state links.
5. **Specific recommended changes:**
   - Darken gold text on light surfaces to `#8F6814` (`>= 4.6:1` on `#fffdf9`).
   - Darken hover accent on limestone to `#B8320E` (`>= 4.6:1` on `#e9e7dc`).
   - Raise muted cream alpha values on dark pine from `0.60–0.68` to at least `0.78–0.82`.
   - Cap interactive dimming at `opacity: 0.65` instead of `0.32–0.45`.
6. **Priority:** **High**
7. **Screenshot reference and annotated callouts:** Verified in `styles.css:1525-1605, 2322-2325, 3010-3018, 3717-3720`, `navbar.css:407-413`, and `FlowingMenu.css:62-64`. *(No image file saved to disk.)*

#### Issue 1.3 — `.home-closing` Scroll-Fade Low Contrast Near Footer
1. **Page and section:** `/` — Closing CTA (`.home-closing`) above the footer (`HomePage.jsx`, `styles.css`).
2. **Current design problem:** When scrolled to the footer (`y = 12247`), `.home-closing` fades into dark-on-dark low contrast before leaving view.
3. **Why it is a problem from a UI/UX perspective:** Dimming the final conversion CTA right as the user reaches the bottom of the page reduces visual clarity and CTA salience.
4. **Potential impact on the user's experience:** Visitors scrolling to the bottom to find next steps or contact info see a washed-out, hard-to-read CTA block.
5. **Specific recommended changes:** Keep `.home-closing` text and button at full contrast (`opacity: 1`) throughout the sticky footer reveal, or transition cleanly without dimming text into the dark background.
6. **Priority:** **Medium**
7. **Screenshot reference and annotated callouts:** Observed in live Chrome inspection at `1440×900` on `/` scrolled to `y = 12247` vs. `y = 11700`. *(No image file saved to disk.)*

---

### Area 2: Visual Hierarchy & Layout Composition

#### Issue 2.1 — Blank Right-Half Hero & `~1,390px` Empty Vertical Gap on Desktop `/`
1. **Page and section:** `/` — Above-the-fold Hero (`.home-hero-shell`, `.home-hero-pyramid`, `HomePage.jsx:578-624`, `styles.css:290-294`).
2. **Current design problem:** `.home-hero-pyramid` has `height: 1800px` (`200vh`) inside `.home-hero-shell`, while `.home-hero-left` ends at `y: 573px`. In the `1440×900` viewport, the right-half `.particle-pyramid-wrap` (`height: 820px`) renders completely blank above the fold, and `.home-hero-media-wrap` (`architecture-campus.jpg`) is pushed down to `top: 1964.8px`, leaving `~1,390px` of empty beige space below the hero CTAs.
3. **Why it is a problem from a UI/UX perspective:** Violates above-the-fold attention management and Gestalt figure-ground balance. Half the initial screen appears broken/empty, and users must scroll past more than a full viewport of dead space to reach the next visual anchor.
4. **Potential impact on the user's experience:** High bounce risk—first-time institutional visitors see an unbalanced left-heavy hero with a huge blank void on the right and below the buttons.
5. **Specific recommended changes:**
   - Ensure the WebGL/Three.js `ParticlePyramid` renders immediately at `progress = 0` inside the initial `900px` viewport (and replace deprecated `THREE.Clock` with `THREE.Timer` or `performance.now()`).
   - Reduce `.particle-pyramid-track` height from `200vh` (`1800px`) to `100svh`–`120svh` (or decouple the sticky hero track from pushing `.home-hero-media-wrap` below `1964px`) so `.home-hero-media-wrap` sits within natural scroll reach (`~160–240px` below the CTAs).
6. **Priority:** **Critical**
7. **Screenshot reference and annotated callouts:** Observed in live Chrome inspection at `1440×900` on `/`: `.home-hero-left` bottom at `y: 573px`, `.home-hero-media-wrap` top at `y: 1964.8px`, `.particle-pyramid-wrap` extending to `right: 1472.8px`. *(No image file saved to disk.)*

#### Issue 2.2 — Inverted Heading Scale (`h1` Smaller Than `h2`) on `/founder`, `/testimonials`, and `/contact`
1. **Page and section:** `/founder`, `/testimonials`, and `/contact` (`AboutPage.jsx:110`, `TestimonialsPage.jsx:206`, `ContactPage.jsx:47`, `styles.css:101-130`).
2. **Current design problem:**
   - `/contact` renders a bare `<h1>` without `.pyr-display`, computing to `33.12px` on desktop (`32px` on mobile).
   - `/founder` `<h1>` computes to `54.4px` and `/testimonials` `<h1>` computes to `61.6px`, both smaller than `<h2>` (`72px` on `1440px` desktop).
3. **Why it is a problem from a UI/UX perspective:** Breaks typographic visual hierarchy—section subheadings (`<h2>`) carry more visual weight than the page's primary `<h1>` title.
4. **Potential impact on the user's experience:** Weakens page orientation and makes `/contact` feel unstyled compared to `/programs` (`129.6px`) and `/platforms` (`129.6px`).
5. **Specific recommended changes:** Define a consistent `h1` scale across subpages (e.g., `clamp(2.75rem, 5.5vw, 5.5rem)` = `44px–88px`) so `h1` is always visibly larger than `h2` (`clamp(2rem, 4vw, 4rem)`).
6. **Priority:** **High**
7. **Screenshot reference and annotated callouts:** Verified via live DOM `getComputedStyle` at `1440×900`: `/founder` (`h1: 54.4px`, `h2: 72px`), `/testimonials` (`h1: 61.6px`, `h2: 72px`), `/contact` (`h1: 33.12px`). *(No image file saved to disk.)*

#### Issue 2.3 — Excessive Pinned Scroll Budget on `/` & Hidden Initial Elements on `/platforms`
1. **Page and section:** `/` (`HomePage.jsx`) and `/platforms` (`PlatformsPage.jsx:38-50`).
2. **Current design problem:**
   - `/` stacks five consecutive long scroll/pin zones: `.particle-pyramid-track` (`200vh`), `.home-build` (`1680px`), `ColorSweepSection` (`185svh`), `ScrollStack`, and `CloudMistTransition` (`300vh`), totaling `~12,247px` of scroll travel.
   - `/platforms` hides `GRID_SLOTS[1..4]` at `scale(0)` and `opacity: 0` until scrolled into `25vh–92vh`.
3. **Why it is a problem from a UI/UX perspective:** Excessive scroll distance causes scroll fatigue, while `scale(0)` hiding on `/platforms` creates empty gaps when scrolling quickly.
4. **Potential impact on the user's experience:** Visitors lose patience before reaching the college showcase, founder quote, or footer; fast scrollers on `/platforms` see blank space where platform details should be.
5. **Specific recommended changes:** Tighten pin multipliers on `/` (`home-build` to `~1100px`, `ColorSweepSection` to `130svh`, `CloudMistTransition` to `220vh`) and start `/platforms` rows at `opacity: 0.9; transform: translateY(16px)` instead of `scale(0)`.
6. **Priority:** **Medium**
7. **Screenshot reference and annotated callouts:** Verified in `HomePage.jsx:409`, `outcomes.css:4-11`, `CloudMistTransition.jsx:11`, `PlatformsPage.jsx:38-50`, and live scroll height `y = 12247` on `/`. *(No image file saved to disk.)*

#### Issue 2.4 — Duplicate Mobile `@media` Blocks & Minor 320px Card Width Risk
1. **Page and section:** Global stylesheet (`styles.css:408-426` vs `4117-4148`, `3262-3365` vs `3371-3467`, `1306-1330`).
2. **Current design problem:** `@media (max-width: 767px)` and `.home-hero-shell` sticky rules are duplicated in `styles.css`, with the second block overriding `.particle-pyramid-wrap` (`height: 185px` vs `calc(100svh - 80px)`). `.home-partner-tile` (`328px` mobile) exceeds `320px` viewports.
3. **Why it is a problem from a UI/UX perspective:** Dead/conflicting CSS makes responsive maintenance error-prone; fixed `328px` cards clip on `320px` devices.
4. **Potential impact on the user's experience:** Unpredictable hero sizing on mobile and clipped card edges on compact phones.
5. **Specific recommended changes:** Deduplicate the `@media` blocks in `styles.css` and set `.home-partner-tile` mobile width to `min(328px, calc(100vw - 2.5rem))`.
6. **Priority:** **Low**
7. **Screenshot reference and annotated callouts:** Verified in `styles.css:3262-3467, 4117-4148`. *(No image file saved to disk.)*

---

### Area 3: Navigation & Usability

#### Issue 3.1 — Mobile Navigation Drawer Clipping, Truncation, Missing Route & Broken `#hash` Links
1. **Page and section:** Mobile Navigation Drawer (`390×844`) — `RogoNavbar.jsx:297-336`, `BranchedMenu.jsx`, `navbar.css`.
2. **Current design problem:**
   - Opening the mobile drawer overlaps and slices the bottom half of the navbar logo (`Pyramid INNOVATIONS`) and toggle button.
   - The third Platforms sub-item truncates (`CompetenZee · FluenZee · Placee...`).
   - `Contact Us` appears twice (text link + bottom white pill CTA).
   - `/testimonials` is completely absent from the mobile menu.
   - `onSelect` (`RogoNavbar.jsx:327-331`) runs `value.split('#')[0]`, stripping `#ruler`, `#product`, `#service`, `#elite`, and `#campusezee`.
   - `/platforms#employability` (`RogoNavbar.jsx:320`) targets a non-existent ID (`PlatformsPage` uses `campusezee`, `edvanta`, `competenzee`, `fluenzee`, `placeeazee`).
   - Marked `role="dialog" aria-modal="true"` with no focus trap or focus restoration on close, and `rowHeight={40}` is below `44px`.
3. **Why it is a problem from a UI/UX perspective:** Mobile users cannot reach `/testimonials` or specific program/platform sections from the menu, see broken/sliced header chrome, and keyboard/screen-reader users can tab behind the modal.
4. **Potential impact on the user's experience:** Severe mobile navigation friction and inaccessible modal behavior.
5. **Specific recommended changes:**
   - Offset `.rogo-mobile-drawer` below the header (`top: var(--nav-height)` or `padding-top` clearing the `68px` header) so it never slices the logo/close button.
   - Add `/testimonials` to `BranchedMenu` items, remove the duplicate `Contact Us` text link, shorten or wrap the third Platforms label, and increase `rowHeight` to `44`.
   - Preserve `#hash` in `onSelect` (`navigate(value)`) and fix `#employability` to `#competenzee`.
   - Trap focus inside `.rogo-mobile-drawer` when open and restore focus to `.rogo-mobile-btn` on close.
6. **Priority:** **Critical**
7. **Screenshot reference and annotated callouts:** Observed in live Chrome inspection at `390×844` (sliced logo/button, `CompetenZee · FluenZee · Placee...`, duplicate `Contact Us`) and verified in `RogoNavbar.jsx:297-336`. *(No image file saved to disk.)*

#### Issue 3.2 — Missing Skip Link, `<main id>`, 404 Page, and `/testimonials` Route Transition Label
1. **Page and section:** Global Shell (`App.jsx:79, 88`, `RogoNavbar.jsx:153`, `MaskedWindowTransition.jsx:6-20`).
2. **Current design problem:**
   - No `"Skip to main content"` link or `id="main-content"` on `<main>`.
   - Unknown URLs (`path="*"`) silently render `HomePage` instead of a 404 view.
   - `MaskedWindowTransition` omits `/testimonials` from `ROUTE_PRELOADERS` and `ROUTE_LABELS`, showing a generic `"Loading"` label.
   - Desktop navbar mixes direct navigation (`Programs` click navigates to `/programs`) with drawer toggles (`Resources` click opens mega-menu).
3. **Why it is a problem from a UI/UX perspective:** Keyboard users must tab through the entire header on every route; broken URLs confuse users by showing the home page without explanation; inconsistent nav triggers violate predictability.
4. **Potential impact on the user's experience:** Slower keyboard navigation and disorienting route transitions.
5. **Specific recommended changes:** Add a visually-hidden-until-focused skip link to `#main-content`, add a clean `NotFoundPage` for `path="*"`, and add `/testimonials` to `MaskedWindowTransition.jsx`.
6. **Priority:** **Medium**
7. **Screenshot reference and annotated callouts:** Verified in `App.jsx:79-88`, `RogoNavbar.jsx:200-235`, `MaskedWindowTransition.jsx:6-20`. *(No image file saved to disk.)*

---

### Area 4: User Psychology, Animations & Interactions

#### Issue 4.1 — Preloader Replays on Every `/` Reload & Hides Hero Content
1. **Page and section:** `/` — `Preloader.jsx`, `App.jsx:27-35, 51-53`, `HomePage.jsx:577`.
2. **Current design problem:** `getIntroFlags()` in `App.jsx` hardcodes `play: true` and ignores `sessionStorage.getItem('pyramid_intro_played')` (even though `Preloader.jsx:52, 434` writes it). Every direct visit or reload of `/` sets `inert = true` on the page and locks `overflow: hidden` for up to `4.9s` (`8s` safety timeout) while `.is-hero-waiting` keeps hero text at `opacity: 0`.
3. **Why it is a problem from a UI/UX perspective:** Returning visitors or users refreshing `/` are repeatedly blocked from reading or scrolling.
4. **Potential impact on the user's experience:** Artificial latency and frustration on repeat visits.
5. **Specific recommended changes:** Check `sessionStorage.getItem('pyramid_intro_played') !== '1'` in `getIntroFlags()` so the preloader plays only once per session.
6. **Priority:** **High**
7. **Screenshot reference and annotated callouts:** Verified in `App.jsx:27-35` and `Preloader.jsx:52, 62-65`. *(No image file saved to disk.)*

#### Issue 4.2 — Desktop Partner Pop-Out Card Lacks Close Button & Blocks Switching Tiles
1. **Page and section:** `/` — College Showcase Marquee (`HomePage.jsx:297-339, 947-995`, `styles.css:1335-1345`).
2. **Current design problem:** Hovering a college tile opens `.partner-popout-card` with no close (`×`) button (unlike mobile's `.partner-mobile-panel`), and `handleTileEnter` returns early while open—preventing users from hovering directly onto another college tile without first moving out and waiting `220ms`.
3. **Why it is a problem from a UI/UX perspective:** Creates a minor hover trap and slows down comparing multiple colleges side-by-side.
4. **Potential impact on the user's experience:** Users inspecting several institutions have to deliberately exit the card and wait before inspecting the next one.
5. **Specific recommended changes:** Allow hovering or clicking another tile to immediately swap the active pop-out card, and add a `44×44` close button (or click-to-pin/dismiss) on desktop as well.
6. **Priority:** **Medium**
7. **Screenshot reference and annotated callouts:** Verified in `HomePage.jsx:297-339, 947-995`. *(No image file saved to disk.)*

#### Issue 4.4 — Synthetic Pointer Hit-Testing on Rotated `OptionWheel` Items
1. **Page and section:** `/testimonials` — `#campus-stories` `OptionWheel` (`OptionWheel.jsx:153-180`).
2. **Current design problem:** During live DevTools browser testing, a synthetic pointer click on a rotated adjacent item (`KL University`) did not trigger selection, whereas DOM `.click()` selected it cleanly and updated the 3-photo stack.
3. **Why it is a problem from a UI/UX perspective:** Calling `e.currentTarget.setPointerCapture?.(e.pointerId)` in `onPointerDown` on the parent `listbox` container can intercept pointer events before the child `<button>` receives a synthetic click on some input/automation paths.
4. **Potential impact on the user's experience:** Subtle risk of missed clicks when users tap/click rapidly on rotated wheel items without dragging.
5. **Specific recommended changes:** Defer `setPointerCapture` in `handlePointerMove` until `Math.abs(dy) > 4` (actual drag threshold) so simple clicks on child `<button>` options pass through uninterrupted.
6. **Priority:** **Low**
7. **Screenshot reference and annotated callouts:** Observed during live Chrome re-inspection on `/testimonials` (`1440×900`). *(No image file saved to disk.)*

#### Issue 4.3 — `1.24s` Route Transition Lock & Reduced-Motion Marquee Exception
1. **Page and section:** Global route transitions (`MaskedWindowTransition.jsx:88-186`) and `/` marquee (`styles.css:1633-1635`).
2. **Current design problem:** Every internal link click locks pointer events for `~1.24s` during the curtain animation. Under `prefers-reduced-motion: reduce`, `.home-marquee-track` slows to `75s` instead of stopping (`animation: none`).
3. **Why it is a problem from a UI/UX perspective:** Adds artificial navigation delay on multi-page browsing and leaves continuous motion active for motion-sensitive users.
4. **Potential impact on the user's experience:** Slower perceived site speed and discomfort for users with vestibular sensitivities.
5. **Specific recommended changes:** Shorten `MaskedWindowTransition` to `~450–600ms` total and set `animation: none` on `.home-marquee-track` inside `@media (prefers-reduced-motion: reduce)`.
6. **Priority:** **Low**
7. **Screenshot reference and annotated callouts:** Verified in `MaskedWindowTransition.jsx:88-186` and `styles.css:1633-1635`. *(No image file saved to disk.)*

---

### Area 5: Content Presentation, Consistency & Touch Targets

#### Issue 5.1 — Sub-44px Touch Targets Across Interactive Controls
1. **Page and section:** Global / `/`, Mobile Menu (`navbar.css:28-39`, `styles.css:1580-1591, 3114-3126, 3693-3701`, `BranchedMenu.jsx:64`).
2. **Current design problem:** Several interactive controls fall below the `44×44px` minimum recommended touch target (note: `.testimonials-filter-btn` was upgraded to `44px` height and verified in live re-inspection):
   - `.rogo-announcement-close`: `32×32px`
   - `.partner-popout-close`: `32×32px`
   - `.rb-photostack-btn`: `38×38px`
   - `.rb-pcarousel-toggle`: `min-height: 36px`
   - `.branched-menu__item`: `40px` tall
3. **Why it is a problem from a UI/UX perspective:** Fails WCAG 2.2 Target Size (2.5.5 / 2.5.8) best practices and increases mis-taps on touchscreens.
4. **Potential impact on the user's experience:** Mobile/tablet users miss close buttons and carousel controls.
5. **Specific recommended changes:** Increase `min-width` / `min-height` to `44px` (or expand hit area via padding/pseudo-element) on all remaining controls.
6. **Priority:** **Medium**
7. **Screenshot reference and annotated callouts:** Verified in `navbar.css:28-39`, `styles.css:1580-1591, 3114-3126, 3693-3701`, and `BranchedMenu.jsx:64`; `.testimonials-filter-btn` `44px` height verified on `1440×900` and `390×844`. *(No image file saved to disk.)*

#### Issue 5.2 — Stock Photo Recycling & Unused `handleModuleSelect` Dead Code
1. **Page and section:** `/`, `/programs`, `/founder`, `/testimonials` (`HomePage.jsx`, `ProgramsPage.jsx:120-127`, `AboutPage.jsx`, `TestimonialsPage.jsx`).
2. **Current design problem:** The same 4 stock images (`placement-mentorship.jpg`, `campus-collab.jpg`, `architecture-campus.jpg`, `edtech-platform.jpg`) are reused across 4 different pages and 3 different gallery components. `ProgramsPage.jsx` also defines an unused `handleModuleSelect` targeting `#syllabus-detail-${idx}` which does not exist in the DOM.
3. **Why it is a problem from a UI/UX perspective:** Repeated imagery makes distinct pages feel repetitive and lowers authenticity.
4. **Potential impact on the user's experience:** Diminishes engagement as visitors browse from Home to Programs, Founder, and Testimonials.
5. **Specific recommended changes:** Source distinct campus/lab/workshop photography for `AboutPage` and `TestimonialsPage`, and remove dead `handleModuleSelect` code in `ProgramsPage.jsx`.
6. **Priority:** **Low**
7. **Screenshot reference and annotated callouts:** Verified in `ProgramsPage.jsx:120-127` and image arrays across pages. *(No image file saved to disk.)*

---

### Area 6: Trust & Conversion

#### Issue 6.1 — Non-Functional Contact Form & Weak Field Validation (`/contact`)
1. **Page and section:** `/contact` — Institutional Audit Form (`ContactPage.jsx:33-42, 87-167`).
2. **Current design problem:**
   - Submitting the form displays `"No backend endpoint is connected yet. Please send these details directly to..."` instead of actually submitting the inquiry.
   - Live browser testing showed clicking `"Book an institutional audit"` with valid values produced no confirmation banner or error state in the DOM.
   - Email validation only checks `.trim()` (non-empty), and invalid inputs lack `aria-invalid="true"` or per-field error styling.
3. **Why it is a problem from a UI/UX perspective:** Every primary CTA across the entire website funnels users to `/contact`—hitting a dead-end form destroys conversion.
4. **Potential impact on the user's experience:** Institutional decision-makers (principals, placement officers) abandon the inquiry instead of manually copying details into an email client.
5. **Specific recommended changes:**
   - Connect the form to a real submission endpoint (e.g., Formspree, Web3Forms, or backend API) with a clear loading state and confirmation view, plus a `mailto:` pre-filled fallback button if offline.
   - Add email format validation (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) and per-field `aria-invalid` + inline error messages.
6. **Priority:** **Critical**
7. **Screenshot reference and annotated callouts:** Observed in live Chrome inspection on `/contact` (clicking submit with valid inputs showed no confirmation/error) and verified in `ContactPage.jsx:158-167`. *(No image file saved to disk.)*

#### Issue 6.2 — Raw IP URL (`sslip.io`) & Missing Live Link on `/platforms`
1. **Page and section:** `/platforms` — `CampusEZee` and `Edvanta` (`pyramidData.js:76, 97`, `PlatformsPage.jsx:127-144`).
2. **Current design problem:**
   - `CampusEZee` links externally to `https://40-192-122-25.sslip.io/`.
   - `Edvanta` has `href: null`, so clicking its preview card silently redirects to `/contact` with no explanation.
3. **Why it is a problem from a UI/UX perspective:** Raw IP `sslip.io` domains look like temporary staging servers and trigger enterprise security skepticism; unexpected redirects violate user expectations.
4. **Potential impact on the user's experience:** Erodes institutional trust in Pyramid's software engineering maturity.
5. **Specific recommended changes:** Point `CampusEZee` to a branded subdomain (e.g., `https://campusezee.pyramidinnovations.co.in` or an in-app preview modal) and label `Edvanta` clearly as `"Request live demo"` rather than silently redirecting a card click.
6. **Priority:** **High**
7. **Screenshot reference and annotated callouts:** Verified in `pyramidData.js:76, 97` and `PlatformsPage.jsx:127-144`. *(No image file saved to disk.)*

#### Issue 6.3 — Generic Testimonial Attributions
1. **Page and section:** `/testimonials` — `FEATURED_STORIES` (`TestimonialsPage.jsx:57-105`).
2. **Current design problem:** Featured quotes are attributed only to generic roles (e.g., `"Training & Placement Cell · Hyderabad"`) paired with stock photos.
3. **Why it is a problem from a UI/UX perspective:** Unattributed quotes read like placeholder copy and carry lower persuasive weight in B2B/higher-ed sales.
4. **Potential impact on the user's experience:** Reduces credibility when institutional buyers evaluate placement outcomes.
5. **Specific recommended changes:** Add real institution names (matching `PARTNER_INSTITUTIONS`), placement officer/dean titles, and verified cohort metrics where approved.
6. **Priority:** **Low**
7. **Screenshot reference and annotated callouts:** Verified in `TestimonialsPage.jsx:57-105`. *(No image file saved to disk.)*

---

## 3. Prioritized Redesign Roadmap

| Phase | Priority | Target Issues | Expected UX & Conversion Impact |
| :--- | :--- | :--- | :--- |
| **Phase 1: Immediate Blockers** | **Critical** | ~~**1.1** `/testimonials` invisible hero~~ *(Resolved & Verified)*<br>**2.1** Fix `/` blank right-half hero & `1,390px` dead gap<br>**3.1** Fix mobile drawer top clipping, truncation, missing `/testimonials`, `#hash` stripping, & focus trap<br>**6.1** Connect `/contact` form backend & email validation | Fixes above-the-fold first impression on `/`, makes mobile navigation fully functional, and unblocks lead conversion. |
| **Phase 2: Hierarchy & Trust** | **High** | **2.2** Normalize `h1` > `h2` scale on `/founder`, `/testimonials`, `/contact`<br>**1.2** Fix WCAG AA contrast on gold, hover orange, and muted labels<br>**4.1** Play `Preloader` once per session via `sessionStorage`<br>**6.2** Replace `sslip.io` URL & clarify `Edvanta` CTA | Eliminates WCAG AA failures, speeds up repeat visits by `~4.9s`, establishes clear visual hierarchy, and strengthens enterprise credibility. |
| **Phase 3: Flow & Ergonomics** | **Medium** | **2.3** Tighten `/` pinned scroll heights & `/platforms` `scale(0)` reveals<br>**4.2** Allow direct tile-to-tile switching & close button on desktop pop-outs<br>**5.1** Increase 6 sub-44px touch targets to `>= 44×44px`<br>**3.2** Add skip link, `<main id>`, 404 route, & `/testimonials` transition label<br>**1.3** Keep `.home-closing` at full contrast near footer | Reduces scroll fatigue, improves college comparison UX, and upgrades keyboard/touch accessibility. |
| **Phase 4: Polish** | **Low** | **2.4** Deduplicate mobile `@media` blocks in `styles.css`<br>**4.3** Shorten `MaskedWindowTransition` & stop marquee in reduced motion<br>**4.4** Defer `OptionWheel` pointer capture until drag threshold<br>**5.2** Diversify photography & remove dead `handleModuleSelect`<br>**6.3** Add named institutional attributions on `/testimonials` | Improves maintainability, perceived speed, click responsiveness, and visual authenticity. |

---

## 4. Untested Interactions & Responsive States

- **Tablet Landscape & Portrait (`768px–1023px`):** Not visually captured in the live browser run; sticky `.pyr-footer` and `.home-hero-shell` behavior at `768px–1023px` should be verified.
- **Screen Reader Traversal (NVDA / VoiceOver):** ARIA live regions, `BranchedMenu` announcements, and `ScrollStack` focus order were audited in code only, not tested with an active screen reader.
- **Real Form Delivery & Error Recovery:** `/contact` network latency, server 500 handling, and spam honeypot behavior remain untested until a backend endpoint is connected.
- **Reduced Motion Live Toggle:** Verified via code inspection across components; visual rendering with OS `prefers-reduced-motion: reduce` enabled in Chrome was not separately captured.
