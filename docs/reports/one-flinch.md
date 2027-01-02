# One way for how a monster takes a blow

Nothing looks different. Four files and a part of `figure.ts` did the same thing; now `src/draw/foes/flinch.ts` does it.

- **What it knows:** when a monster was hit, how hard, which way, how far it is thrown and swings over, when its face is
  shut and wide, and how little of that shows in an attack. Four sets of numbers are left, by how it feels: `LIMP`,
  `SPRINGY`, `STIFF` and `SLACK`. I evened nothing out; seven numbers that only one monster has are in its own file.
- **Gone:** `reel.ts`, `hurt.ts`, `reeling.ts`, both `isWincing`, three copies of the same sum of poses.
- **Two ways in are left.** `winces` in the glass is enough for most: the figure is told of the blow. Who mixes it with its
  other moves asks `flinchOf` in `stirs`, which finds out by its health. To make that one would have changed what is seen.
- **The red body is gone:** all 47 monsters and 15 champions had `tells: true`, so that word, the red light, the trembling
  and their tests are out.
- **`figure.ts` has 474 lines, and had 1,249.** Moved out: `foeGlass.ts` (what a monster says of itself), `joints.ts`,
  `poseKeys.ts`, `light.ts`, `fallApart.ts`. Imports from `figure` still work.

## How I know that nothing looks different

- `npm run flinches [commit] [monster]` is new, and takes half a minute. It holds every monster and champion in each of its
  moods, and has it fight, with light and hard blows, and then fall: 767 scenes, 266,347 steps. All are as they were.
  A change of one number by 3% was found in 68 of them.
- It folds the places of all parts of a step into 12 numbers, and sees no paint. So I also filmed four monsters, one of each
  old way: [before is left, now is right](../shots/one-flinch/hit.jpg). By eye they are the same. Two films of the old code
  differ from each other as much as old from new, so pixels prove nothing here.

## For whoever merges

- A branch that still writes `tells: true`, or imports `reel`, `hurt` or `reeling`, fails in `typecheck`. Take the line out, or
  import `flinchOf` and `winceOf` from `flinch`.
- `WarmPart` in `glass/part.ts` is only another name for `Part` now. `heroes/loose.ts` uses it, which I was to leave alone.

## Seen, and left alone

- The Omnibus notices blows only while it is idle. One that hits it as it rests is shown when it gets up, too late.
- Biter, Overdue, Hushpuppet, Pewter, Hundredwight and the champion Dandelord each have a copy of `together.ts`.
