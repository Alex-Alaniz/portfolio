# Bearified Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the portfolio look and read like bearified.co, lead with Storefront and Puestario, and move every other project to a new Experiments page.

**Architecture:** Once UI is recolored through its own custom color slots, plus one override sheet loaded after its tokens. bearified.co's pieces are rebuilt as small components with SCSS modules in `src/app/components`. Projects stay MDX files; the folder they sit in decides which page they appear on.

**Tech Stack:** Next.js 14, React 18, TypeScript, SCSS modules, Once UI, next-mdx-remote.

**Spec:** `docs/superpowers/specs/2026-12-25-bearified-restyle-design.md`

## Global Constraints

- No new packages. No Tailwind, GSAP or framer-motion.
- Orange `#fe6a00` is the only accent; page `#020202`, card `#060606`, line `#262626`, text `#eee`, quiet text `#929292`. Text on orange is `#020202`.
- Square corners everywhere.
- IBM Plex Sans and IBM Plex Mono throughout; Bebas Neue only for the flip-board.
- Headline, exactly: "One human. 10 agents. Building in public."
- Puestario links to `https://www.bearified.co/puestario`.
- No "39", "Zero human employees" or "5 live products" anywhere on the site.
- Old project links keep working.
- Works from 320 px wide. No animation for visitors who ask for reduced motion.

## Review Focus

1. A 320 px phone: the six-item menu fits and no page scrolls sideways (Task 3).
2. An old link such as `/work/bearo`: lands on the same project under Experiments (Task 2).
3. Reduced motion: the flip-board shows the finished name and nothing moves (Task 3).
4. The stream is offline or its status request fails: the panel says so and its links still work (Task 4).
5. Screen reader or keyboard on a phone: every menu icon has a name, and the headline is readable (Task 3).

## Checks

The project has no test setup and the spec adds nothing to install, so checks are a Playwright script kept outside the repository. It runs against `next start`, one named group per task. Write each group first, see it fail on the current site, then build.

---

### Task 1: Recolor Once UI

**Files:**
- Modify: `src/app/resources/config.js`, `src/once-ui/tokens/scheme.scss`, `src/once-ui/tokens/border.scss`, `src/app/layout.tsx`, `src/app/globals.scss`
- Create: `src/app/theme.scss` (overrides loaded after the Once UI tokens)

**Interfaces:**
- Produces: the usual Once UI variables (`--brand-*`, `--neutral-*`, `--radius-*`) with the new values; `--font-primary` and `--font-secondary` (Plex Sans), `--font-tertiary` and `--font-code` (Plex Mono), `--font-flap` (Bebas Neue).

- [ ] **Step 1: Write the `theme` checks.** On `/`: body background is `rgb(2, 2, 2)`; `--brand-solid-medium` is `#fe6a00`; `--radius-l` and `--radius-999` are 0; body font starts with IBM Plex Sans; button labels use IBM Plex Mono; no element's computed color is the old emerald.
- [ ] **Step 2: Run them.** Expected: fail.
- [ ] **Step 3: Set `style`** to `neutral`, `brand` and `accent` `custom`, `solid: 'color'`, `solidStyle: 'flat'`, `border: 'square'`. Fill the custom slots in `scheme.scss` and add `[data-border="square"]` to `border.scss`.
- [ ] **Step 4: Write `theme.scss`:** `#eee` text, orange links, near-black text on orange, 400-weight headings, uppercase spaced labels.
- [ ] **Step 5: Rewrite `globals.scss`:** 60 px grid, faint noise, selection, scrollbar, focus outline, reduced-motion rule. The old glow, gradient and green rules go, and so does `<Background>` in the layout.
- [ ] **Step 6: Run the checks.** Expected: pass. Commit.

### Task 2: Split current work from experiments

**Files:**
- Modify: `src/app/utils.ts`, `src/app/resources/{config,content}.js`, `src/app/resources/index.ts`, `src/app/components/RouteGuard.tsx`, `src/app/sitemap.ts`, `next.config.mjs`, `src/app/work/page.tsx`, `src/app/work/[slug]/page.tsx`
- Create: `src/app/experiments/page.tsx`, `src/app/experiments/[slug]/page.tsx`, `src/app/components/ProjectPage.tsx`, `src/app/work/projects/puestario.mdx`
- Move: seven files from `src/app/work/projects/` to `src/app/experiments/projects/` (`bearo`, `openclaws`, `bearcrawl`, `chimpanion`, `bearco-token`, `bearified-artifacts`, `design-system`)

**Interfaces:**
- Produces: `getProjects(section: 'work' | 'experiments'): Project[]`, sorted by `order`. `Project` is `{ slug, metadata, content, hasPage: boolean, href: string }`. `Metadata` gains `label: string`, `tags: string[]`, `link?: string`, `order: number`. A project file with no body has no page (`hasPage: false`) and its `href` is `link`; otherwise `href` is `/<section>/<slug>`.
- Produces: `<ProjectPage project section />` and `projectMetadata(section, slug)`, used by both `[slug]` pages.

