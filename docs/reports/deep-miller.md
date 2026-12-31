# The miller, played to the bottom

Clip: `docs/shots/deep-miller/play.mp4`, with four pictures beside it. **Only he can do this:** hang a cloud in the air, choose
where it goes and when it goes up, and ride the boom with his stone raised.

**Three weak things, mended**

1. A tap and a held blow both lit flour. Now a tap shoves the cloud on, and only a held blow lights it: leave it, send it, or blow it up?
2. A lit cloud didn't say how far it gets. Now a ring of panes runs out to just there. A blue and thick one is a great one.
3. His own boom knocked the raised stone out of his hands. Now he flies with it, and can shake the floor where he lands.

**Three finds for him alone**

- **The Wrong Mill:** pepper. Who stands in his flour sneezes, and that sets it off, without the stone.
- **Clinging Dough:** a cloud sticks to the first who meets it, one on each: a bomb that walks to its friends.
- **Runaway Sails:** the turning stone lifts him for about three seconds. Up climbs, down lands. The sails slow down before that ends.

And a gesture: when he has stood still for a while he sneezes, and flour flies out of his beard.

**How to see it:** `npm run film miller`. In the game, open it with `/?debug`, and once a miller is your heir, put
`game.screen.run.finds.has.push("runawaySails")` (or `"wrongMill"`, `"clingingDough"`) into the console, and hold V.

**Balance:** `npm run balance heroes miller`, 3 times 14 runs. 17 of 42 got to the boss before, 16 with the new flour, 18 with the finds
too. None won, before or after. The bots don't throw flour, so they say nothing of how strong it all is in good hands.

**What is weak**

- His finds turn up seldom: 3 among 24. Maybe a hero's first bundle should always hold one of its own.
- A foe that his boom throws at him still hurts him when they touch. It was so before.
- Holding V throws a handful first, and the stone lights it. That costs flour.
- The sneeze in his beard isn't heard. That of the pepper is.
- Only scripted keys and bots have played it, and mostly in one room. How the sails steer is a guess.

**For whoever joins the branches:** `hero` in `find.ts` and `canTurnUp` are as on `claude/deep-angler`; doorward and warhorse call it
`only`. Two old tests changed: a boom in `miller.test.ts` (lit by a tap), and `spellbook.test.ts` (not all finds are for all).
For AGENTS.md: "**A find:** `src/sim/finds/` and `src/draw/finds/`, with a scene for its card and a voice in `src/sound/finds.ts`.
With `hero` only that one is offered it."
