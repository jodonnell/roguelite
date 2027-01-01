# Why was I hit?

**Nobody has felt this yet.** Only bots have played it, and I have looked at pictures of it, not at a TV.
The same 121 hits of a clumsy bot, in rooms of all parts and with the lords, were looked at before and after (`npm run why`).

| Things thrown or burning (28 hits)                    | Before | After |
| ----------------------------------------------------- | ------ | ----- |
| Size in pixels (a blot: 55, now 81)                   | 55     | 78    |
| Lightness of the core, 0 to 100 (a blot: 49, now 74)  | 63     | 75    |
| Part of it hidden by ours as it lands                 | 19%    | 0%    |
| The hit is wider than the picture by (wax: 28, now 0) | 14 px  | 0 px  |
| Lost in the picture, a quarter of a second before     | 4%     | 0%    |
| Not there yet, a quarter of a second before           | 43%    | 43%   |

- The last row can't change without slower throws, so the **place** is shown first now. The table doesn't count that.
- Worst were wax (4 of 6 hits unseen), clappers (3 of 3), chicks (2 of 3), the Buttress (3 of 7), leaflets (3 of 9).
- Foes: 21% of 92 hits unseen, now 20%: that is for foes-clear. None hits further than it is painted.

## What is new

- All that hurts looks alike: red edge, dark ring, white core, a hot tail, and it lies over all that is ours.
- **A throw shows where it lands** with a ring, as soon as it flies. A blot from behind is known for at least 30 steps
  (half a second), and no throw is slower. **Wax shows where it will burn** during the whole wind-up.
- An arrow at the edge tells of a shot that flies in, or a foe out of sight that winds up to throw. No bot has needed it.
- **When hit**, all else goes dark for half a second, what did it is lit, and a white splinter goes from it to the hero,
  also for the touch of an idle foe. How long a hit stops the picture hasn't changed.
- The last page says "The last hit: a falling coin, from the Vespergilt".
- Look at `docs/shots/why-hit/` (left is before), and at `node scripts/film.mjs dangers-behind`.
- Shared files: `draw/foes.ts`, `foes/figure.ts`, `view.ts`, `traps/figure.ts`, `pages/summary.ts`, `sim/state.ts`, `run.ts`,
  `hurt.ts` (`felledWith`), `foes/puddlewick.ts` (`willBurn`), `scripts/film/fights.ts`.

## Left

- **For you to decide:** should an idle foe hurt by touch at all? That was 42 of the 121 hits.
- Clappers at point blank have no warning of their own, and a throw from behind has no sound of its own.
- Furniture that hurts (flues, great scales) and what lords draw themselves still have their own reds.
- **AGENTS.md** should say: "`npm run why` tells which hits nobody could see coming. What hurts is made with `shotGlass` or
  `createHot`, and nothing else looks so. A new shot needs a word in `whatDidIt.ts`."
