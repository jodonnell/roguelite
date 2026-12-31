# The grandmother, deeper

Pictures and a clip (13 seconds) are in `docs/shots/deep-grandmother/`.
**Only she can do this:** sew two foes together and have them crash. Her choice in each fight: fetch the one that hangs on her
thread, or sew on another one first.

## The three weakest things, and what became of them
1. V at a foe that already stood at the tip of her rapier did nothing, so two seldom crashed. Now the needle goes on to the next foe
   there. In the same six runs of the bot, 54 crashes instead of 38.
2. Nobody could see whether V would throw or tug. Now a needle sticks in the ball on her back while V throws.
3. Her words didn't say what she is for. Now: "Sew two together, then tug: they crash".

## Three finds that only she is offered
- **A Length of Cheese Wire:** her thread is a wire that cuts whatever crosses it, and her needle goes through everybody.
- **The Cat's Idea of Help:** whoever she tugs is rolled into a ball. Hit it, and it bowls the others over.
- **The Thimble of a Small Knight:** a tug makes her fly through all that she has sewn, with the thimble as a helmet, and all her
  yarn comes home. It works together with the cat.

**A small gesture:** when she falls, her ball of yarn rolls away and unwinds. She holds on to the end.

## How to see it
- `/?debug&seed=5`, set out as the grandmother, and in the console: `game.screen.run.finds.has.push("catsHelp")`, or
  `"cheeseWire"`, or `"knightsThimble"`. Any room with two foes will do.
- `npm run film granny-ball granny-thimble granny-wire granny-falls`, and `npm run sheets scenes grandmother` for the cards.

## Balance
126 runs of the bot before, and 126 after: she reaches the boss in 54% and 59% of them, which may be chance, and clears 4.7 and 5.5
rooms. She wins none, as before. So she may have become a little stronger, mostly with much gold spent. I changed no numbers for it.
`npm run check` passes on the VM. I didn't wait for the tests at GitHub, as I was told that they are queued up.

## What is weak
- A riposte works after any step back, also when no blow came. So stepping back is never wrong.
- That she can swing on her thread is told nowhere, and foes hardly ever trip over it.
- The three finds are 3 of many cards, so in a run one often sees none of them.
- I played them with keys in the browser and looked at films. The bots don't know them, and never aim a ball at anybody.

## For AGENTS.md
- Under "Adding to the game": a find with `only: "<hero>"` is offered to that hero alone.
- A hero's scenes for `npm run film` are in a file of their own, such as `scripts/film/grandmother.ts`.
