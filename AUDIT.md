# Phase 0 Audit (`AUDIT.md`) — Oʻyna va oʻrgan

Date: 2026-11-28
Status: Verified against local repository and live `http://localhost:3000` render (zero code modifications prior to audit).

---

## 1. Repository & Runtime State (Verified)

- **Git state**: Workspace currently has no `.git` directory (`git status` -> `fatal: not a git repository`). Commands referencing `git grep` are executed with `grep -rni` across workspace directories excluding `node_modules`, `.next`, `.playwright-cli`, and `dist`.
- **Framework in workspace**: Next.js `15.4.9` + React `19.2.1` + `@base-ui/react` + `motion` + `gsap` + `three` + `roughjs` + `simplex-noise` + `idb` + `canvas-confetti` + Tailwind CSS v4.
- **App routes currently present (`app/`)**:
  - `app/page.tsx` (single scrolling landing page)
  - `app/design-gallery/page.tsx` (internal design gallery)
  - `app/layout.tsx`, `app/globals.css`, `app/tokens.css`
  - **Server endpoints check**: `app/route.ts`, `app/[...asset]/route.ts`, `app/static/[...path]/route.ts` do **not** exist in this Next.js workspace (`next.config.ts` uses `output: 'standalone'`, not static export, and has zero PWA/service worker support).
- **External origin requests (`playwright-cli requests`)**: `0` external origins on `http://localhost:3000`. Console: `0` errors, `5` Next.js unused-preload warnings.

---

## 2. Mirzo & Grade-Label Audit (`grep -rniE "mirzo|5–6-sinf|5-6-sinf"`)

Total matches across `app/`, `components/`, `lib/`, `content/`, `public/`, `scripts/`, `docs/`, `metadata.json`: **`286` matches**.

Key locations:
- `components/MirzoRig.tsx` (full animated mascot SVG)
- `lib/engine/mirzo.ts` (mascot controller & moods)
- `components/WorkshopHud.tsx`, `components/WorkshopClientShell.tsx`, `components/HeroSection.tsx`, `components/sections/GamesSection.tsx`
- `app/globals.css` (`@keyframes ws-mirzo-breathe`, `ws-mirzo-sway`, `.ws-mirzo-shared`)
- `lib/engine/heroStrings.ts` (`5–6-sinf oʻquvchilari uchun`, `Mirzo mashinasi`, `Salom! Birinchi qadamni bosib koʻramizmi?`)
- `lib/data/workshop.ts` (`mirzoNote`)
- `app/layout.tsx` (`5–6-sinf oʻquvchilari uchun...`)
- `content/levels/algoritm/*.json` (unverified Phase 3 drafts referencing Mirzo)

---

## 3. Dependency & Asset Weight Baseline

- `node_modules`: `592 MB` (includes `three`, `gsap`, `motion`, `roughjs`, `canvas-confetti`, `next`, `react`, `react-dom`, `@base-ui/react`, `idb`).
- `.next`: `121 MB`.
- `app/page` first-load JS (from `docs/PERF.md`): `119.5 KB gz` (`101.1 KB gz` Next/React shared + `18.4 KB gz` page).
- Local `@fontsource*` raw bundle size: `425.6 KB` (`onest`, `lexend`, `jetbrains-mono`) — exceeds the new `<= 120 KB` first-screen font budget.
- **PWA / Offline**: Not configured (zero service worker, zero `manifest.webmanifest`; `"Internet talab qilmaydi"` promise on hero is unbacked offline).
- **Lighthouse CLI**: `NO_LIGHTHOUSE` (`lighthouse` binary not installed in container -> Lighthouse Mobile Perf/A11y/PWA scores marked `не проверено` via CLI; DOM, contrast, `axe-core`, and chunk budgets measured directly).

---

## 4. Visual Captures & UX Heuristic Audit (Nielsen + Craft)

Captured screenshots on `http://localhost:3000`:
- `.playwright-cli/p0-before-360.png` (`360x640`)
- `.playwright-cli/p0-before-768.png` (`768x1024`)
- `.playwright-cli/p0-before-1440.png` (`1440x900`)

### Findings

1. **Critical Visual Defect (`p0-before-1440.png` & `p0-before-768.png`)**: A wide horizontal white clipping/masking band cuts across the middle of the hero headline (`Avval tushun...`) and across the Mirzo SVG stage inside `WorkshopHud`.
2. **No Clear Next Action / Landing Trap (Nielsen: Match & Visibility)**: Everything sits on one long landing page with two competing hero buttons (`Boshlash` + `Qisqa sinov`) instead of a single obvious `"Boshlash"` CTA dropping into Level 1 or `"Davom etish"`.
3. **Zero Real Games ("Uchta ustaxona")**: `components/sections/GamesSection.tsx` renders only `4` static 3-button multiple-choice items (`2 + 1 + 1`), despite pure core logic (`lib/game/core/{vm,gates,packets,runner}.ts`) having been started in `lib/` without interactive UI shells.
4. **Arbitrary XP Locks & Jargon (Nielsen: User Control & Plain Language)**: Buxoro (`60 XP`) and Toshkent (`120 XP`) lock behind XP counts; copy uses `"XP kolbasi"`, `"1 takt bos"`, `"bekat"`, and `"5–6-sinf oʻquvchilari uchun"`.
5. **Single-Page Anchors Instead of Routes**: Header navigation scrolls inside `#darslar`, `#xarita`, `#oyinlar`, `#tamoyillar` with a separate mobile sheet instead of the 8-route app architecture (`/`, `/yol`, `/yol/:trek`, `/dars/:id`, `/oyinlar`, `/oyin/:id`, `/men`, `/lugat`).
6. **Desktop Contrast & Surface Check**: Paper `#F6F3EA` / Ink `#0F1E3A` and Blueprint `#0B3566` / Chalk `#EAF2FF` meet WCAG AA contrast cleanly and remain strong foundation anchors for `tokens`.

---

## 5. Existing Content Inventory

- **Legacy static lessons (`lib/data/workshop.ts`)**: `4` brief predict-only items (`L1`–`L4`), `3` map cities (`Samarqand`, `Buxoro`, `Toshkent`), `4` workshop quiz tasks (`alg-1`, `alg-2`, `man-1`, `sik-1`), `3` machine trace ticks.
- **Structured JSON drafts (`content/`)**: `10` level JSONs in `content/levels/algoritm/`, `1` in `content/levels/mantiq/`, `content/skills.json` (`10` skills), `content/glossary/uz.json` (`14` glossary entries).
- **Reusable pure TypeScript domain logic**: `lib/i18n/apostrophe.ts` (strict `U+02BB` / `U+02BC` detector & slugger), `scripts/generate-tokens.mjs` (Culori OKLCH + WCAG contrast checker), plus algorithmic concepts ready for full migration into typed Batch A modules (Stations 6 Qarshi & 7 Termiz) and the safe `"Algo"` interpreter.
