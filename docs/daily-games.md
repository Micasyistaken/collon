# Collon daily games

## More or Less

`#/gunluk/moreless` is an original bilingual daily comparison game inspired by the [More/Less reference](https://lessgames.com/moreless). It does not load or copy that site's answers, code, artwork, or statistics. Ten comparisons are chosen deterministically for each UTC day from planet diameters and distances from the Sun in the [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). The answer screen links to the source. Progress is stored locally under `collon-daily-moreless-v1:*`; the common daily retry control restarts the same day's set.

The Daily directory contains original games built for Collon. The first five live at `#/gunluk/chain`, `map`, `globe`, `flag`, and `five`; fifteen more routes are listed below, followed by later additions. Their mechanics were researched from the sites supplied by the user, but Collon does not load those sites' daily answers, copy their code, or use their branding. MapTap's [terms](https://maptap.gg/terms) expressly prohibit scraping and reverse engineering. No reusable official daily feed was verified for the other four original references.

## Fifteen additional games

| Reference | Collon route | Original Collon implementation and content |
|---|---|---|
| [Scrandle](https://scrandle.com/) | `food-duel` | Compare ingredient counts from Collon's disclosed editorial recipes; no crowd ratings or Scrandle photographs. |
| [Perceptle](https://perceptle.io/how-to-play/) | `perception` | Five original count, tracking, angle, tempo and split challenges. [Terms](https://perceptle.io/terms/) are respected. |
| [Fermi](https://fermi.gg/) | `estimate` | Three numeric estimates based on active approved historical facts with source links. |
| [Huedle](https://huedle.app/) | `gradient` | Restore a deterministic generated color gradient. |
| [Amountle](https://amountle.dev/) | `jar` | Five timed count challenges with Collon rendered objects. |
| [Colorfle](https://colorfle.com/) | `mix` | Infer three original color sources from a generated blend. |
| [Enclose](https://enclose.horse/) | `enclose` | Fence an original grid with a wall budget and flood fill scoring; no published puzzles or code. [Terms](https://enclose.horse/terms). |
| [Zip](https://zipgame.org/) | `path` | Complete an original orthogonal path with numbered checkpoints; the supplied domain was unreachable during research. |
| [Tango](https://tangounlimited.com/) | `tango` | Solve a generated binary grid with equal counts and relation clues. |
| [Queens](https://www.playqueensgame.com/how-to-play) | `queens` | Solve original uniquely generated row, column and region boards. |
| [Hisorty](https://hisorty.app/) | `history` | Order six approved source-backed historical events. |
| [Reborder](https://reborder.app/) | `border` | Trace a border from [Natural Earth public-domain geometry](https://www.naturalearthdata.com/about/terms-of-use/). |
| [FoodGuessr](https://foodguessr.com/) | `food-atlas` | Three cuisine and dish rounds with separately verified CC0 images; no FoodGuessr data or code. [Terms](https://www.foodguessr.com/terms-of-service). |
| [One Up](https://oneuppuzzle.com/) | `one-up` | Generated, uniquely solvable numbered row and column segments; the [creator's rules](https://www.gathering4gardner.org/g4g16gift/KurchanRodolfo-GiftExchange-OneUp-G16-048-1.pdf) informed the mechanic. |
| [Putt](https://putt.day/) | `putt` | Original 2D physics course, aim controls and at most eight strokes; no Putt code or course data. |

All fifteen use local ES modules in `dist/assets/daily-extra-a.js`, `daily-extra-b.js` and `daily-extra-c.js`. Puzzle seeds use the UTC date and same-day progress is stored locally in the browser. The reset is 00:00 UTC. English is the default, Turkish is selectable, and switching language preserves language-independent progress. These games do not currently synchronize results between devices or feed the leaderboard. The historic-event bank is exported only from approved questions with their knowledge item and source URL; `dist/assets/daily-extra-c-history.json` contains that provenance. Food photo metadata, CC0 licenses, creators, original Commons URLs and cuisine references are recorded per image in `dist/assets/daily-extra-c-food.json`; the files are self-hosted under `dist/assets/daily-extra-c-food/`. [Commons reuse guidance](https://commons.wikimedia.org/wiki/Commons:Reuse) applies. The browser never requests a referenced game site at runtime.

## Daily data and rights

- Country geometry and label locations: [Natural Earth 1:110m admin-0 countries](https://www.naturalearthdata.com/about/terms-of-use/), public domain. The one-time fetch/filter script is `scripts/prepare-daily-world.mjs`; the checked-in output is `dist/assets/daily-world.json`.
- Flag artwork: [flag-icons](https://github.com/lipis/flag-icons), MIT, copied locally by `npm run daily:assets`. License: `dist/assets/daily-flags/LICENSE`.
- English allowed guesses: [word-list](https://github.com/sindresorhus/word-list), MIT. Turkish allowed guesses: [turkish-wordlist](https://github.com/csariyildiz/turkish-wordlist), MIT. Filtered five-letter forms are in `dist/assets/daily-allowed-words.json`. License copies are in `dist/assets/daily-licenses/`.
- Daily answer banks and word-chain clue pairs in `dist/assets/daily-words.js` are Collon editorial content. They contain no third-party game's daily answer schedule.

Games use the UTC date as a common daily key. Country targets are shared across languages, while word games use separate English and Turkish content. Progress is saved in this browser under `collon-daily-v2:*` keys. It is not synchronized across devices or used for competitive ranking. The Natural Earth source is pinned to a revision and the country order is stable. Bump the storage key version if the target data changes. The current word answer banks have 90 English and 103 Turkish entries; they must be extended before those cycles repeat. The Word Chain clue banks are smaller and are an initial editorial set; some clues recur before the answer banks cycle.

`daily-core.js` owns selection, five-letter grading, distance and direction math. `daily-games.js` owns rendering and local progress. There is no runtime request to any of the five reference sites. A static map/dictionary fetch is served by Collon itself. New content must be reviewed for language quality and geographic accuracy before expanding the banks.
