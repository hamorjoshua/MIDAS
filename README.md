# MIDAS · A Name in Stone

Serve the checkout with `python3 -m http.server 3000` and open [the game](http://localhost:3000/).

Start with **First stones**. Swipe along the street or choose a district. Tap a facade or drag a stone from your purse. Drop high to take a name and low to support it. Compare the seals before signing. Outlined courses include the scheduled reply. Each bond shows your projected total at that district’s deadline if you pass on later turns. Use the board name to switch to one of three Standard streets or restart. The last signed game stays on this device when local storage is available.

The browser imports only the rules and ledger. It has no route files or search dependency.

[Title screen](docs/title-screen.jpg) · [Portrait board](docs/portrait-board.png) · [Wide board](docs/wide-board.jpg) · A bond on the second Arcade building

## Rules and checks

[Rules 4](DESIGN.md) · [Provisional balance](BALANCE.md) · [Interface](THEME_AND_UX.md)

Use Node.js 20 or newer. Run `npm test` for the rules and fixtures, then `npm run balance` for the three checks. No package installation is needed.

The Git tag `lab-2026-12-17` preserves the pre-cleanup main branch, including the archived studies, tools and route data. Inspect it with `git ls-tree -r --name-only lab-2026-12-17`.
