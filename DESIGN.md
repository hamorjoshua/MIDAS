# MIDAS · Patronage and inherited liability

> What is a valuable position worth when somebody else controls whether it pays?

MIDAS is the repository codename. The labels district, project, sponsor and privilege describe mechanical roles. Setting, final title, period, art direction and voice are open. This is a proposed original single-player design.

## 1. The strategic problem

**Core.** A project records everyone who contributed to it. The name on its top layer receives the value of the entire stack at settlement. The other projects in its district determine whether that value is positive or negative. Each permanent privilege increases the personal score required for victory.

These rules operate on different scales. The player can secure one project with a final contribution, influence the fate of three projects by completing a district, and change the terms of the whole campaign by taking a privilege. Each decision uses the same limited stream of time and funding.

A good position can involve paying to finish a rival's project. A good defense can involve losing the project you spent the most on. Cash goes to whoever is displaced, so taking ownership may supply exactly the funds another sponsor needs to interfere elsewhere.

**Baseline.** This document defines one deterministic 16-period scenario. Costs, thresholds and rival preferences are proposed tuning. Keep the transfer of the entire stake, the district-wide change of sign and the rising personal requirement together.

### Core scenario generation

Use four possible V/W schedules in each four-period block, always two moves apiece. Give B heights 4,4,4 or any permutation of 3,4,5. Each district begins with one guarantee from each house. Read each district’s names before committing funds. On seeds 0 and 252, A opens with U, V, W and North moves first. U can double on B3 immediately on seed 0. On seed 252, North owns B3 and U can double on B2 instead.

Rules version 3 has 10,752 boards. For each of the six orders in A, all 216 arrangements of B, C and D occur eight or nine times. The generator uses the calendar to assign the later names. Each seed keeps its version 2 heights, calendar and A. The tables and worked decisions below use seed zero. Show the full ledger and calendar at setup. Save them with the seed, rules version and objective. Resume earlier saves on their recorded board and objective. Use `scenarioV2(seed)` to reconstruct a version 2 board when needed.

**Provisional objectives, in base points before privilege costs**

Lesson 24 · Standard 28 · Distinction 32

Standard is the default for balance tests. All other victory conditions apply at every level. Offer Distinction only when a replay on this board has earned it.

### Before building the interface

For a generated campaign use `deal(seed, proof)` from [the verified dealer](tools/balance/deal.mjs). Show the requested board only after a legal Standard win replays. On a search miss report the seed as unresolved. Never silently reroll. Keep the 12 [verified playtest boards](scenarios.json) as teaching fixtures. Each has [two winning lines](docs/balance/MIDAS-routes.json) with different opening orders and different positions at the first checkpoint. See [the audit](BALANCE.md) for coverage beyond those fixtures. Run `npm test`, `npm run balance` and the [scenario checks](BALANCE.md) after a rule change.

In the lesson, show the last safe opportunity to leave one district behind. Keep that hint off during the blind trial. Check [who benefits from each privilege](docs/Balance-Findings.md) before changing its price.

**Reading a rival.** On the same seed, compare a concession with a four-district victory. At least seven double placements are necessary to finish everything. Seed 8367 supports both routes in the [fresh searches](docs/balance/MIDAS-alternatives.json). Test whether a player can explain where the extra actions came from. The rival trial lets V favor retaining its signature when both available investments would seal a building or neither would. Give one [blind case](rival.html) per player and keep the [key](READING.md) separate. The campaign keeps its usual public policy.

## 2. The opening ledger

U is the player. V and W are independent sponsors. Each has a separate cash balance, signed score and list of settled income sources. Start with cash of 5, 3 and 3 respectively. All scores and incomes are zero. U begins without privileges and needs 28 points on Standard.

The board contains four districts of three projects each. Each project starts with **one** layer under the listed name. For instance, `A3` begins with one W layer and has space for three more. Every layer has a face value of one. Initial layers cost nobody any cash.

| District | Open periods inclusive | Deadline | Required heights of projects 1, 2, 3 | Initial owners 1, 2, 3 |
|---|---|---:|---|---|
| A | 1–4 | 4 | 3, 3, 4 | U, V, W |
| B | 1–8 | 8 | 4, 4, 4 | W, V, U |
| C | 5–12 | 12 | 4, 5, 5 | V, U, W |
| D | 9–16 | 16 | 5, 5, 5 | W, U, V |

