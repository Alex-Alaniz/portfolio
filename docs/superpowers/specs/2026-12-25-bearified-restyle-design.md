# Match the portfolio to bearified.co

Approved by the site owner on 2026-12-25, with Puestario linked directly.

## Why

The portfolio and bearified.co look like two different companies. The portfolio
is also out of date: it leads with older projects and says the company runs 39
agents. bearified.co says one human and 10 agents, and the work happening now is
Storefront and Puestario.

## Goals

- The portfolio shares bearified.co's colors, type and components.
- Storefront and Puestario lead the homepage and are the only projects on Work.
- Every other project, current or past, lives on a new Experiments page.
- The text says what bearified.co says.
- Once UI stays as the component library.

## Not goals

- No Tailwind, GSAP or framer-motion, and none of bearified.co's sound effects,
  custom cursor or statistics panels.
- No change to the blog posts, the gallery photos, the newsletter sign-up or how
  the livestream player works.
- No change to bearified.co.

## Constraints

- Next.js 14 and React 18, with Once UI kept in `src/once-ui`.
- This repository is public, so it only holds what bearified.co already shows
  publicly.
- Old project links must keep working.
- Everything works from 320 px wide, and animation stops for visitors who ask
  for reduced motion.

## Approaches

1. **Recolor Once UI through its own theme settings, and rebuild bearified.co's
   pieces in SCSS modules (picked).** Every existing page picks up the new look
   at once, and there is nothing new to install.
2. **Add Tailwind and paste bearified.co's components in.** Closest to the
   original code, but its reset clashes with Once UI and its components need
   newer versions of React and Next.js.
3. **Only switch Once UI's built-in options.** The smallest change, but none of
   them match bearified.co's colors, and none give square corners.

## What was decided

**Look.** Near-black background with a faint grid, gray text, square corners.
Orange (`#fe6a00`) is the only accent, so the green goes. IBM Plex Sans and IBM
Plex Mono throughout. The owner's name appears in flip-board letters (Bebas
Neue) at the top of the homepage. Secondary text is a little lighter than on
bearified.co so it stays readable.

**Homepage, in order.** Name, headline, introduction and two buttons (About me,
$BEARCO token); Current work; 24/7 livestream; Experiments; blog; newsletter.

**Work.** Storefront and Puestario only.

- Puestario links straight to `https://www.bearified.co/puestario`. Visitors
  reach its sign-in page until it opens, and the owner accepted that.
- Storefront is described as it is on bearified.co: a connected Open / Closed
  window sign with companion iOS apps.

**Experiments.** A new page in the menu with Bearo, OpenClaws, BearCrawl,
Chimpanion, $BEARCO, Bearified Artifacts and the design system.

**Text.** The headline is "One human. 10 agents. Building in public." Claims of
39 agents, zero human employees and five live products go everywhere they
appear.

**Pictures.** The placeholder project covers go, because bearified.co's cards
use none. The org chart on the About page comes down because it shows 39 agents.

**Staying.** The livestream with all its controls, the $BEARCO button, the blog,
the gallery and the newsletter.

## Left to the builder

- How the theme is expressed in Once UI's settings.
- Where the experiments live and how old links reach them.
- Card and section markup, and how the flip-board is animated.
- Exact wording beyond what is quoted here, kept to facts bearified.co states.
