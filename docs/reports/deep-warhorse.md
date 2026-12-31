# The war horse, played to the bottom

![Fork, crash, air and stamp](../shots/deep-warhorse/four-moments.jpg)
![Its three finds, as cards](../shots/deep-warhorse/cards.jpg)
Clip: [stamp, fork and air](../shots/deep-warhorse/stamp-fork-air.mp4).

**Only this hero** saves up speed and has to choose what to spend it on: ride on, joust, wheel round, leap over, or now stamp.

## The three weakest things, mended

1. **At full tilt its key did nothing.** Of 389 presses that the game refused a bot, 180 were at full tilt. Now it stamps to a
   stop and throws up whoever is near, without a horseshoe.
2. **The run-up couldn't be seen.** Two reins of light now close in on the lance, and meet when it gallops.
3. **A near miss with all horseshoes on was wasted.** Now it sends the horse straight into a gallop.

## Three finds that only it is offered

- **Carousel ticket** (thorns): a wall turns its gallop round, and it rides on for as long as the key is held.
- **Toasting fork** (fire): whoever it rides down stays on the lance, up to three. At a wall they crash and burn.
- **Weathervane shoe** (crits): hold jump to gallop on air. Until it lands, all its hits are crits.

Leave it alone, and it now gets bored, then kneels for a rider who never comes.

**How to see it:** `npm run film horse-stamp horse-fork horse-air horse-carousel horse-waits`. In the game: `/?debug&seed=5`, as the
war horse, any long room, and in the console `game.screen.run.finds.has.push("toastingFork")`.

## Balance

`npm run balance matches warhorse 2`: its health left, less that of the boss, on average over the five bosses.

| | 2000 gold | 10000 gold |
| --- | --- | --- |
| Before | -38%, won 15% | -11%, won 43% |
| Now | -41%, won 13% | -19%, won 38% |
| Now, without the stamp | -40%, won 15% | -10%, won 44% |

So **the bot does worse with the stamp**, and the rest changed nothing. A stronger stamp made it worse still (-46% and -18%), so I
think that it stamps for a quick hit and misses the gallop. A player can leave it, but whether it helps one isn't measured.

## Still weak

- The bots don't understand the three finds, so how strong these are isn't measured. `npm run balance finds` lists them too,
  though they do nothing for another hero. No pair has one of them, and they are dealt no more often than others.
- I played by keyboard for three short parts only, and saw the stamp and the crash in staged films, not in that play.
- The new sounds were written, but nobody has listened to them.
- Bots cross the castles with little time to spare: `castle/first.test.ts` timed out once at GitHub with the horse, and passed since.
  Why, I didn't find out. Castle 158 takes the new horse 33139 steps of 36000, and the old one 24630.

## For AGENTS.md

It has no word on finds yet. What I'd add: `only: "<hero>"` in a find offers it to that hero alone. Its rules then go next to the knack, as in `knacks/tack/`.
