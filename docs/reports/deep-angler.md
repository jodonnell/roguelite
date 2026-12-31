# The angler, once more

![The worm pulls the angler to a crab](../shots/deep-angler/worm.jpg)
![The pike comes home on its string](../shots/deep-angler/string.jpg)
![The crew has hats, and bites](../shots/deep-angler/crew.jpg)
Also `cards.jpg` and the clip `finds.mp4`, in `docs/shots/deep-angler/`.

## The three weakest things, now mended

- One threw whatever lay on top, and the spell key did nothing with a full boat. Now it turns the load: one chooses what to throw.
- A passenger hopped off without a warning. Now it kicks harder and harder first: seen, heard, and shown in the gauge.
- Fishing kept its catch a secret. Now it peeks out of the water, and is dim in the next slot of the gauge.

## Three finds that only the angler is offered

- **Worm with Ambitions:** the line reels in foes from far away. Heavy ones reel the angler in, who skis to them.
- **Homesick String:** what is thrown comes back to the boat, and hits whoever is in its way.
- **Bosun's Whistle:** whatever rides on the boat gets a hat, bites near foes, and stays until the fight is over.
- **And a gesture:** while the angler stands idle, it rocks whoever rides on its boat.

## How to see it

`npm run film angler`, or the angler in any room with foes, such as the Laid Table. `/?debug&seed=5` has a bellguard first.

## Balance (`npm run balance heroes matches angler`)

About as strong as before. Reached the boss with 0, 600 and 1800 gold: 93, 71, 71% before, 79, 79, 64% after. Boss fights won:
25% before and 18% after with 2000 gold, 40% and 45% with 10000. Those are few runs each, so such steps are chance as well.
The last two small changes (the rocking, and riders that turn to whom they bite) came after it.

## Weak

- The bots weren't taught to choose a load or to use the finds, so how strong each find is has not been measured.
- Nobody has listened to the new sounds. The browser here drew one picture a second: I judged the play from films, not by feel.
- `npm run balance finds` also gives these finds to other heroes, for whom they do nothing.
- The bites of the crew hit softly, and their numbers are small. The whistle is the plainest of the three emblems.
- **For AGENTS.md,** under "A knack": "A find with `hero` is only offered to that hero, and changes its knack: see `src/sim/finds/homesickString.ts`."
