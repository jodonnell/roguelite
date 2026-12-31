# Four finds that change what a blow does
![The four in a fight](../shots/finds-strike/crowds.jpg)
![Three of their cards](../shots/finds-strike/cards.jpg)
[A clip of all four](../shots/finds-strike/crowds.mp4) · [their pictures beside the others](../shots/finds-strike/emblems.jpg). The fights are staged.
They are a sixth direction, **Crowds**: each further one adds 40% to what the others feel of a blow.

| Find | It says | What happens |
| --- | --- | --- |
| The One Skittle | Enemies you hit fly into each other. | Who is hit flies, stops at the next, and that one flies on. A wall hurts too. A kill flies on as a skittle. The heavy ones stay. |
| The Rude Tuning Fork | Each hit rings out and hurts other enemies. | A ring of panes runs through the room and through walls. Each one that it reaches rings a note higher. |
| Great-Aunt's Darning Needle | Enemies you hit are sewn together. | A thread holds them for 7 seconds. All feel half of what one feels, and are tugged in. |
| The Prize Pumpkin | A pumpkin grows on enemies you hit. | After 2 seconds it glows. Hit it, and it bursts, and its seeds grow on those around. If its enemy dies first, it hops to the next. |

## Pairs (each has a line on the card and a test)
- **Skittle** + Dragon's Leftovers: who burns lights whom it flies into. + Potter's Apology: one kill fells the next, and both explode.
- **Fork** + Eggshell Crown: the ring of a crit is twice as hard. + Table for One: so is a giant's.
- **Needle** + Dragon's Leftovers: one burns, all burn, and it goes out for all at once. + Thunder in a Sock: all feel the lightning.
- **Pumpkin** + Pickled Bees: three more bees. + Echo in a Jam Jar: the blast bursts all that are ripe.

## How to see it
`/?debug&seed=5`, any hero, and in the console `game.screen.run.finds.has.push("oneSkittle")`, or `tuningFork`, `darningNeedle`,
`prizePumpkin`. Then go to the first room with foes. `npm run film crowd` films all of them.

## The five weakest things, mended
The thread lay unseen on the floor (it hangs from shoulder to shoulder now); the ring did 1 damage for the grandmother (it is as
strong for all heroes now); a pumpkin burst unseen (its rind flies); the fork was a second dinner gong; the pumpkin hid small foes.

## Still weak
- How strong they are isn't measured: `npm run balance finds` took over ten minutes here, and I stopped it. Needle and pumpkin
  together did up to 48 to each of three foes in play, which may be too much.
- Skittle, fork and needle do little or nothing against a boss who is alone. The pumpkin does. Fire hides the thread.
- One test fails: `quirks/castle/first.test.ts`, "a warhorse with hearsWaltz and springHeels", at 63 seconds of 60. Other cards turn up
  in castle 158, and its bot gets lost between bellRopes and the rooms beside it, also with the skittle switched off. The next castle
  is won. On `main` the first one is, in 23. I left the test alone. All else of `npm run check` passes.
- I heard none of the sounds: a cloud VM has no ears. Listen to the fork first.

## For AGENTS.md
- It has no line for a find. "**A find:** `src/sim/finds/` and `src/draw/finds/`, a scene for its card in `scenes.ts`, a voice in
  `src/sound/finds.ts`, and a line in `pairs.ts` for two that are wonderful together."
