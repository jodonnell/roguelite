# Part 5, Where It Is Written

Only bots have played this: nobody has felt any of it. Pictures before and after, and a clip: `docs/shots/part-5/`.

## The numbers
Bots that fight decently, 18 runs each, so each share may be off by up to 23 points.
- **Who tries to run past everybody** left 11 of 37 halls with foes in them, and now 2 of 39. They still get to the lord, in 17
  of 18 runs before and after, but by winning those halls.
- **Who fights** in a young family got to the lord in 83% of runs before. Two short measurements on the way gave 12 and 8 of 18.
  The last long measurement is still running.

## The three weakest rooms, and what they are now
- **The Sum That Won't Come Out** was a flat floor with shelves. Now a pit of spikes is under its longest shelf, a Rubric is on
  that to rub it out from under you, and the beads on their rod are a ferry over the pit.
- **The Day That Was Torn Off** had leaves that tear under one's feet, and a soft floor below. Now the last leaves are over spikes.
- **The Room That Answers Back** hurt nobody. Now two Gavelkinds sit in it as each other's mirror image: a blow at one comes back at the other.

## The two weakest foes
- **The Gavelkind** threw where a runner had been. Now it judges by where that leads, and hits who runs on without looking.
- **The Slipsmith** oiled others, and that did little. Now whoever is oiled glides after a hero who runs off, though never as fast
  as the slowest hero, and never off a ledge. That is foes working together: put out the Slipsmith first.

## Nobody runs past everybody
- Every hall that one can't get around on the way to this lord now shuts until it is won, not just two. Small ones get no extra wave.
- Foes among traps are bolder here, at 0.6 of what they would be in a hall. In the other parts they stay kind.

## Secrets
Ten of the eleven rooms have one of their own, for the time after the fight. Each step is answered in a word, it pays 45 gold, and
it works once in a run. The name of the room or what stands in it is the hint.

## Changes to what others share, each in its own commit
- "Let whoever is oiled glide...": `foe.ts` and `stepFoes.ts`. "Give the great things of five rooms...": `events.ts`, `state.ts`,
  `stepSecrets.ts`, and its sound and picture. "Let foes among traps be bolder...": `climb.ts`, `run.ts`.
- "Shut every hall on the only way...": `siege.ts`. It asks for the last part only, so parts 1 to 4 are as they were.

## For AGENTS.md
- A room's own secret is one function and one line in `src/sim/secrets/ownThings.ts`, with a test beside the others.
- In the last part each hall on the only way to the lord shuts. `npm run sheets rooms part4` counts parts from 0, and
  `npm run balance deep part=5` from 1.

## Left to do
- The Proofreader's Study has no secret yet. The contrary room is seen in few runs, so its numbers say little.
- Somebody should feel whether the pit and the spikes under the calendar are fair when one is knocked about over them.

## Solutions
- Writing machine: type DREAM on its keys, D E A R M E from the left. Sum: ride on the beads of both rods.
- Calendar: fall from Thursday to Sunday, touching nothing but leaves. Diary: stand still on its page for 4 seconds.
- Pendulum: go up with the weight of the clock as it strikes twelve. Margin: kneel on the floor, then on the highest line.
- Mirror: kneel before it. Fleet: light the lighthouse, then climb to the highest mast.
- Run-on sentence: kneel at its far right end. Quarter Past Never: go once round with the hand, from twelve to twelve.
