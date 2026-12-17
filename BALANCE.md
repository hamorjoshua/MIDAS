# MIDAS · Provisional balance

Lesson / Standard / Distinction require 22 / 31 / 35 before privileges. Standard uses a one-move bot. Distinction remains a stretch target with no per-board guarantee.

The bot evaluates every legal next order and its automatic consequences. It won **186/480 (38.8%)** on the calibration block and **184/480 (38.3%)** on the evaluation block. Both must fall between 30% and 50%.

## Three checks

1. **Winnable deals.** All four playable boards have a replayed win at the offered target. The twelve seed fixtures check generation, including seeds outside the four-board street.
2. **Fixed orders.** The strongest of 23 tested scripts won once. Allowing nearest legal substitutions with no new privilege raised that to 5. The cap is 120 of 480.
3. **Strategy concentration.** For each missed deadline, count a board once if the bot or a width-16 constrained search found a win. Search both with and without privileges. A won on 178 boards, B on 64, C on 51 and D on 47. All four opened on 224. These sets overlap. The limit is 288 for any concession.

The bot values settled districts, score, height, control of seals and cash, with extra weight on the nearer deadline and a cost for a higher target.

With the original heights and target 28, the first rules revision still allowed 409 ordinary C concessions in 480 trials. An intermediate layout shifted the problem to A. Varying all four district totals from 9 to 11 and recalibrating the target kept concessions viable. The 51 ordinary C wins in this version give no reason to halve the penalty. The comparison changes several inputs and cannot isolate the penalty's effect.

Run `npm run balance`. Set aside seeds 0–47, shuffle the rest deterministically and use two disjoint blocks of 480. Test historical probes, winning development scripts and example fixture wins on the second block. The strategy alarm is above 60%. These checks cover sampled plans and policies. They do not rule out a stronger plan or measure human difficulty.
