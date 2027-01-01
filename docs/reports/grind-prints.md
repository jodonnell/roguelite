# Blueprints: found, carried, bought

Only bots and films have seen this: **nobody has felt any of it.** Pictures and a clip of 15 seconds: `docs/shots/grind-prints/`.

## What is different

- **Finding:** it unrolls over your head, in more light, and rings higher the finer it is. The plate says what it does, what it costs at home, and "If you fall, it is lost".
- **Carrying:** it rides on your back, rolled up, for all to see. In a room with a way home it glows, and the basket says "Go home with 412 gold and 2 blueprints". With little health left it trembles. If you fall, it flies off and goes dark.
- **Home:** the page after the run says what is missing: "Knocker Cap: 60 gold short".
- **Buying:** the wardrobe first says what you can count in a fight: "Candleback falls to 3 blows, not 4", or "needs 5 hits to fell you, not 4". It compares with what is worn now, and says what it takes the place of. Until now it compared with nothing on, so a piece looked better than it was. Once paid for, the sheet turns over and is the piece, with three knocks of a hammer.
- **Where they are:** until the family has brought home one of a tier, each castle has one in that part, as before. After that, every other castle. So what is lost early is there again for the next heir.
- **Ladder Boots and Tiptoe Shoes** gave 3% speed and a 7% higher bounce in lead, for 180 gold. Now the one plunges much harder, and the other gives health and more speed.

## Measured: 12 families of decent bots

|                                 | Before                      | Now, joined with main       |
| ------------------------------- | --------------------------- | --------------------------- |
| First one home with heir        | 3 (2 2 2 2 2 3 3 3 3 5 6 6) | 3 (2 2 3 3 3 3 3 3 4 4 6 7) |
| First one made and worn by heir | 4                           | 4 (one family never, by 7)  |
| After that, one home            | every 0.8 runs (57 runs)    | every 2 runs (41 runs)      |

- These are other families than before, the bots now go home with one when hurt, and main has new prices. So not all is my doing. **Felt:** in 97% of cases (piece, hero and tier) something one can count changes: blows, hits, dashes, plunges. Only Cold Slippers don't. That is counted from the rules, not felt by anybody. A first one in the nearest treasure room didn't get home more often (9 of 40 heirs, 12 without), so I took that out again.

## Keeping it in a fall? I left it as it is: lost

- **For keeping it:** of 76 found, 33 were lost, by bots that turn back when hurt. The gold of a fallen heir partly comes home, a blueprint never does.
- **For losing it:** it is the one thing that makes you choose between the basket and one more room, and the next castle has another. **In between, if it hurts too much:** keep only the very first one of a family.

## Changes to what others share

`mettle.ts` (`foeMettleIn`, no number is different), `view.ts` (a layer), `homeward.ts` (words), `summary.ts` (one line), `cues.ts` ("pieceMade"), `prize.ts`, `balance.mjs` (`npm run balance blueprints`, with `heirs=` and `from=`), and the bots: who carries a blueprint and is hurt now goes home.

## For AGENTS.md

- At "Adding to the game": **A piece of gear** is in `src/sim/gear/sets/` and `src/draw/gear/sets/`. `MIGHT` in `tiers.ts` says how strong a tier is, `PRICES` in `wardrobe.ts` what it costs, `ground.ts` where blueprints lie, and `felt.ts` what is told of it.

## Left

- Weapons in the rack still only have their one line: they don't say what one can count. Brass and amethyst were no better than feathers for their gold in the last report. I didn't measure that again.
