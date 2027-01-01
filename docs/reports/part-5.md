# Part 5, Where It Is Written

Only bots have played this: nobody has felt any of it. Pictures before and after, and a clip: `docs/shots/part-5/`.
18 runs of bots that fight decently, before and now. Each share may be off by up to 23 points, and `main` changed too in between.

| family | fights its way to the lord | beats it | tries to run past: gets there |
| ------ | -------------------------- | -------- | ----------------------------- |
| young  | 83%, now 61%               | 50%, 39% | 100%, now 83%                 |
| strong | 89%, now 94%               | 89%, 94% | 100%, now 89%                 |

- **Harder for the young, not for the strong:** who has spent 45,000 still walks through. I added no health to change that.
- **Nobody runs past everybody:** runners left 11 of 37 halls with foes in them, now 2 of 39. Who gets there has won the halls.
  Every hall that one can't get around on the way to this lord now shuts, not just two, and foes among traps are bolder here.
- **One run got stuck:** a Warhorse bot stood in the egg timer for 9 minutes. That room has no foes or gates and I didn't change
  it. I don't know why it happened.

## The three weakest rooms and two weakest foes, and what they are now
- **The Sum That Won't Come Out** was a flat floor with shelves. Now a pit of spikes is under its longest shelf, a Rubric rubs that
  out from under you, and the beads on their rod are a ferry over the pit.
- **The Day That Was Torn Off** had a soft floor below its tearing leaves. Now there are spikes under the last of them.
- **The Room That Answers Back** hurt nobody. Now it has two Gavelkinds as mirror images: a blow at one comes back at the other.
- **The Gavelkind** threw where a runner had been. Now it judges where that leads, and hits who runs on without looking.
- **The Slipsmith**'s oil did little. Now whoever is oiled glides after a hero who runs off, slower than the slowest hero and never
  off a ledge. So foes work together, and one puts out the Slipsmith first.
- **Secrets:** ten of the eleven rooms have one, for after the fight. It answers each step in a word, and pays 45 gold once a run.

## For others, and for AGENTS.md
- Shared files: `foe.ts`, `stepFoes.ts` ("Let whoever is oiled glide"), `events.ts`, `state.ts`, `stepSecrets.ts` ("Give the great
  things of five rooms"), `climb.ts`, `run.ts` ("Let foes among traps be bolder") and `siege.ts` ("Shut every hall").
- AGENTS.md should say: a room's own secret is a function and a line in `src/sim/secrets/ownThings.ts`. In the last part every hall
  on the only way shuts. `npm run sheets rooms part4` counts parts from 0, `npm run balance deep part=5` from 1.
- Left: make it hard for strong families, look into the egg timer, and a secret for The Proofreader's Study. Somebody should feel
  whether the spikes are fair when one is knocked about over them. The Room That Answers Back was hardly met in the measurements.

## Solutions
- Writing machine: type DREAM on its keys, which are D E A R M E. Sum: ride on the beads of both rods. Mirror: kneel before it.
- Calendar: fall from Thursday to Sunday, touching only leaves. Diary: stand still on its page for 4 seconds.
- Pendulum: go up with the clock's weight as it strikes twelve. Margin: kneel on the floor, then on the highest line.
- Fleet: light the lighthouse, then climb to the highest mast. Run-on sentence: kneel at its far right end.
- Quarter Past Never: go once round with the hand, from twelve to twelve.
