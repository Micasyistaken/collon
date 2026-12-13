# Fifteen More Collon Daily Games Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add fifteen distinct, complete daily games inspired by the supplied references, in English and Turkish, using original code and permitted data while retaining the current Collon identity.

**Architecture:** Keep the existing five-game module intact. Implement three independent groups of five in separate browser modules, with scoped styles and tests. Extend the static daily catalog/router in `dist/index.html` to load the matching module on demand. The UTC date and local browser storage are the existing daily contract. External sites are research references only, never runtime dependencies or daily answer feeds.

**Tech Stack:** Existing static HTML/CSS/ES modules, Node test runner, Playwright CLI, Vercel static output. No new framework.

**Spec:** User request with fifteen URLs, prior approval of original daily data, `PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, and `docs/daily-games.md`.

## Global Constraints

- Visible product brand: Collon. Default language: English; Turkish optional. Preserve current light and dark tokens, typography, navigation, existing games and routes.
- Original puzzles, scoring, art and code. No scraping third-party daily feeds, photos, ratings, or proprietary puzzles; no third-party runtime calls.
- Source-backed numeric and history claims must retain verifiable provenance from approved `knowledge_items` or trusted original source records under the bot rules. Do not invent factual answers.
- Same UTC date yields the same puzzle for all users. Browser progress must survive reload. Locale switch must preserve progress for language-independent puzzles.
- Every game needs instructions, valid input, feedback, keyboard/touch route, win/loss state, and next-day reset. A preview card or placeholder is insufficient.
- Reduced motion must preserve usability; no forced motion on functional screens.

## Reference mapping and original Collon variants

| Reference | Collon working title | Required playable mechanic | Data/rights boundary |
|---|---|---|---|
| Scrandle | Food Faceoff | Compare a sequence of two dishes on a disclosed Collon metric | No crowd ratings or photos from Scrandle |
| Perceptle | Perception Five | Five visual estimation rounds: count, track, angle, rhythm, fraction | Own graphics/scoring; site terms forbid copying |
| Fermi | Estimate Three | Three numeric estimate questions with ratio/error feedback | Only sourced approved facts |
| Huedle | Gradient Order | Reorder swatches into a gradient with limited submissions | Generated gradients |
| Amountle | Count the Jar | Estimate moving object counts over timed rounds | Own rendered objects |
| Colorfle | Color Mix | Infer a target color from three palette sources in six tries | Generated colors, not their daily mix |
| Enclose | Fence the Field | Place limited barriers and enclose a moving target on a grid | Own board/art; no published puzzles |
| Zip | Number Path | Draw one orthogonal path through all cells and numbered checkpoints | Own board generator; supplied zipgame.org was unreachable |
| Tango | Sun & Moon | Fill binary grid under row/column counts and adjacent clues | Own uniquely solvable boards |
| Queens | Queen Regions | Place one queen per row, column and region without touching | Own regions/solutions |
| Hisorty | History Order | Sort six sourced events chronologically | Approved source-backed dates only |
| Reborder | Border Trace | Trace a missing boundary on open geographic geometry | Natural Earth/public domain only |
| FoodGuessr | Food Atlas | Guess dish origin from licensed image, plus supported subrounds | No FoodGuessr assets or selection |
| One Up | Number Segments | Fill separated row/column runs with 1..n | Own generator and solver |
| putt.day | Daily Putt | Aim and shoot through an original 2D course | Own physics/course/art |

## Ownership and file map

- Group A owns `dist/assets/daily-extra-a.js`, `dist/assets/daily-extra-a.css`, any A-only assets/data, and `test/daily-extra-a.test.js`.
- Group B owns `dist/assets/daily-extra-b.js`, `dist/assets/daily-extra-b.css`, any B-only assets/data, and `test/daily-extra-b.test.js`.
- Group C owns `dist/assets/daily-extra-c.js`, `dist/assets/daily-extra-c.css`, any C-only assets/data, and `test/daily-extra-c.test.js`.
- Primary agent owns catalog/router integration in `dist/index.html`, cross-group CSS if needed, docs, browser checks, build/deploy, and final audit. Group agents do not edit these shared files.
- Each module exports `mountGroupA/B/C(id, element)` returning a cleanup function (or a Promise resolving to one). It uses `window.collonI18n.current()` and listens for `collon:languagechange`, loads only local assets, and scopes all selectors to `element`.

## Tasks

### Task 1: Implement Group A (Scrandle–Amountle)

- [ ] Write tests for daily determinism, data rights/provenance, scoring, terminal states, locale and storage contract.
- [ ] Implement all five engines and scoped styles; run own test file.
- [ ] Review quality of each complete flow and provide exact game IDs, assets, test evidence.

### Task 2: Implement Group B (Colorfle–Queens)

- [ ] Write generator/solver tests for path, binary and queen puzzle validity and unique answer where applicable.
- [ ] Implement all five engines and scoped styles; run own test file.
- [ ] Review keyboard/touch and reduced-motion behavior; provide IDs and test evidence.

### Task 3: Implement Group C (Hisorty–Putt)

- [ ] Validate factual provenance and food photo licenses before using either in production.
- [ ] Write tests for generator/answer integrity and terminal states.
- [ ] Implement all five engines and scoped styles; run own test file; provide IDs, asset credits and evidence.

### Task 4: Integrate daily hub and localization

- [ ] Add exactly fifteen catalog entries to `DAILY_MODES` and route to group module by ID.
- [ ] Make the 20-game directory discoverable without a 20-item navigation dropdown or repetitive uniform grid; preserve four prior preview routes.
- [ ] Keep English and Turkish titles, descriptions, actions and dynamic copy consistent.
- [ ] Verify asset paths and recovery/error state.

### Task 5: Audit and verify

- [ ] Run `npm test`, `npm run build`, `git diff --check` and the existing five-game browser regression.
- [ ] Run new 15-game Playwright completion tests at desktop and mobile, EN/TR, dark/light, reload, UTC rollover, keyboard/touch, reduced motion and console checks.
- [ ] Run Impeccable audit and one bounded polish pass on the new daily surfaces.
- [ ] Deploy and smoke-test all twenty playable routes on production; record any narrow limitations honestly.

## Review Focus

1. A route must contain an actual playable puzzle, not a decorative card or instantly revealed answer.
2. Users must not lose a valid same-day result when switching languages or reloading.
3. A generated puzzle must have a valid solution and not accidentally expose the answer in visible labels or inaccessible controls.
4. Photo and factual content must have source/license records; a site reference is not a reusable data license.
5. A 20-game hub must remain navigable on mobile and via keyboard without an overlong menu.
