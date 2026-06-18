# Royal 3

Royal 3 is a mobile-first browser match-3 MVP with a castle hub, level start flow, playable 9x9 board, crate objective, local progression, out-of-moves continue flow, failure state, and Richard's Journey screen.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
```

## Gameplay

- Swap adjacent non-crate pieces by tapping two neighbors or swiping from one piece to the next.
- Swaps are only accepted when they make a horizontal or vertical match of 3 or more.
- Matched pieces pop, pieces cascade down, and the board refills from the top.
- Wooden crates are blockers/objectives. Matching next to crates clears them and reduces the level goal.
- Level 3 starts with 45 crates to clear and 32 moves.
- Running out of moves opens the continue flow. Playing on costs 900 coins and adds 5 moves.
- Failing a level costs 1 life. Winning grants 100 coins and 100 potion.

Progress persists in `localStorage` under `royal-3-progress`.