- [ ] **Step 1: Write the `routes` checks.** `/experiments` answers 200 and links to seven projects; `/work` links to `/work/storefront` and `https://www.bearified.co/puestario` and nothing else; each old `/work/<slug>` answers 308 to `/experiments/<slug>`, which answers 200; `/work/puestario` answers 404; the sitemap lists `/experiments` and its seven pages and no moved `/work/` address.
- [ ] **Step 2: Run them.** Expected: fail.
- [ ] **Step 3: Build it** as the interfaces say, with permanent redirects in `next.config.mjs`.
- [ ] **Step 4: Run the checks.** Expected: pass. Commit.

### Task 3: bearified.co's pieces, the menu and the homepage

**Files:**
- Create in `src/app/components/`, each with an SCSS module: `SplitFlap.tsx`, `SectionHeader.tsx`, `ProjectCards.tsx`
- Modify: `src/app/components/Header.tsx`, `src/app/page.tsx`, `src/once-ui/icons.ts`, both list pages
- Delete: `src/app/components/ProjectCard.tsx` and its module, `src/app/work/components/Projects.tsx`

**Interfaces:**
- Consumes: `getProjects`.
- Produces: `<SplitFlap text label />`; `<SectionHeader index label title note as="h1" | "h2" />`; `<ProjectCards section />` (two large orange cards for `work`, a four-column grid with a wide first card for `experiments`); icons `experiments` and `bitmapChevron`.

- [ ] **Step 1: Write the `home` checks.** One `h1`, reading "One human. 10 agents. Building in public."; section order is Current work, 24/7 livestream, Experiments; Storefront comes before Puestario; the flip-board is named "Ale𝕏 Alaniz". At 320, 390, 768, 820, 1024, 1280 and 1440 px, every page is no wider than the screen and the menu fits. Every menu link has a name and the current one is marked. With reduced motion the board's letters do not change over two seconds; without it they change and then settle on the name.
- [ ] **Step 2: Run them.** Expected: fail.
- [ ] **Step 3: Build the pieces and the homepage.** Tiles flip every 80 ms and settle after `8 + 3 × position` flips. The name wraps to two rows on phones. Hovering replays it.
- [ ] **Step 4: Run the checks and compare with the approved mockup.** Commit.

### Task 4: Livestream frame

**Files:** Modify `src/app/components/Livestream.tsx` and `Livestream.module.scss`. Markup and styles only; the player logic stays as it is.

- [ ] **Step 1: Write the `stream` checks.** Offline, and with `/api/stream` failing: status reads Offline, and the pump.fun and token links are right. With a stand-in stream: the video plays; mute, quality, stats and fullscreen respond; the live badge and viewer count show. Copying the address says "Copied!".
- [ ] **Step 2: Run them on the current site.** Expected: pass. They guard what must not break.
- [ ] **Step 3: Restyle:** header bar with three squares, dotted panel with a square orange play button, details beside it (below it on phones).
- [ ] **Step 4: Run the checks.** Expected: pass. Commit.

### Task 5: Blog cards, newsletter, footer and share image

**Files:** Modify `src/app/blog/components/Posts.tsx` and its module, `src/app/blog/page.tsx`, `src/app/components/{Mailchimp,Footer}.tsx`, `src/app/about/page.tsx`, `src/app/og/route.tsx`.

- [ ] **Step 1: Write the `rest` checks.** Blog cards link to every post with number and date; the newsletter form keeps its address and field names; the share image answers 200.
- [ ] **Step 2: Build** bearified.co's update cards for posts, square panels for the rest, and near-black with orange for the share image.
- [ ] **Step 3: Run the checks.** Expected: pass. Commit.

### Task 6: Text

**Files:** Modify `src/app/resources/content.js` and the project files.

- [ ] **Step 1: Write the `text` checks.** Every page's visible text and metadata has none of "39", "Zero human", "5 live products", "B2B"; the About page has no org chart and no placeholder pictures.
- [ ] **Step 2: Rewrite** from facts bearified.co and the products' own sites state. BearCrawl is described as bearcrawl.ai describes it, an AI agent platform.
- [ ] **Step 3: Run the checks.** Expected: pass. Commit.

### Task 7: Notes for the next person, and the full check

**Files:** Modify `CLAUDE.md`, `README.md`.

- [ ] **Step 1: Update both** for the new theme, fonts, pages and how to add a project.
- [ ] **Step 2: Run** `npx tsc --noEmit`, `npm run build` and every check group. Expected: no errors, all pass.
- [ ] **Step 3: Look at every page** at desktop and phone size, then have a fresh reviewer read the whole branch. Commit fixes.
