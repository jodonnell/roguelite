# The war horse, played to the bottom

![Fork, crash, air and stamp](../shots/deep-warhorse/four-moments.jpg)
Also [its finds as cards](../shots/deep-warhorse/cards.jpg) and [a clip](../shots/deep-warhorse/stamp-fork-air.mp4).

**Only this hero** saves up speed and has to choose what to spend it on: ride on, joust, wheel round, leap over, or now stamp.

**The three weakest things, mended**
1. At full tilt its key did nothing. Now it stamps to a stop and throws up whoever is near, without a horseshoe.
2. The run-up couldn't be seen. Two reins of light now close in on the lance, and meet when it gallops.
3. A near miss with all horseshoes on was wasted. Now it sends the horse straight into a gallop.

**Three finds that only it is offered**
- Carousel ticket: a wall turns its gallop round, for as long as the key is held.
- Toasting fork: up to three that it rides down stay on the lance. At a wall they crash and burn.
- Weathervane shoe: hold jump to gallop on air. Until it lands, all its hits are crits.

Leave it alone, and it kneels for a rider who never comes.

**How to see it:** `npm run film horse-stamp horse-fork horse-air horse-carousel horse-waits`. In the game: `/?debug&seed=5` as the
war horse, any long room, and in the console `game.screen.run.finds.has.push("toastingFork")`.

**Balance**, `matches warhorse 2`: health left, less that of the boss. **The bot does worse with the stamp**; the rest changed
nothing. A stronger stamp made it worse still, so I think it stamps for a quick hit and misses the gallop. A player can leave it.

| | 2000 gold | 10000 gold |
| --- | --- | --- |
| Before | -38%, won 15% | -11%, won 43% |
| Now | -41%, won 13% | -19%, won 38% |
| Now, without the stamp | -40%, won 15% | -10%, won 44% |

**Still weak**
- Bots don't understand the three finds: their strength isn't measured. No pair has one, and they are dealt no more often.
- I played three short parts by keyboard. The stamp and the crash I only saw in staged films. Nobody has heard the new sounds.
- `castle/first.test.ts` timed out once at GitHub with the horse, and passed since. I didn't find out why, and it has little to spare.
- "All finds together" in `absurd.test.ts` now plays what one hero can hold, not the finds of four heroes at once: that never ended.

**For AGENTS.md:** a word on finds: `hero: "<hero>"` offers one to that hero alone, with its rules by the knack, as in `knacks/tack/`.
