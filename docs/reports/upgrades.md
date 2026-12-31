# Upgrades

The tail has 18 feathers now, 10 of them new. The new ones are closed at first: a dark shape, with a hint of what the family has
to do. Pictures are in `docs/shots/upgrades/`.

## The ten

| Upgrade                      | What it does                                                                      | Opens after               | Levels, price, growth |
| ---------------------------- | --------------------------------------------------------------------------------- | ------------------------- | --------------------- |
| **The Spare Egg**            | Whoever falls hatches again, once in a run. An egg beside the health shows it.    | Thick Porridge, 3 lights  | 2, 300, × 2.6         |
| **Bramble Garters**          | A dash hurts each foe that it goes through.                                       | Swallow Ribbon, 2 lights  | 3, 240, × 2.4         |
| **The Careless Match**       | A plunge sets light to the floor on both sides. Each flame burns one foe.         | Heavy Heels, 1 light      | 3, 220, × 2.3         |
| **Jar With a Loose Lid**     | Fireflies get out by themselves as the hero swings. It needs no key.              | a castle won back         | 3, 420, × 2.4         |
| **Third Time's a Charm**     | Every third swing flies on by itself.                                             | three castles won back    | 3, 480, × 2.3         |
| **The Helm That Answers**    | Bellguard: a hit rings back at all who are near.                                  | a Bellguard was sent in   | 3, 260, × 2.3         |
| **Second Helpings**          | Foxglove: a firefly flies on from foe to foe.                                     | a Foxglove was sent in    | 3, 260, × 2.3         |
| **Grandmother's Long Look**  | Grandmother: after a moment of standing still, the next blow is much harder.      | a Grandmother was sent in | 3, 260, × 2.3         |
| **Somebody Else's Pocket**   | Magpie: more damage from behind, and the foe's gold falls out, once from each.    | a Magpie was sent in      | 3, 260, × 2.3         |
| **Sourdough Spine**          | Miller: no hit stops a swing that has begun, and each costs less health.          | a Miller was sent in      | 3, 260, × 2.3         |

- So a family has five to look forward to by trying each hero, three by lighting others, and two by winning.
- When a feather opens, its veil breaks as soon as the family looks at the tail.
- **After a run**, a line below the family's window says what is new or can be lit now, and for what the least gold is missing.
  With enough gold for everything that is open, it shows the next dark shape and its task instead.
- Prices are on the scale of `claude/rooms`, whose own prices for the old eight are as they were merged.

## With weapons that are found

All ten work with each weapon. Where it matters:

- The third swing flies up from a thrust that goes up, and is as hard as a blow that was held back.
- Her patience lasts for as long as a blow is held back.
- A pretzel picks pockets on its way home.

## With finds

I tried each of the ten with each of the twenty finds, and compared what both together take from foes with each alone.

- **The egg and A Spare Tomorrow** are used one after the other: first the egg, and the other is kept for the next fall.
- **The match** burns as much as ever beside the kettle and the comet.
- **The third swing** is one more hit for the metronome, and no more than that.
- The crown doubles all of it, and the purse and the echo add their part to it, as they do to each hit.
- **One thing was wrong, and is mended:** the clock that runs late gave back half of the last wound on top of what the egg
  hatched with, and then took older wounds from the new life. It forgets them all now when the egg hatches.

## How it was tried


- All rules have tests that failed first: `test/sim/tricks.test.ts`, `upgrades.test.ts` and `legacy.test.ts`.
- I looked at nine of them in the browser, in staged fights. The Miller's has nothing new to be seen, and only its tests.
  `npm run check` and all nine browser tests pass.
- The bot's decent families, 20 of them: next to the lone Tollcrab their first win came with heir 6 in the middle, as before.
- Now that `main` has the duo of the organ loft, it comes with **heir 2, and heir 1 wins 35%** without any upgrade. That is the
  same on `main` without my work (also 35% and heir 2), so the duo is too easy, and not the tail. It is worth a look.
- The tester played 80 seeds (fewer with its slow hands), with these upgrades, the weapons and finds. What it found was its own:
  it didn't know that finds cost gold, nor held a sturdy hero sturdy as it took a weapon. Now it finds nothing wrong.
  In 100 earlier runs of the expert, before the weapons came in, one coin once lay outside of a room (seed 5023). I didn't
  look into it.

## What is weak, worst first

- **Nobody has played with them yet.** The strengths are guesses, checked by a bot that doesn't use all of them: it never dashes
  through a foe on purpose, nor stands still, so Bramble Garters and the Long Look brought it nothing at all.
- **The jar and the egg are the strongest** of the new ones for the bot: 71% and 75% of its heirs came to the boss with two
  levels, 63% with none, and 79% with the whetstone. With 24 runs each, only large differences mean something.
- **Third Time's a Charm comes late**, after three won castles. The bot's families stop at their first win, so nothing measured
  what a family is like that has it.
- The pocket opens only for a foe that looks away. Those that are awake turn round fast, so it takes a dash through them, or
  one that is in the middle of its attack.
- I have not heard the new sounds, only made them.
- 12 feathers of the tail are still empty.

## Changed outside of my job

- **Rules:** `tricks.ts` is new and holds what the upgrades do. `hurt.ts`, `hits.ts`, `strike.ts`, `stepShots.ts`, `shots.ts`,
  `spell.ts`, `loot.ts`, `hero.ts` and `run.ts` have a few lines each. A hero without upgrades moves and hits as before.
- `finds/lateClock.ts`: it forgets its wounds when the egg hatches.
- `heirs.ts`: upgrades change the stats in the order of the registry, and no longer in the order in which they were bought.
- `effects.ts`, `shots.ts` in `src/draw/`, and `src/sound/play.ts` have what is new to be seen and heard.
- **The bot and the tester lost all upgrades when they took a weapon**, because they didn't tell the run its levels. They do now,
  so the numbers in `balance.md` that were measured with weapons may be a little too low.
- `test/sound/cues.test.ts` chooses an upgrade by its name, as the arrow led to a closed one.
