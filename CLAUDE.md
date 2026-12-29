# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio for Ale𝕏 Alaniz / BearifiedCo — a software company run by one human and 10 AI agents. Built with Next.js 16 and Once UI (kept in `src/once-ui`), recolored to match bearified.co. The $BEARCO token and its pump.fun livestream are an experiment: only the Experiments pages mention them.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

`npm run build` lints first: an ESLint error stops the build, and with it a deploy. Warnings don't. The rules are in `eslint.config.mjs`. `eslint-config-next` has the same version as `next`. Three of its plugins don't list ESLint 10 yet, so `overrides` in `package.json` lets them use it.

Next.js changes a lot between versions. The guides for the installed one are in `node_modules/next/dist/docs/`. `npm run dev` also writes an `AGENTS.md` with a note about that for AI assistants; git ignores it.

`browserslist` in `package.json` names the oldest browsers that the scripts are built for, the same ones as with Next.js 14. Without it, Next.js 16 leaves out Safari before 16.4, and with it older iPhones: there the pages would show, but their scripts wouldn't run.

## Architecture

### Content Management

All site content is in `src/app/resources/`:
- **config.js** - Routes, Once UI theme settings
- **content.js** - Personal info, social links, page content
- **index.ts** - Re-exports for easy importing
- **bearco.js** - The $BEARCO experiment: the token's address and links, and the stream panel's texts. index.ts leaves it out: the panel runs in the browser and imports this file, and through index.ts it would take every page's texts along

### Content Pages

MDX files for dynamic content. The folder decides the page:
- Blog posts: `src/app/blog/posts/*.mdx`
- Current work: `src/app/work/projects/*.mdx` (homepage and `/work`)
- All other projects: `src/app/experiments/projects/*.mdx` (homepage and `/experiments`)

A project's header needs `title`, `summary`, `label` and `order` (lowest first); `tags` and `link` are optional. A project with text below its header gets a page of its own, and needs `publishedAt` too. One with only a header (like Puestario) has no page: its card opens `link`, which it then must have.

To move a project from Work to Experiments, move its file and add it to `movedProjects` in `next.config.mjs`, so links to its old address keep working. `movedPosts` there does the same for a blog post whose text went into a project's page.

### Key Components

- **SplitFlap** (`src/app/components/SplitFlap.tsx`) - flip-board name on the homepage
- **ProjectCards** (`src/app/components/ProjectCards.tsx`) and **Posts** (`src/app/blog/components/Posts.tsx`) - project and blog cards
- **SectionHeader** (`src/app/components/SectionHeader.tsx`) - label, title and note above a section
- **ProjectListPage** / **ProjectPage** (`src/app/components/`) - shared by the Work and Experiments pages
- **RouteGuard** (`src/app/components/RouteGuard.tsx`) - every page wraps its content in it, so that `routes` (a page set to `false` is a 404) and `protectedRoutes` (a page that asks for a password) in config.js apply to it: see "Locked and switched-off pages" below. It has to stay in the pages: in the layout it could only cover a page up, not keep it from being sent. `generateMetadata` asks its `isOpen` first, because a title and a summary are content too; it has to `await` the answer, or every page counts as open
- **Livestream** (`src/app/components/Livestream.tsx`) - pump.fun stream panel with token info, on the $BEARCO experiment's page. A project's or a post's text shows it with `<Livestream />`, laid out as on a phone, because a column of text is that narrow. The panel and its video player are half of all the script a page would load, so only a page that shows the panel fetches them: `LivestreamInText.tsx` does that, and `Livestream` is not in `components/index.ts`, which the layout imports. It asks `/api/stream` every 30 seconds and says live, off air, or that it couldn't find out. It plays Livepeer's video if that is set up (`.env.example`), or else pump.fun's own. That one only plays in browsers with a player of their own for it, such as Safari and new versions of Chrome, because pump.fun keeps other sites' scripts, such as hls.js, from reading it. Where no video plays, the picture links to pump.fun
- **`/api/stream`** (`src/app/api/stream/route.ts`) - asks pump.fun who is live, and works out what $BEARCO is worth from its pool on the Solana blockchain and Coinbase's SOL price. pump.fun has no official API for this and has closed addresses before. If the panel says "Status unknown", the server's log says why

