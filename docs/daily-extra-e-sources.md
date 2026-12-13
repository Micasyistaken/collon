# Collon daily games: inspiration and data

The ten games below are original Collon implementations. The linked sites were used to understand publicly described play patterns. Their source code, daily solutions, question text, images, names, and trademarks are not included in Collon.

| Collon game | Mechanics reference | Collon adaptation |
| --- | --- | --- |
| Daily Pairs | [Daily Orbs](https://dailyorbs.com/) | Original arithmetic pairing bank |
| Daily Roll | [RNGdle](https://www.rngdle.com/) | Private one-roll-per-day number; no leaderboard claim |
| Word Trail | [Wend](https://www.playwendgame.com/) | Original EN/TR word paths and grid |
| Node Canvas | [Nodes](https://www.nodes-game.com/) | Original eight-face geometric canvas |
| Planet Scale | [Magnitudle](https://magnitudle.com/size-it-up) | Equatorial planet diameter comparisons using [NASA’s Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) |
| District Map | [Gerrymandle](https://gerrymandle.com/) | Fictional voter board and original district puzzle |
| Clue Reveal | [Britannica Revealed](https://www.britannica.com/games/revealed) | Progressive reveal of Collon's own verified, sourced questions |
| Animal Tree | [Metazooa](https://metazooa.com/) | Curated species and taxonomy, with [GBIF species lookup](https://www.gbif.org/species/search) for each answer |
| Morse Word | [Morsle](https://morsle.fun/) | Original EN/TR word bank and Web Audio Morse playback |
| Daily Mystery | [Murdle](https://murdle.com/) | Fictional three-person logic case and original solver |

All puzzles are keyed to the UTC date and persist locally on the current device. Language-specific word and story puzzles retain separate EN/TR progress; other puzzles share progress between languages. There is no synchronization or competitive leaderboard for these ten games.

Animal Tree v1 uses a selected, relabelled subset of the [GBIF Secretariat Backbone Taxonomy](https://doi.org/10.15468/39omei), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Species IDs link to GBIF. Snapshot 2026-12-12 UTC. Collon EN/TR labels are editorial. Of 63 proposed additions, 55 passed the species and classification filters. The import uses an isolated KnowledgeService transaction with the synced category, leaving production data untouched. Run `node scripts/daily-fauna.mjs` to validate the local edition. A fresh `--fetch` requires a new output version.
