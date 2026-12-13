# Ten Daily Puzzles Implementation Plan

> **For agentic workers:** Use the existing Collon static-app architecture and implement one tested slice at a time.

**Goal:** Add ten original, playable EN/TR daily games inspired by the supplied references, without copying their code, answers, artwork, or question content.

**Architecture:** `dist/index.html` owns the catalogue and lazy route mapping. A focused puzzle engine module provides deterministic UTC-day puzzles and validators; a renderer module owns interactions, local progress, language changes, and day rollover. Existing Collon typography, controls, light/dark tokens, and the compact daily directory remain the visual framework.

**Tech stack:** Vanilla JavaScript modules, CSS, localStorage, Node test runner, Vercel static deployment.

## Work units

1. **Reference contract and data:** Record each source’s mechanics and the Collon adaptation. The Britannica route is `/quiz/tightrope`; NYT Pips rules come from its official help page. Use existing Collon word lists and verified question translations where appropriate.
2. **Pure puzzle generators:** Test-first implementations for Mines, Word Ladder, Mini Sudoku, Number Merge, Word Weave, Patch Grid, Domino Logic, Chess Capture, Lawn Route, and Trivia Walk. Every generated board must be solvable and stable for the UTC date and language.
3. **Interactive surfaces:** Add keyboard and touch paths, result/failure states, undo/restart where relevant, day-keyed storage, language changes and midnight rollover. Preserve existing 20 games.
4. **Catalogue and design:** Add ten playable entries and bespoke art glyphs to the current Daily board; present 30 games with eight family filters visible at the top.
5. **Verification:** Run focused generator tests, `npm test`, `npm run build`, Impeccable audit, desktop/mobile Playwright checks in both languages and themes, then deploy and smoke-check production.

## Reference-to-game map

| Reference | Collon route | Distinct mechanic |
|---|---|---|
| minesweeper.online | `mines` | reveal/flag numbered mine grid |
| weavergame.org/tr | `ladder` | one-letter valid-word steps |
| minisudoku.games | `mini-sudoku` | 6×6 rows/columns/2×3 boxes |
| playsumbreak.com | `merge` | merge equal orthogonal neighbors into one tile |
| wafflegame.net | `weave` | swap letters to restore crossing words |
| patchesgame.com | `patches` | tile a grid with clue-matching rectangles |
| nytimes.com/games/pips | `domino` | place dominoes to satisfy region sums |
| takes.clevergoat.com | `captures` | capture-only chess until king remains |
| johalloran.dev/lawndle | `lawn` | mow grid and return to shed |
| britannica.com/quiz/tightrope | `trivia-walk` | nine verified questions, three mistakes allowed |
