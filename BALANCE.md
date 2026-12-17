# MIDAS · Scenario checks under rules 2

[Rules](DESIGN.md) · [What the results mean](docs/Balance-Findings.md) · [Recorded runs](docs/balance/)

## Provisional targets

Lesson 24 · Standard 28 · Distinction 32

All additional victory tests still apply. The [trial set](scenarios.json) uses 12 of 10,752 possible generator inputs. Each has two [verified routes](docs/balance/MIDAS-routes.json) with different opening orders and different positions at turn 4. In this set 10 boards have a recorded Distinction route. An unverified medal can still be possible.

## Generated campaigns

A legal Standard route was verified for **10,752 of 10,752** inputs. See [the full result](docs/balance/MIDAS-certified.json). The 12 training fixtures serve a different purpose. The full check includes every seed, even when a particular strategy makes it easy.

Use `npm run deal -- 0` with any seed in range. The dealer checks the exact board and withholds the solution. A verified Distinction is sufficient evidence to offer it. A missing medal is inconclusive. A failed check never replaces a requested seed. Run `npm run audit` for the full catalogue.

Use `npm run alternatives` for fresh searches with restricted privileges, a four-district objective and the founder comparison.

Try [reading a rival](rival.html) with a fresh player. Keep the [paper key](READING.md) aside. Use `npm run reading` to regenerate both cases. The two motives are an experiment. Published scores use the usual rivals.

## Reproduce the checks

Use Node 20 or later with npm. No dependency installation is needed. Run from this repository’s root.

```sh
npm test
npm run balance
npm run balance -- --start=0 --count=5 --width=48 --json=docs/balance/MIDAS.json
npm run --silent stress > docs/balance/MIDAS-stress.json
npm run --silent transfer > docs/balance/MIDAS-transfer.json
npm run --silent validation > docs/balance/MIDAS-validation.json
npm run catalog
npm run report
npm test
```

Run `npm run patronage` for privilege removal, concession counts, the original calendars with repaired orders and the effect of changing a rival’s reply. Search tries each district as a potential concession. The repair favors the same district, signatory, building number, quantity and privilege, in that order. It never introduces a new privilege or inspects future outcomes.

## Search results

| Seed | Search | Wins | Structural lines | First orders | Checkpoint positions | Final positions |
|---|---|---:|---:|---:|---:|---:|
| 0 | pooled | 128 | 128 | 3 | 4 | 52 |
| 1 | pooled | 192 | 192 | 7 | 8 | 104 |
| 2 | pooled | 96 | 96 | 1 | 1 | 66 |
| 3 | pooled | 87 | 87 | 7 | 7 | 72 |
| 4 | pooled | 73 | 73 | 1 | 1 | 31 |

The pooled beam keeps up to 48 states per pass and reserves some space for different starts. It merges equivalent positions and counts one final outcome per retained prefix and final position. It replays every reported victory. Structural lines ignore priority suffixes. If a pooled search misses every win, the report shows the first successful opening-specific retry alone. All these counts are lower bounds. A search miss leaves the board unresolved.

## Can a plan travel?

Choose a script on seeds 0–47 from the reference and comparison pool and try up to four single-order improvements. The strict script on 480 other boards produced **25 wins**, 90 losses and 365 illegal continuations. The transfer command evaluates the whole comparison pool and all three targets. Looking for the best script after scoring that pool is exploratory.

Each run uses the same deterministic shuffle of the remaining seeds, skipping the first block of 480 and evaluating the next 480. These are held out from script selection. Generator tuning used repeated comparisons. This is a development benchmark. Pass `-- --full` to stress or transfer to include every seed outside training. Large catalogs can be expensive.

Independent searches verified wins on 24 of the first 24 evaluation boards. On those boards the repaired plan produced 3 wins, 21 losses and 0 illegal continuations. The [independent lines](docs/balance/MIDAS-validation.json) let a reviewer replay an alternative when a script fails. The full catalogue audit above checks existence separately.

## First play

Try the rescue and concession decisions in [the offline trial](playtest.html). Regenerate it and the paper cards with `npm run cards`. Save responses after four predictions. Use `npm run results -- session1.json session2.json` with one export per session to summarize accuracy, errors at confidence 4–5, median seconds and card inspections. Keep personal responses outside this repository.

## Reading the results

Read from the right. UA31 adds one layer to A3 for U. A leading B, F or N buys a privilege. Support keeps the top name. A dash passes. The base goal increases by 6, 3 or 2 respectively for each privilege taken.

These are machine trials. Keep the keys and winning routes away from participants. The archived five-game PDF predates these rules.

## Maintaining the tools

Each checkout runs offline. Tests check the shared modules against [their pinned hashes](tools/balance/kit-lock.json). The source for the common search and report code lives in MIDAS. ARGUS maintains the matched opening and rival probes. Local rules and findings remain game-specific. With the five sibling checkouts present, `npm run kit` compares shared files and locks. Edit the source named in the lock, review local differences, then use `npm run kit -- --write` here to distribute only the listed modules and refresh hashes.
