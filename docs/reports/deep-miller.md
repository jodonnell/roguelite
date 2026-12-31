# The miller, played to the bottom

The clip is `docs/shots/deep-miller/play.mp4`; `flour.jpg`, `sails.jpg`, `pepper-and-dough.jpg` and `sneeze.jpg` are beside it.

**Only he can do this:** hang a cloud in the air, choose where it goes and when it goes up, and ride the boom with his stone raised.

## Three weak things, and what they are now

1. **A tap and a held blow did the same to flour:** both lit it. Now a tap shoves the cloud three to five cells on, over whoever is
   there, and only what he holds back strikes a spark. So each fight asks: leave it there, send it on, or blow it up?
2. **A lit cloud didn't say how far it gets.** Now a ring of panes runs out to just where it will hit. Blue and thick is a great one.
3. **His own boom knocked the raised stone out of his hands.** Now he flies with it, and can shake the floor where he lands.

## Three finds for him alone

- **The Wrong Mill:** there is pepper in the flour. Who stands in it sneezes, and that sets it off. He needs no stone for it.
- **Clinging Dough:** a cloud sticks to the first who meets it and goes along, one on each: a bomb that walks to its friends.
- **Runaway Sails:** the turning stone lifts him. He hovers so that the stone still gets those below; up climbs, down lands. The sails
  slow down before the wind is gone, after about three seconds.

And a gesture: when he has stood still for a while he has to sneeze, and flour flies out of his beard.

## How to see it

`npm run film miller` films all of it. In the game: open it with `/?debug`, and once a miller is your heir, put
`game.screen.run.finds.has.push("runawaySails")` (or `"wrongMill"`, `"clingingDough"`) into the console, and hold V.

## Balance

`npm run balance heroes miller`, 14 runs each. How many got to the boss, and how many rooms were cleared:

| gold spent | before    | with the new flour | with the finds too |
| ---------- | --------- | ------------------ | ------------------ |
| 0          | 36%, 3.4  | 29%, 4.2           | 36%, 6.4           |
| 600        | 36%, 3.9  | 29%, 5.2           | 36%, 3.9           |
| 1800       | 50%, 5.1  | 57%, 6.8           | 57%, 7.0           |

17, 16 and 18 of 42 got to the boss, and none won, before or after: no difference that so few runs could show. The bots don't
throw flour, so they say nothing of how strong the finds are in good hands.

## What is weak

- One of his three finds turns up seldom: they are 3 among 24. Maybe a hero's first bundle should always hold one of its own.
- A foe that his boom throws at him still hurts him when they touch. It was so before.
- Holding V throws a handful first, and the stone lights it. With the sails that is a fine start, but it costs flour.
- The sneeze in his beard isn't heard. That of the pepper is.
- Nobody has played it by hand: I scripted his keys in the browser and looked at the pictures. How the sails steer is a guess.

## For whoever joins the branches

- `hero` in `find.ts` and `canTurnUp` are the same lines as on `claude/deep-angler`. Doorward and warhorse call it `only`.
- Changed: a test of the boom in `miller.test.ts` (it lit flour with a tap), and one in `spellbook.test.ts` (not all finds are for all).
- For AGENTS.md, a new point: "**A find:** `src/sim/finds/` and `src/draw/finds/`, with a scene for its card and a voice in
  `src/sound/finds.ts`. With `hero` only that one is offered it."
