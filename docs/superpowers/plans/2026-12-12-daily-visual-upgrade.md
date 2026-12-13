# Daily game visual upgrade implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make all 41 playable Collon daily games more visually distinctive and engaging while preserving their existing rules, answer logic, daily seeds, and retry behavior.

**Architecture:** Three read-only agents compare the original games with Collon in parallel. Apply one scoped visual layer keyed by existing `data-mini-game` identifiers so the game engines and data stay stable. Make focused markup changes only where a CSS-only treatment cannot communicate the game state. Verify all routes and representative win/loss interactions after the visual pass.

**Tech Stack:** Static HTML, CSS, ES modules, Playwright CLI, Node test runner.

**Spec:** Current user request; `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`.

## Global constraints

- Keep EN default and TR option, dark/light themes, Collon wordmark and Manrope UI.
- Preserve 41 game IDs, existing daily generation, scoring, answers, retry and UTC rollover.
- Do not copy proprietary images, code or daily answers from original sites.
- Keep touch targets, focus states and reduced-motion support.

## Review focus

- A shared visual layer must not flatten distinct games into one generic card.
- Accent colors need contrast in both themes and cannot replace state text.
- CSS must not block pointer input on grids, maps, sliders or forms.
- Long TR labels and 320px mobile layouts must fit.
- Browser and engine results must stay unchanged after styling.

## Tasks

- [x] Inventory reference observations for core, A/B, C/D and E/F games; document useful transferable visual patterns and reject copyrighted/technical copying.
- [x] Build a visual language for daily play: family-level color accents, deliberate board surfaces and more legible state/progress hierarchy, using `data-mini-game` selectors.
- [x] Give each game family and important individual games a distinct board treatment, especially word, map, color, grid, history, food, mystery and numeric games.
- [x] Restore any reference gameplay presentation changed inadvertently during the prior hardening pass where it affects the original practical technique.
- [x] Run automated tests and validators, inspect representative desktop/mobile light/dark screenshots, repair findings, then run a 41-route browser smoke with retry and console checks.
- [x] Publish only after local verification and confirm live assets/routes.

## Completion evidence

- Reference observations: the three delegated family audits identified visual cues from original games; the implementation uses original Collon CSS and existing licensed assets.
- `npm test`: 118 passing. `npm run build`: static, category, visual and English-content validation pass.
- Playwright: all 41 routes load and retry in EN desktop dark; all 41 load at 320px in TR light with no overflow or page errors. Fifteen representative games reach a terminal state without page errors.
- Production deployment: `https://collon.vercel.app`; live visual asset and five representative routes verified with no page errors.