### Locked and switched-off pages

`routes` and `protectedRoutes` in config.js switch a page off or make it ask for a password. No page is switched off or locked at the moment. The rules are in `src/app/access.ts`:

- A section's entry covers its pages, and a page's own entry wins: under `protectedRoutes`, `'/blog': true` with `'/blog/a-post': false` locks every post but that one. A project without a page of its own goes by `/work/<file name>` or `/experiments/<file name>` too
- Under a locked section, an address that has no page asks for the password like one that has, so nobody without the password can find out which pages the section has. With the password such an address is a 404. That is how a build answers; `next dev` answers 404 right away
- The password is `PAGE_PASSWORD`, a variable that only the server reads (`.env.example`). The owner sets it in Vercel's settings. It must never be in the repository, which is public. While it is missing, locked pages stay closed for everyone, and the server's log says so
- The right password gets a pass in a cookie: the moment it ends, an hour later, signed with the password. The server checks it on every visit. A new password ends every pass. Nothing limits how often someone can guess, so the password has to be long
- A page that is switched off or locked gets no card, no entry in the lists' data for search engines and no line in the sitemap. So a list takes its projects and posts from `projectsOn` and `postsOn` in `src/app/utils.ts`, not from `getProjects` and `getPosts`, which give everything. config.js alone decides that, not the visitor's cookie: reading the cookie would stop the homepage and the lists from being static. A locked page does list locked ones, because its readers have the password. The menu keeps a locked section, and its link leads to the password form
- A page can be open while its section's list page is switched off or locked. The homepage then shows its card under the section's name alone ("Blog"), without the kicker, title and note that head the list page
- Until the password is given, a locked page's address shows the password form under the site's own title, and tells search engines not to list it: `generateMetadata` returns `closedMetadata` for a page that isn't open
- A file that starts with `"use client"` must not import `src/app/resources`: every visitor can load its script, with everything it imports. The page hands such a component what it shows, as the layout does for `Header`
- A page hands the component inside its `RouteGuard` nothing but the address (the slug), and that component looks the content up itself, as `ProjectPage` does. What a page hands over is part of the page's data even while the guard shows the password form in its place, and `next dev` sends that data to the browser
- What none of this hides: the source of a locked page, because the repository is public; files in `public/`, which open by their address; a sentence written by hand that names the page elsewhere, such as the homepage's intro in content.js; the redirects in `next.config.mjs`, which send a moved page's old address to its new one whatever config.js says; and that a switched-off page exists, because its 404 is a stored one and looks different from the 404 of an address that never had a page

### Theming

Near-black, gray text, square corners, and orange as the only accent:
- **src/once-ui/tokens/scheme.scss** - the colors (Once UI's "custom" palette)
- **config.js** `style` object - turns that palette on; always dark
- **src/app/theme.scss** - fonts, weights and the few colors Once UI has no setting for
- **src/app/globals.scss** - page background grid, selection, scrollbar, focus, reduced motion

Use the Once UI variables (`--brand-solid-medium`, `--neutral-border-medium`...) instead of new colors. The share image (`src/app/og/route.tsx`) can't read them, so it repeats a few.

### Fonts

The same fonts as bearified.co (no generic Inter/Roboto):
- **IBM Plex Sans**: headings and body text
- **IBM Plex Mono**: labels, buttons and code
- **Bebas Neue**: the flip-board only
- None of them has the "𝕏" in the owner's name. `public/fonts/NotoSansMath-X.ttf` holds just that character.

### $BEARCO

An experiment. The rest of the site doesn't mention the token, pump.fun or the stream: no link in the footer or among the social icons, no panel on the homepage.

Token address: `FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump`
- Its card is in the Experiments lists, on the homepage and on `/experiments`
- Its page (`src/app/experiments/projects/bearco-token.mdx`) has the stream panel and the blog post that announced it
- The token's address and links are in `src/app/resources/bearco.js`