Unopened districts are visible. Their initial layers are fixed. An open project accepts contributions only while below its required height. At exact height it seals permanently. Its owner is fixed, but its value can still become negative. A sealed project waits for its district's deadline, even if every project finishes early.

During periods 1–4 the near deadline concerns A, while B is already open. The same overlap recurs with B and C, then C and D. The last four periods offer no later district to retreat into.

## 3. Funding and ownership

Each period begins with one cash for U. U can pass or make one contribution. A contribution identifies the payer, the name on the new layer, the target and the number of layers. Most contributions place one layer.

| Choice | New top name | What it accomplishes |
|---|---|---|
| Invest | U | Increase U's own stake or take control from another sponsor. |
| Support | Current owner | Advance somebody else's project without taking its ownership. Choose this when the district needs completion more than U needs the project. |
| Nominate | Chosen V or W | With the appropriate privilege, assign control to that sponsor regardless of the current owner. |
| Pass | Unchanged | Retain cash and allow the automatic sponsor to act. |

Treat identical outcomes as one legal action. Supporting U is an investment. Nominating the current owner is ordinary support.

**Price.** Pay one cash per layer into construction. If the new name differs from the current owner, the payer must also pay one cash to that displaced owner unless exempt. Check affordability of the full gross price before making any transfers. The recipient can spend this compensation immediately on its next action.

If U pays to nominate V over U, U must have two cash available. One goes into the project and the other returns to U as the displaced owner. Record both entries. A fee exemption cancels both halves of that fee. The nominee never pays or consents. Its exposure changes immediately.

Append each new layer to the ordered stack. Preserve its named owner and actual payer independently. Previous contributors never receive partial score. Overbuilding cannot exceed the required height and no contribution may be split between projects.

## 4. Privileges

U may adopt **at most one** new privilege with a contribution. The privilege applies to that very contribution, costs no cash and raises the requirement immediately. A privilege can be taken once and lasts for the rest of the run. Passing cannot adopt one. Validate the combined choice atomically.

| ID | Permission | Permanent increase |
|---|---|---:|
| B · Double investment | U may place two layers at once on a project U already owns if at least two spaces remain. Pay two cash. One layer remains an option. | +6 |
| F · Fee exemption | Contributions paid for by U waive the displacement fee. U can still receive compensation when a rival takes a project. | +3 |
| N · Nomination | U can place one layer in either rival's name, including on a project U owns. | +2 |

The Standard requirement is `28 + 6B + 3F + 2N` with each active flag equal to one. With all three, U needs 39 on Standard. Taking a privilege never changes previously settled scores. A double investment cannot take over a rival's project on its first layer. Check existing ownership before placing either layer.

The price of a privilege remains even if its use turns out to be unnecessary. Display the projected margin to the new threshold while drafting the order. It can be rational to finish one fewer district and keep a lower target.

## 5. Period order and rival behavior

1. Open the scheduled districts. Credit U one cash, validate the draft and apply its privilege and contribution or pass. The displayed planning balance includes this stipend exactly once.
2. Follow the displayed calendar. On seed zero V acts in odd periods and W in even periods. Give the acting rival one cash, including when it will have to pass. The other rival receives no period stipend.
3. List the active rival's affordable one-layer investments in its own name on all open, unsealed projects. Rivals have no privileges. Compute the price after U's payment. If there are no candidates the rival passes. Otherwise it must apply its highest-ranked choice.
4. At a deadline settle the entire due district and pay recurring income. Otherwise carry the position directly forward. After period 16 evaluate the result.

### V prioritizes completion

Compare legal candidates in this order. Stop at the first difference.

1. Earlier district deadline.
2. An addition that would seal the project.
3. Taking a project from a different owner.
4. Greater current height.
5. Lower project ID in the order A1, A2, A3, B1 and so on.

### W prioritizes appropriation

Compare candidates in the following order, ignoring deadlines except in the final ID tie.

1. An addition that would both take control and seal the project.
2. Taking control from another owner.
3. Greater current height.
4. Lower project ID.

Neither rival can defer payment or anticipate future contributions. A rival may take control of a project about to settle negatively. This is one way U can shift exposure without a nomination. Record which comparison decided the move and which projects were excluded for insufficient funds.

## 6. District settlement

