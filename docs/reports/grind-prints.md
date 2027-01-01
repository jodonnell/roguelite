# Blueprints: found, carried, bought

Only bots and films have seen this: **nobody has felt any of it.** Pictures and a clip of 15 seconds: `docs/shots/grind-prints/`.
To film them: `npm run film blueprint-lead`, also `-carried`, `-danger`, `-falls`, `-home` and `-made`.

## What is different
- **Finding:** it unrolls over your head, in more light, and rings higher the finer it is. The plate says what it does, what it
  costs at home, and "If you fall, it is lost".
- **Carrying:** it rides on your back, rolled up, for all to see. In a room with a way home it glows, and the basket says
  "Go home with 412 gold and 2 blueprints". With little health left it trembles. If you fall, it flies off and goes dark.
- **Home:** the page after the run says what is missing: "Knocker Cap: 60 gold short".
- **Buying:** the wardrobe first says what you can count in a fight: "Candleback falls to 3 blows, not 4", or "needs 5 hits to fell
  you, not 4". It compares with what is worn now, and says what it takes the place of. Until now it compared with nothing on, so a
  piece looked better than it was. Once paid for, the sheet turns over and is the piece, with three knocks of a hammer.
- **Where they are:** until the family has brought home one of a tier, each castle has one in that part, as
  before. After that, every other castle. So what is lost early is there again for the next heir.
- **Ladder Boots and Tiptoe Shoes** gave 3% speed and a 7% higher bounce in lead, for 180 gold. Now the one plunges much harder, and
  the other gives health and more speed.

## Measured, with decent bots
- **Before:** first found by heir 2, first home with heir 3, first made by heir 4 (the middle one of 12 families). After that, 63% of
  57 runs brought one home.
- **Now:** the last measurement, of the game as it is joined with main, is still running. Earlier tries with half as many had the
  first home with heir 4, and then 39% of 51 runs, or 64% of 33 when bots go home with what they carry.

## Keeping it in a fall? I left it as it is: lost
- **For keeping it:** of 40 heirs, 22 found one and only 12 brought it home. The gold of a fallen heir partly comes home, a blueprint never does.
- **For losing it:** it is the one thing that makes you choose between the basket and one more room, and the next castle has another.
- **In between, if it hurts too much:** keep only the very first one of a family.

## Changes to what others share
`mettle.ts` (`foeMettleIn`, no number is different), `view.ts` (a layer), `homeward.ts` (words), `summary.ts` (one line), `cues.ts`
("pieceMade"), `prize.ts`, `balance.mjs` (`npm run balance blueprints`, with `heirs=` and `from=`), and the bots: who carries a
blueprint and is hurt now goes home.

## For AGENTS.md
- At "Adding to the game": **A piece of gear** is in `src/sim/gear/sets/` and `src/draw/gear/sets/`. `MIGHT` in `tiers.ts` says how
  strong a tier is, `PRICES` in `wardrobe.ts` what it costs, `ground.ts` where blueprints lie, and `felt.ts` what is told of it.

## Left
- Weapons in the rack still only have their one line: they don't say what one can count.
- Brass and amethyst were no better than feathers for their gold in the last report. I didn't measure that again.
