# MIDAS · Scenario generation and balance

[Current mechanics](DESIGN.md) · [Five-game findings](docs/Balance-Findings.md) · [Recorded results](docs/balance/)

## What changes between runs

Within each district’s four-period block, assign two moves apiece to the rival sponsors using four schedules. Vary district B between three equal heights and each permutation of 3, 4 and 5. Preserve the total number of layers and the deadlines.

The proposed first catalog has 1,792 distinct input configurations. Seed 0 is the original reference board. Keep the selected configuration, rules version and seed in the save. Show the whole schedule from turn one. Every action and reply thereafter is deterministic.

## Before committing to interface work

The first search missed known wins by chasing immediate completions. Four search passes now favor sacrificing A, B, C or D in turn. A pass can still complete its designated district. Check whether paths differ in exposure, displaced sponsor and privilege use. A script that becomes unaffordable is weak evidence of strategic variety.

Keep the current thresholds for this comparison. An automatically found win demonstrates feasibility. For a release candidate, inspect two or more substantially different early decisions, assess recovery after a poor order, and look for a fixed script that trivializes many seeds. A failed search requires more investigation. The developer records include solutions and should stay outside the playable build.

## Run locally

Use Node 20 or newer with npm. No dependency installation is needed.

```sh
npm test
npm run balance -- --start=0 --count=5 --width=48 --json=sample.json
npm run transfer
npm run stress
```

Each search uses four passes of the requested width. A heuristic that pursues every district can miss the strategy of conceding one.

The default balance run uses a bounded forward search. It keeps high-ranked states plus a sample of alternative first orders. It deduplicates positions at each depth and checks each surviving winning route by replay. It counts a single representative for identical last-step outcomes from a given prefix. It can miss wins. The same prefix can lead to several successes.

| Seed | Wins found | Positions at turn 4 on winning routes | Final states | First orders |
|---|---:|---:|---:|---:|
| 0 | 344 | 7 | 153 | 5 |
| 1 | 71 | 5 | 57 | 5 |
| 2 | 433 | 13 | 212 | 11 |
| 3 | 275 | 14 | 170 | 11 |
| 4 | 231 | 13 | 158 | 10 |

`npm run transfer` tests the reference scripts and selected examples across the entire catalog. `npm run stress` searches for a single reusable script. That script won 623/1,744 (35.7%) on layouts outside its first 48 training seeds. Failed and illegal scripts stay in the denominator. These statistics describe this generator and this search.

## Replay notation

Read an order from the right. UA31 adds one layer to A3 with U as owner. The first optional letter adopts B, F or N. A dash passes. The actor is always U. Support is encoded using the retained name. The threshold starts at 24 and increases by each privilege price.

## Scope

The model reproduces the rules required to test wins. It omits presentation, persistence and historical detail that cannot influence play. It validates player input through the replay path. Use `orders` before calling the lower-level `step` directly. Keep the provisional rule examples in developer tests.
