# One way for how a monster takes a blow

Nothing looks different. Five files and a part of `figure.ts` did the same thing; now `src/draw/foes/flinch.ts` does it.

- **What it knows:** when a monster was hit, how hard, how far it is thrown and swings over, when its face is shut and wide,
  and how little of that shows in an attack. Five sets of numbers are left, by how it feels: `LIMP`, `LORDLY`, `SPRINGY`,
  `STIFF` and `SLACK`. I evened nothing out; six monsters have numbers of their own, in their own files.
- **Gone:** `reel.ts`, `hurt.ts`, `reeling.ts`, and `flung.ts` with the word `flinches`, which the new lords had just brought.
- **Two ways in are left.** `winces` in the glass is enough for most, and for lords with `takes: LORDLY`: the figure is told of
  the blow. Who mixes it with its other moves asks `flinchOf` in `stirs`, which goes by its health. One for both would be seen.
- **The red body is gone:** every monster and champion had `tells: true`, so that word, the red light and their tests are out.
- **`figure.ts` has 477 lines, and had 1,249.** Moved out: `foeGlass.ts` (what a monster says of itself), `joints.ts`,
  `poseKeys.ts`, `light.ts`, `fallApart.ts`. Imports from `figure` still work.

## How I know that nothing looks different

- `npm run flinches [commit] [monster]` is new, and takes half a minute. It holds every monster and champion in each mood, has
  it fight, with light and hard blows, and then fall: 778 scenes, 269,625 steps, all as in `claude/look-bosses`, which is
  merged here. A change of one number by 3% was found in 68 scenes.
- It sees where the parts are, but no paint. So I also filmed four monsters before the lords came, one of each old way:
  [before is left, now is right](../shots/one-flinch/hit.jpg). By eye they are the same. The lords I didn't film.

## For whoever merges, and seen but left alone

- A branch that still writes `tells` or `flinches`, or imports one of the files that are gone, fails in `typecheck`.
- `WarmPart` in `glass/part.ts` is only another name for `Part` now. `heroes/life/loose.ts` uses it, which I was to leave alone.
- The Omnibus notices blows only while it is idle. One that hits it as it rests is shown when it gets up, too late.
- Biter, Overdue, Hushpuppet, Pewter, Hundredwight and the champion Dandelord each have a copy of `together.ts`.
