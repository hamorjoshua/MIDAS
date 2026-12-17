# MIDAS · A Name in Stone

Serve the checkout with `python3 -m http.server 3000` and open [the game](http://localhost:3000/).

Start with **First stones**. Swipe along the street or choose a district. Tap a facade or drag a stone from your purse. Drop high to take a name and low to support it. Use Double and Nominate beside the purse. Select a legal order or Pass before signing. The fine outline shows the full elevation. The dotted course shows the scheduled reply. Each bond shows your projected total at that district’s deadline if you pass on later turns. Use the board name to switch to one of three Standard streets or restart. The last signed game stays on this device when local storage is available.

The browser imports only the rules and ledger. It has no route files or search dependency.

[Title screen](docs/title-screen.jpg) · [Portrait board](docs/portrait-board.png) · [Wide board](docs/wide-board.jpg) · A bond on the first Arcade building

## Rules and checks

[Rules 4](DESIGN.md) · [Provisional balance](BALANCE.md) · [Interface](THEME_AND_UX.md)

Use Node.js 20 or newer. Run `npm test` for the rules and fixtures, then `npm run balance` for the three checks. No package installation is needed.

The Git tag `lab-2026-12-17` preserves the pre-cleanup main branch, including the archived studies, tools and route data. Inspect it with `git ls-tree -r --name-only lab-2026-12-17`.

## Board playback

Open the title screen to choose Normal, Half speed or Instant. Tap anywhere during a turn or press Escape to skip. The system’s reduced motion setting takes precedence. The games share the preference on the same origin. Each standalone checkout includes the shared step runner in `steps.mjs` and text-free artwork in `pieces/`.

Run `python tools/check_board.py` with Python Playwright and Chromium installed to check the board at phone and desktop widths, signing, interruptions and reduced motion. The check serves this checkout on a temporary loopback port and uses an isolated browser session.

## Tips and home-screen artwork

Tap the game title to turn tips on or off, or choose **Show every tip again**. Open **Rules · Tips** below the board to reread filed notes. The reading list and setting are saved per game on this device. The ordered conditions live in `hints.mjs`. The shared `tips.mjs` waits for dialogs and animations to finish and limits ordinary notes to one per turn.

First stones introduces privilege seals in period 3. Other streets show them immediately. The solver test replays a Lesson win without buying either privilege in the first two periods. Loading an existing signed ledger files relevant tips without changing the ledger.

Run `npm run build` for a Pages-ready `dist/` with relative manifest and icon links. The build adds startup links for 20 device profiles in both orientations. To refresh the checked-in artwork from `docs/icon-master.png`, run `node tools/icons.mjs` with ImageMagick’s `convert` installed. Normal builds use the exported PNGs directly.
