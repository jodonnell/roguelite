# What holds, and what is only painted

**Nobody has felt this.** I looked at pictures of all 101 rooms, and a bot walked and jumped in each. Movement is as it was.
**What was wrong.** The rules were right: the bot got into or through no stone, in any room. The pictures were not. Ledges that
one can jump through had a thick bright board, as if solid. Stone looked like the wall behind it. Ceilings had the gold of a floor.

**The language now** (`docs/art/standard.md`): a gold lip on a heavy body is solid. A slim pale comb can be jumped through, and has
nothing bright below it. What has neither holds nobody: it is dim while there are foes, and has its full color once the room is won.
**The script that stays:** `npm run solid`, for all rooms in about 90 seconds, or `npm run solid -- redPen`. It paints each
room as in a fight and compares it with the rules. Its marks, before and now:

| Looks like floor, holds nobody | Floor hardly seen | Wall hardly seen | Ledge looks solid | Edge not at the feet |
| ------------------------------ | ----------------- | ---------------- | ----------------- | -------------------- |
| 18,629 → 5,974                 | 7,570 → 4,377     | 5,384 → 1,443    | 170,925 → 355     | 33,387 → 0           |

**The worst thirty before**, by part, the number being the place. Pictures of the first ten are in `docs/shots/solid/`.

- **Part 1:** 8 scullery, 17 giantTable (gold ceiling and wall), 19 flueClimb, 20 backOfPictures (beams), 24 honeyCellar, 26
  underTheBed (moonlight like blocks), 28 crookedClimb, 30 soupWell.
- **Part 2:** 10 longShelves, 12 greatSpine (gold bands on the book), 14 danceFloor, 23 lowGallery, 25 guardedHoard.
- **Part 3:** 3 spikeWell, 5 dollsHouse, 7 hangingLamps, 11 mendingRoom, 15 atticBeams, 27 hungryLoft.
- **Part 4:** 18 bellRopes, 22 highNoon, 29 twoStairs.
- **Part 5:** 1 redPen (an inkwell with a golden lid that held nobody), 2 paperBridge, 4 pendulumLoft, 6 pageWell, 9 runOn (a bright
  page), 13 tornDays, 16 countingRoom, 21 quarterPast.

**Mended:** all thirty by the new language, and by hand the inkwell, the bands, the moonlight and the table. Also, outside the
thirty: false ramps in ovenDoor, hay painted too high in threeLofts, level ridges behind the open roofs, and 25 pieces of
furniture that held one but showed no edge, such as the seesaw and the chandelier.
**The room with the honey** (picture 11) is the only one whose plan I changed. It was full of loose stones and beams one cell
thick. Now it has its wall and three thick pieces, before a dark wall without gold. Every hero reaches all of its doors, and
6,000 random walks, jumps and dashes got into no stone. **eggTimer:** one sinks through the sand, so now one sees through it too.
**Left:** most marks that remain are windows and lamps, as in lateBreakfast, fineDesk and weighHouse, and floors at doors. The
hill of money in goldenNook is gold under gold. The script doesn't see furniture, traps or foes: I saw 20 rooms with theirs
in the browser, not all.

**Shared files changed:** in `src/draw/glass/` edges, decks, stone, recede, room and `characters/holding` and `openSky`;
`src/draw/furniture.ts`; `package.json`, `knip.json`; `test/sim/everySlant.test.ts`, which now goes through every room.
**For AGENTS.md,** under "A room": "Run `npm run solid -- <room>`: mock and heavy should be near 0. Furniture with `ledges` has a
`lip` in its picture or its name in `src/draw/furniture/combs.ts`."