Take a single snapshot after the rival's action on the deadline.

- **Complete** means all three projects have reached their required heights. Each top owner gains the full height of its project in points and gains one permanent income source.
- **Incomplete** means at least one project is short. Every top owner loses points equal to its project's actual height, including the owners of sealed projects. None of the three generates income.
- Freeze the entire district. Unfinished projects cannot be rescued later. Signed scores can become negative. Losses affect score alone.
- Pay every sponsor one cash per permanent income source it owns across all districts, including the district just settled. Existing sources pay even when the current district fails. These payments occur only at the four deadlines.

A project can therefore change from a prospective gain of five to a loss of five without changing hands. Display the amount at risk as both possible outcomes. Until the district is resolved, keep the signed projections separate from booked score.

**Success after period 16** requires at least three complete districts, U's score at or above the personal requirement and a strict score lead over each rival. Cash never breaks a tied lead. Report the margin to requirement, lead and district count independently. For comparing successful campaigns rank by margin to requirement, then completed districts, then cash.

## 7. Decisions worth testing

### Paying a rival can complete your district

Consider the position immediately before a deadline with heights `[3,3,3]` in A. U owns the first two sealed projects. W owns A3. If nobody completes A3, U loses six points. Paying one cash to support W seals A3 and changes U's result to plus six. W gains four. Investing under U's own name instead costs two and awards U all ten. With only one cash, support is the only immediate way U can guarantee completion.

### A sealed project can be a trap

Suppose U owns an unfinished five-layer project at height four and its district cannot be completed. Adding the final layer in U's name fixes a loss of five. Nominating V fixes the same loss for V. If N is newly adopted, avoiding the existing four-point exposure improves U's margin by two after the higher requirement. The comparison assumes the project would otherwise have remained at four under U. A rival about to take it for free changes the decision.

### The opening reply

U begins period 1 with six spendable cash. Invest in A3 for two. Its stack becomes `WU` and W receives one. V receives its stipend, selects A3 over the shorter A2 and A1, then pays two to add V. U receives one back. The stack is now `WUV`. Cash closes at U 5, V 2, W 4. On period 2 U can take the last space and seal A3. W must look elsewhere.

## 8. Two campaign fixtures

Each cell lists U's four consecutive investments. A bare ID adds one U layer. `×2` adds two at once. In the second run adopt B with the first investment. All other steps use the automatic rules above.

| Periods | No privileges | Double investment |
|---|---|---|
| 1–4 | A3, A3, A1, A2 | A1×2, B1, A3, B1×2 |
| 5–8 | B3, B2, B3, B1 | C2×2, C2×2, B3, B2 |
| 9–12 | D3, D3, D3, D1 | C3, C1, C3, D2×2 |
| 13–16 | D1, D1, D2, D2 | D2×2, D3, D3, D3×2 |

| Result | No privileges | Double investment |
|---|---:|---:|
| U cumulative scores after the four reviews | 10, 18, 18, 33 | 7, 15, 25, 35 |
| U closing cash | 22 | 14 |
| Final scores U / V / W | 33 / −3 / 1 | 35 / 0 / 16 |
| Complete districts | A, B, D | A, B, C, D |
| Standard requirement | 28 | 34 |
| Standard margin | +5 | +1 |

In the first run, W takes the last U position in C before that district fails. By period 12 the three stacks are `V`, `UVW` and `WV`. U loses nothing on C and has already secured D3. In the second run U earns more points and completes the whole board, yet finishes with a narrower margin. Both are valid wins.

## 9. Portrait interaction

Place the two active districts together, nearer deadline first. Show three stacks per district, with empty spaces, top name and signed value. A distinct cap marks sealed stacks. Completed districts collapse into a compact income ledger. Unopened districts remain inspectable below the schedule.

Keep U's spendable cash, signed score and moving target visible. Tapping a project shows the takeover price, support price, who receives the fee and the rival's predicted response. When a privilege is available, preview the same action with and without that privilege where legal. Put the irreversible target increase beside the permission.

At a deadline, show a single district result with the deciding project highlighted. Allow inspection of every layer's payer, the holder who displaced it and the payout. For longer forecasts compare against passing until the next review. Label assumed future passes. Show closing exposure under both completion outcomes whenever a later order can still change the sign.

## 10. Implementation and evaluation

