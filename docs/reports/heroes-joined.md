# All nine heroes on one base

Three jobs each wrote a layer of life over the poses of three heroes. Now there is one, in `src/draw/heroes/life/`:

- `weight.ts`: how a hero lands, brakes, turns, leans, is thrown, and drags its weapon and its free hand.
- `loose.ts`: what hangs and swings, such as capes, tails, straps, lanterns and whiskers.
- `faces.ts`: what a face shows and when, and how it looks at the nearest monster.
- `life.ts` and `acting.ts`: the order of all this, and the small helpers.
- One file for each hero, with its own weight, habits, faces and loose things only. The miller needs 17 lines.

`life.ts`, `loose.ts`, `sway.ts`, `gladEyes.ts` and the nine files next to them in `src/draw/heroes/` are gone. Nothing in
`src/sim` or `test/sim` was changed.

**What all nine have now, where only some had it**

- Thrown in an arc on the last fall, and the weapon drops beside them.
- A landing as deep as the fall was far: a jump of its own hardly bends the knees.
- Wide eyes once they fall farther than they could jump (5 cells), and not before.
- The weapon comes round late after a turn, and so do the head and the free hand.
- A startled look at a dangerous monster close by, sore eyes after a hit, and glad ones after a win.

**What looks different from before**

- The warhorse's lance, the miller's stone and the angler's oar swing round in a turn. Before, they were on the other side at once.
- The doorward's door tilts for 1 or 2 frames when he lands. I made his grip firmer, as it swung too far at first.
- Hard landings of the doorward, the miller and the grandmother are a little deeper.
- All else is as it was, as far as 21 moves of each hero show, filmed before and after.

**Before and now:** [Bellguard, Magpie, Foxglove](../shots/heroes-joined/group-1.jpg) ·
[Warhorse, Angler, Beekeeper](../shots/heroes-joined/group-2.jpg) ·
[Doorward, Miller, Grandmother](../shots/heroes-joined/group-3.jpg) · [the last fall](../shots/heroes-joined/falls.jpg)

**Blows:** one file, `test/draw/life.test.ts`, checks all nine. For eight, body, hand and tip are where the plain pose has
them in each step that cuts. The beekeeper never cuts, as her bees do it: for her it checks the step in which she points.

**Time:** a hero takes 27 to 32 µs for a step and two frames. Before, it was 20 to 35, by hero and branch. The most that one
got slower against its own branch is about 7 µs, which is under 1% of a frame.
