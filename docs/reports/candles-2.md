# Three new candles for the gate

There are 13 candles now. The new ones are each a rule, not a number.

- **The Short Wick** (the dark). Near enemies your light burns down. A hit feeds it. When it is
  out, claws of night close in around you for a second, and then bite. A hit in time drives them off.
- **The Second Helping** (the lords). When a boss is hurt, a soup bowl with wings flies in to heal
  it. Any blow breaks the bowl, and you get a cake instead. At most four come in a fight.
- **The Turnkey** (the way through). The boss's door has two locks. Two enemies in two halls have
  the keys, and the map shows where. Whoever is hit throws the key to another: catch it in the air,
  or fell who has it. A key is never lost, whatever happens to its enemy.

`test/sim/candles/pairs.test.ts` plays each with each other candle, one boss and one castle.

## How to see it

- Films: `npm run film key-caught`, `key-thrown`, `key-map`, `locks`, `soup-served`, `soup-broken`,
  `wick-bites`, `wick-fed`, `wick-and-dim`. Each has its room and its hero.
- Pictures and a clip are in `docs/shots/candles-2/`.
- In the game they are 4th, 7th and 9th in the row at the gate, so a family needs some wins for them.

## Mended

- After a hard look: the key was too fast and too dark, the locks hung behind the hero, the small map
  didn't show keys far away, and the bowl looked like a clam and gave the hall color too soon.
- An older bug that a bot found: the Doorward got stronger each time he took the same weapon again
  with his door set down, until hits healed him.

## What is weak

- Only bots and staged films have played them. How hard they feel needs a person, the Short Wick most.
- A key flies through ceilings and walls. In a low room it can't be caught at the top of its way.
- In 1 of 36 longer bot runs the hero was in a wall of `toothyPassage` for a step (seed 2010,
  wandering hands, step 2761). I didn't look into it.

## For AGENTS.md

A line on candles is missing: "**A candle:** `src/sim/candles/`, its person in `src/draw/candles/folk.ts`,
what it tells in `src/draw/effects/candles.ts` and `src/sound/candles.ts`. The order in `index.ts` is the
order at the gate, which has room for 13."
