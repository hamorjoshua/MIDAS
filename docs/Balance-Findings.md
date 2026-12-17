# MIDAS · What is a rival’s signature worth?

## What if C must open?

The ordinary dealer tries conceding C first. To separate that preference from what the rules allow, `npm run concessions` starts a fresh width-16 search for each specified concession on the same 480 evaluation seeds. The search checks the completion count after every deadline and verifies the exact missed district on replay. Each search permits either ordinary orders only or all legal privileges. A separate search aims to finish all four.

| District left unfinished | Ordinary orders | Privileges allowed |
|---|---:|---:|
| A | 0 | 377 |
| B | 0 | 340 |
| C | 467 | 433 |
| D | 0 | 3 |

The [matched searches](balance/MIDAS-concessions.json) found 77 four-district wins. In total, 442 distinct boards had a win that completed C, including 431 that also had an ordinary win conceding C. More legal actions can displace a winning branch from a bounded search. These counts establish feasibility wherever a win was found. A zero leaves the question open.

**District charter** keeps the Standard rules and requires C to open. Supplemental searches varied beam width and the adoption of Double in the opening. These supplied the other 38 proofs, recorded as `extra` and excluded from the matched counts. The browser replays the requested board before dealing it.

### Can one plan replace the old shortcut?

Run `npm run charter`. The fixed plan from the prior benchmark still wins 184 of 480 under Standard, and zero with the charter. The comparison takes 73 distinct candidates including the old plan and routes found on 48 training boards. Select the most charter wins in training, using the existing legal repair policy. This plan won 7 of 48 training boards and **52 of 480** evaluation boards. Both benchmarks permit repairs when the requested order is illegal. No results on the 480 boards enter plan selection.

The charter deliberately removes a common strategy. This trial does not establish the best possible reusable plan or coverage beyond the sample. V and W still follow their published policies. Try several drafts to see how displacement payments change the next reply.

**Choosing a plan from A’s signatures lost its advantage.** The old six plans won 317 of 480 boards under version 2 and 54 when replayed on version 3. Training six new plans raised the latter count to 127. One general plan beat all four district selectors on the revised boards.

## Can a player infer the ledger from one district?

Each version 3 seed preserves its A signatures, heights and rival dates. For each order of A, the catalogue contains every combination of B, C and D signatures. A particular combination appears eight or nine times. The rival dates and B heights still determine which combination goes with A. A player sees the whole board at setup.

The [comparison](balance/MIDAS-alternatives.json) trains on seeds 0–47. The candidate pool includes the old plan, both references and the examples returned by width-12 searches on those training boards. Each strategy chooses the strongest training plan overall or one per signature of a chosen district. All use the same legal repairs. Each column counts Standard wins. The last column excludes training and both 480-board development blocks.

| Strategy | Evaluation, out of 480 | Remaining, out of 9,744 |
|---|---:|---:|
| Version 2, one plan | 183 | 3,960 |
| Version 2, six by A | 317 | 6,115 |
| Version 3, one plan | **184** | **3,758** |
| Version 3, six by A | 127 | 2,480 |
| Version 3, six by B | 105 | 2,088 |
| Version 3, six by C | 92 | 1,688 |
| Version 3, six by D | 93 | 1,682 |

One repaired plan still wins about 38% of boards. The smaller [stress test](balance/MIDAS-stress.json) found 20 strict wins and 82 repaired wins on the same 480 boards. A player who reads several districts at once may do better.

For historical context, at the original 24-point target with fixed founders, the old plan won 623 boards and made illegal orders on the remaining 1,121. Legal repairs recovered all 1,121. It still won 621 after the base requirement rose to 28 on those boards.

## What a privilege buys

For each of 497 winning lines on seeds 0–4, remove one exercised privilege and its target surcharge. Replace doubles with singles and nominations with ordinary support for the current top name. For the fee exemption, restore displacement fees. Keep subsequent instructions fixed and let rivals react again. Count broken continuations separately.

