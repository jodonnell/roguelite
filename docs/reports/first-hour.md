# The first hour, mended

Each finding of `play-beginner.md` was checked first. Only bots and tests have played this: nobody has felt it.
Before (left) and after (right) are in `docs/shots/first-hour/`.

## What is different now

1. **The hen** (`hen.jpg`) opens on a feather that can be paid for: the one chosen last, or the dearest that is felt in the
   next fight. Enter buys it, and the page goes on to the next. Esc goes to the door, and the door says so. With too little
   gold, Enter sets out as before.
2. **Walks Like a Giant** (`giant.jpg`): no stone in a room without foes, and none as the run begins.
3. **Hints** end with their room, and come back once if they were seen for less than 2 seconds. Nothing hangs over a window
   that teaches (`drum.jpg`, `pantry.jpg`): the portrait and the lamp of the unseen jar are now only in the room with the
   giant's table, and two windows moved off the foes that wait there.
4. **Who took the gold** (`gold.jpg`): "Where its 161 gold is now": 40, 81 and 40. What was in the boots stands apart. The
   page of the heirs says what the Vespergilt is, until the family has met it.
5. **The flower** (`flower.jpg`) is explained once, after the first fight won.
6. **The first room** only teaches how to walk. What the purse has to say waits for the second.

Left alone, as asked: that heirs 2 to 6 get less far (part-1).

## What others share, each in a commit of its own unless it says otherwise

- `src/sound/cues.ts`: a purchase is heard also when the page moves on by itself.
- `src/sim/secrets/lay.ts`: where two small secrets may be in the first castle. In commits with the windows and their test.
- `src/session/game.ts` and the new `lead.ts`: where the hen opens, and Esc on it. In the commit of the hen.
- `scripts/film/scenes.ts`: two lines for the scenes `first-...`.
- Tests that set out from the hen now press Esc first (`game.test.ts`, `recorder.test.ts`).

## To change in AGENTS.md

- Under "A room": "A window that teaches (`src/draw/lessons/`) needs room for its keys: `lessons.test.ts` says what is in the way."
- Under "An upgrade": "The hen opens on the dearest that is felt: one that does nothing yet goes into `WAITS` in `lead.ts`."

## Left to do

- "Hold for the whole map" can come in the middle of a fight, when no foe is near. It should wait until the room is won.
- The purse's line comes back in up to three rooms, if each is left quickly. It should count what was read.
- The flower's line can be seen twice, if the first room is left within 3 seconds.
- The flower's line and when hints end have only pictures or tests of a part, not of the whole.
- Somebody should see whether Enter buys something that they didn't mean to: the page leads there now.
