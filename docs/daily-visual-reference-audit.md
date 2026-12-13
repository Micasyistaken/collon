# Daily game reference audit — 2026-12-12

The source games informed interaction hierarchy and visual cues. Collon keeps its own puzzle data, date seeds, scoring, artwork and code. Some source pages expose only a public landing screen or block automated inspection; those entries use the visible rules and existing Collon mechanic rather than an assumed hidden implementation.

| Collon game | Reference | Visual cue applied in Collon |
|---|---|---|
| chain | [Chainle](https://chainle.io/) | Linked word clues gain a connected, tile-like reading rhythm. |
| map | [MapTap](https://maptap.gg/) | Map becomes the dominant play surface. |
| globe | [Globle](https://globle-game.com/) | Geographic surface is emphasized; hints remain readable. |
| flag | [Flagle](https://www.flagle.io/) | Real flag art has a clean, prominent frame. |
| five | [Wordle](https://www.nytimes.com/games/wordle/index.html) | Letter tiles and keyboard remain the central hierarchy. |
| food-duel | [Scrandle](https://scrandle.com/) | Two food choices read as a visual comparison. |
| perception | [Perceptle](https://perceptle.io/how-to-play/) | Visual tasks expand; numeric angle and split targets stay visible as in the reference. |
| estimate | [Fermi](https://fermi.gg/) | Large numeric question and input dominate the round. |
| gradient | [Huedle](https://huedle.app/) | Gradient is the main visual instead of a small swatch. |
| jar | [Amountle](https://amountle.dev/) | Jar contents receive more physical depth and varied shapes. |
| mix | [Colorfle](https://colorfle.com/) | Target color and ingredients get larger color fields. |
| enclose | [Enclose](https://enclose.horse/) | Grass, water and horse cells gain a distinct pasture board. |
| path | [Zip](https://zipgame.org/) | Numbered path board is given more visual focus. |
| tango | [Tango](https://tangounlimited.com/) | Sun and moon states are easier to distinguish. |
| queens | [Queens](https://www.playqueensgame.com/how-to-play) | Regions use individual hues, keeping the grid legible. |
| history | [Hisorty](https://hisorty.app/) | Events read as a chronological timeline. |
| border | [Reborder](https://reborder.app/) | The map drawing surface gets a clearer frame. |
| food-atlas | [FoodGuessr](https://foodguessr.com/) | Licensed food photography is enlarged above the fold. |
| one-up | [One Up](https://oneuppuzzle.com/) | Number grid receives a deliberate board boundary. |
| putt | [Putt](https://putt.day/) | Course grass gains depth while aim controls retain their behavior. |
| mines | [Minesweeper](https://minesweeper.online/) | Closed, open and flagged cells feel more tactile. |
| ladder | [Weaver](https://weavergame.org/tr) | Word steps become a vertical, visibly connected sequence. |
| mini-sudoku | [Mini Sudoku](https://www.minisudoku.games/) | Subgrid boundaries and active cell contrast are stronger. |
| merge | [Sum Break](https://www.playsumbreak.com/) | Tile values have graduated color weight. |
| weave | [Waffle](https://wafflegame.net/) | Letter board is framed as the primary interaction. |
| patches | [Patches](https://www.patchesgame.com/) | Patch clues and grid read as a single puzzle board. |
| domino | [Pips](https://www.nytimes.com/games/pips) | Domino board and totals are grouped visually. |
| captures | [Takes](https://takes.clevergoat.com/) | Chessboard alternation is more apparent. |
| lawn | [Lawndle](https://johalloran.dev/lawndle/) | Turf and pond squares are more distinct. |
| trivia-walk | [Tightrope](https://www.britannica.com/games/tightrope) | Question path and progress have stronger hierarchy. |
| orbs | [Daily Orbs](https://dailyorbs.com/) | Matching options gain lively, readable states. |
| rng | [RNGdle](https://www.rngdle.com/) | The daily number becomes the visual focus. |
| wend | [Wend](https://www.playwendgame.com/) | Letter path gains a clearly bounded board. |
| nodes | [Nodes](https://www.nodes-game.com/) | Drawing canvas becomes the prominent surface. |
| magnitude | [Magnitudle](https://magnitudle.com/) | Reference and guessed planets share a measured baseline. |
| districts | [Gerrymandle](https://gerrymandle.com/) | Assigned districts get distinct region hues. |
| revealed | [Revealed](https://www.britannica.com/games/revealed) | Progressive clue text is framed as the main event. |
| animals | [Metazooa](https://metazooa.com/) | Guess history reads as a taxonomy sequence. |
| morse | [Morsle](https://morsle.fun/) | Revealed Morse code has a focused, spaced display. |
| mystery | [Murdle](https://murdle.com/) | Clues read as a numbered case dossier. |
| moreless | [More/Less](https://lessgames.com/moreless) | Planet comparison now has large portraits and a clear VS axis. |

The visual layer is `dist/assets/daily-visual-upgrade.css`. Distinct accents apply to the game play surfaces in both themes while global navigation, type and buttons remain in the Collon system. Photographs and official flags are retained. No source game's daily answer feed, code or proprietary art is requested at runtime.