Persist period, three balances, scores, ordered layer records, privilege flags, district results and transaction history. Derive the current owner from the last layer and income from successful settlements. Retain the score and holder snapshot at each deadline for independent reconciliation.

1. Implement append, seal, compensation and settlement. Across all sponsors, the sum of score changes at a deadline must equal the signed sum of actual heights. Across a contribution, combined cash falls only by the number of layers.
2. Add V and W, checking a newly affordable reply funded by displacement, an unaffordable takeover, a rival with no project and all ranking ties. Match the first-period receipt and both full replays.
3. Add combined privilege drafts. Reject an invalid double investment without charging cash or raising the target. Test a nomination that pays the displaced player, a fee waiver and a failed district with two sealed projects.
4. Build the portrait ledger and offline resume. Test saving immediately before a deadline and reloading after its payment. Each project must settle only once.
5. Compare aggressive closing, strategic support, waiting for displacement and privilege-heavy play. Measure ownership changes, liability passed to rivals, settlements rescued by support, unused privileges and victory margin by privilege set.

**Optional rule experiment.** Test the cost of nomination separately from project heights and the rival schedule.

### Longer campaign experiment

Carry a portfolio into a second board with new projects. Keep privileges and their higher requirement. Carry each sponsor's cash, capped at the opening balance plus three. Preserve income from completed projects for only the first two deadlines of the new board, then retire those sources. Start fresh scores and district counts. Reverse the V and W schedule so the other sponsor acts on each deadline.

Compare a high-scoring first run that accumulated privileges with a smaller portfolio that kept its requirement low. A useful choice is whether to take a privilege for one late rescue when its price follows the player onto the next board. Keep the two boards' results separate so a large first score cannot hide a failed second term.

## 11. Mobile and engineering conventions

**Direction.** Keep the first playable version self-contained and inspectable. Use an abstract board with functional labels. Let the player recognize places by their position, understand an autonomous decision and inspect how an earlier order produced the current situation. Keep the worked solutions in development materials.

### From a draft to a saved turn

- Start paused. Resolve the player and one automatic reply together. Offer a separate preview of passing through the next deadline. Wait for confirmation before advancing. Backgrounding pauses play. Resume at the last committed decision with a short report of pending effects. The baseline has no calendar or resource changes while away.
- Target a 390 × 844 portrait viewport with a compact layout at 360 × 740. Keep the current decision and its main consequence visible together. Allow details to scroll in a sheet. Provide 44 × 44 CSS pixel touch targets, keyboard equivalents, text labels for symbols and reduced motion. Every drag or long press needs a tap alternative.
- Make the draft reversible until confirmation. Show the cost and the first consequence that cannot be undone. A forecast runs the same rules as a commit on an isolated copy. Distinguish the exact next result from any longer projection that assumes additional choices.
- Write one versioned save after each complete decision. Include scenario and rules versions, the committed position, action history and pending effects. Retain the previous valid save if a write fails. A reload must never repeat a payment, automatic response or settlement. Offer backup export and validated restore before replacing a live run.

### First build and acceptance

Use a pure JavaScript rules module with operations for initialization, legal orders, simulation and result evaluation. Given the same state and order, simulation returns the same next state and ordered event list. Record causes with stable entity IDs so previews, history and tests can use the same explanation. Keep device time, presentation and storage outside the rules.

Package independently with Vite, a web app manifest, locally bundled assets, relative asset paths and a service worker scoped to this repository's URL. Use `midas` as the namespace for saves and caches. Apply updates between drafts and preserve the current run across compatible updates.

Provide `npm test` for the rule examples and replay checks, `npm run balance` for strategy comparisons, and `npm run build` followed by `npm run preview` for the installable version. On a phone, install from HTTPS, play through a deadline that pays both old and new income, close, reopen offline and compare the next forecast with a continuous run. Test a second game under the same host for save and cache isolation. Build, installation and offline checks remain future work.

## Optional district charter

The `charter-1` trial adds one public obligation to rules 3. All three projects in C must reach their required heights by the end of period 12. A, B or D can still fail within the usual Standard conditions. Finishing all four is allowed. Settlement, signatures, privileges and rival behavior stay unchanged. The [charter desk](charter.html) uses only [verified seeds](docs/balance/MIDAS-concessions.json) and distinguishes a missed charter from a missed Standard victory.
