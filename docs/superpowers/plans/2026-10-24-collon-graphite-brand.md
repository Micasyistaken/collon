# Collon Graphite Brand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the supplied Graphite Black × Warm Beige identity across the existing Collon UI without changing gameplay, data, routes, or imagery.

**Architecture:** Keep the vanilla HTML/JS application and its existing brand CSS layer. Define palette primitives and dark/light semantic tokens in `dist/assets/collon.css`, map existing component aliases to them, then replace remaining UI-specific legacy color literals in the same layer and a few generated inline styles. Preserve the existing SVG logo artwork; no replacement logo asset was supplied.

**Tech Stack:** Static HTML, CSS variables, vanilla JS, Node test runner, Vercel static deployment.

**Spec:** User-supplied “COL LON — Complete Brand Identity & UI Design System Integration” attachment, 2026-10-24.

## Global Constraints

- Dark default: background `#252625`, surface `#353633`, primary `#D0C2AD`, text `#E8DCC9`.
- Light: background `#F6F1E8`, surface `#FFFFFF`, primary `#252625`, text `#252625`.
- Premium bronze `#AF8961`, success sage `#93A18A`, warning terracotta `#B6765F`, information dusty blue `#8798A0`.
- Do not alter routes, API, authentication, credits, purchases, question data, game logic, illustrations, or existing SVG logo geometry.
- Preserve desktop and mobile layouts, keyboard focus, reduced motion, and readable contrast.

## Review Focus

- Dark and light text/placeholder contrast on card, button, and input surfaces.
- Inline store promo colors must not escape the new token palette while product art retains its own colors.
- Deep routes and modal states must inherit the same brand tokens as home.
- Existing local uncommitted question-pool changes must stay untouched.
- Very narrow mobile widths must not gain horizontal overflow from visual overrides.

---

### Task 1: Token contract and brand documentation

**Files:** `dist/assets/collon.css`, `DESIGN.md`, `test/collon-color.test.js`.

- [ ] Add failing tests for exact dark/light tokens and core contrast.
- [ ] Run targeted tests and confirm expected failure.
- [ ] Replace old indigo semantic tokens and align DESIGN.md.
- [ ] Run targeted tests and confirm pass.

### Task 2: Shared components and store

**Files:** `dist/assets/collon.css`, `dist/index.html`, `test/collon-color.test.js`.

- [ ] Add failing tests for store premium/success roles and no legacy brand accents.
- [ ] Run targeted tests and confirm expected failure.
- [ ] Apply card, button, form, nav, modal, store, and inline promo color roles.
- [ ] Run targeted tests and confirm pass.

### Task 3: All-route audit and verification

**Files:** only visual files above and focused tests if issues are found.

- [ ] Run `npm test`, `npm run validate`, and `npm run build`.
- [ ] Browser-check home, store hair, category, quiz, modes, daily, profile, leaderboard, missions in dark/light and desktop/mobile.
- [ ] Run Impeccable detector and bounded visual polish; re-run checks.
- [ ] Review diff to ensure no data or gameplay changes.