| Privilege | Bought | Exercised | Still win without it | Legal losses | Later order illegal |
|---|---:|---:|---:|---:|---:|
| Double investment | 403 | 400 | 0 | 293 | 107 |
| Fee exemption | 217 | 217 | 209 | 0 | 8 |
| Nomination | 277 | 127 | 110 | 14 | 3 |

Powers can overlap. **Nomination earns a place in the lesson.** Eight routes needed the fee exemption’s liquidity to continue as written. All 209 legal replays cleared the goal without it. Reserve it for an advanced session.

## Who did the work?

All 497 wins from the five-seed search conceded one district. The search deliberately tries sacrificing each district in turn, so this is a selection effect worth tracking. The hand-authored four-district line also wins, by one point of margin.

In 135 routes V sealed a project in a successful district where U retained a stake. Testing one such reply at a time, deny V that project and let it pick the next eligible project or pass. With later instructions fixed, 119 routes had a legal loss and eight had an illegal continuation. W took a U project and held it through a failed deadline on one route. Changing that reply broke the continuation.

The comparison above includes forced passes when V had only one affordable project. Restrict the recovery test to positions with another affordable project. On all 106 routes with such a choice, at least one substitution broke the win. After each damaging reply, try every legal single later correction and resume the original orders. **Only one route admitted a correction for every damaging reply.** The same test on version 2 found 135 vulnerable routes out of 135 with a choice and zero such recoveries. Run `npm run patronage -- --v2` for that control. Recoveries requiring multiple changes remain open.

In the recorded seed 3 example V normally seals D1 in period 13. If it builds on D2 instead, pass in period 14. W advances D2, leaving U room to seal it in period 15. The repaired route earns exactly 34.

This measures dependence on a particular reply. Only a player’s prediction before the move can establish deliberate baiting.

## First session

Use [the four decisions](../playtest.html) before teaching concessions. Ask players what West gains from a rescue and which name will be liable at the next missed deadline. The second answer includes a follow-up comparing B3 on seeds 0 and 252. Ask who pays the extra coin. The third answer gives North’s priorities for the seed 3 decision above. Ask players to predict the reply and choose a single or double investment before opening the explanation.

[Privilege and rival experiments](balance/MIDAS-patronage.json) · [Repaired replays](balance/MIDAS-stress.json) · [All candidate scripts](balance/MIDAS-transfer.json) · [How to reproduce](../BALANCE.md)

## Can a player choose to finish everything?

The [new searches](balance/MIDAS-alternatives.json) use the first 32 evaluation boards at width 24. A general search without the concession lanes missed every win. Four lanes that allow a chosen district to fail found wins with **no privilege at all on 32 of 32**. Separate searches allowing all but double investment found 29, all but fee exemption 32 and all but nomination 32. The weaker result with more options shows the limits of beam pruning.

A finish-first search completed all four districts and won on seeds 3998, 2341, 2085, 8367 and 550 by margins of 1, 3, 1, 1 and 1 respectively. The 12 buildings need 51 layers in total. Twelve are already signed. With 16 player and 16 rival actions, single investments supply at most 32 of the missing 39. **Finishing everything requires at least seven doubles.** A three-district win can forgo this privilege.

Show a four-district win beside a concession on the very same board. Ask which deadline needs the double privilege and who would have to finish a particular building. The [rival exercise](../READING.md) changes V’s preference between a takeover and keeping its own name. It retains that motive over multiple decisions.

All [10,752 current boards](balance/MIDAS-certified.json) have replayed Standard wins. The general search missed seeds 4951, 7772 and 8285. The dealer now tries a width-8 search with ordinary orders and C as the potential concession before the general search. All three seeds have direct wins with this approach.

**Giving up C remains widely effective when replanning.** The published proofs include 10,322 routes that concede C without a privilege, using 838 distinct order sequences. The dealer tries that strategy first, so the count reflects search order. The five four-district examples above show where a player can choose a different finish.
