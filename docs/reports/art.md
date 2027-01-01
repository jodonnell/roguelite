# Art director

The whole game was to look as if one master of stained glass had made it. This is what I found, what I mended, and what is left.

## What there is

- **The standard,** `docs/art/standard.md`: what makes the bellguard good, measured, and the same for rooms, things, pages and
  effects. How bright each may be, what each color means, and how a hero stays seen before every wall.
- **The sheets,** `npm run sheets`: all heroes, foes, folk, things, rooms and pages on a few large pictures, on dark and on light,
  drawn by the game itself. It goes through the lists of the game, so whatever is new is there without being told. Add names to see
  only those: `npm run sheets rooms giantTable`. Each room says how bright it is. All rooms take some 15 minutes on a cloud VM.
- **All glass is painted.** Shots, furniture, traps, finds, spells, badges and quirks were flat beside the figures, as glass was only
  painted where it said so. Now it is, unless it says "plain". The older way of coloring is gone.

## What I mended

| Was weak                                         | Now                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Huffkin and Dame Treble, a box and a pipe        | Drawn anew, with faces that can be read ([picture](../shots/art/duet.jpg))                                   |
| White eyes on finds, furniture, folk and quirks  | Amber, and red only while they strike                                                                        |
| Red combs, crabs and sleeves that hurt nobody    | Other colors: red means danger, and nothing else                                                             |
| Won rooms with a small window were still dark    | Their walls light up ([before above, now below; the arrows are of claude/depth](../shots/art/won-rooms.jpg)) |
| The hive was gold all over, as is what holds     | Cold plum wax. Gold is ledges, honey and coins                                                               |
| Under the giant's table there was nothing to see | Somebody lives in the wainscot, with a light on                                                              |
| Emblems and fine frames had lead too thick       | Lead as on figures, and none on the finest tips                                                              |
| Keys on the fire of the page of what is kept     | A dark plate behind them                                                                                     |
| Four new heroes were missing on the title        | All nine stand before the castle, in two rows                                                                |
| "Quit" lay on the frame of the title             | All three choices lie on the meadow                                                                          |

The clip is [won.mp4](../shots/art/won.mp4): The Soup Well is won, and lights up pane by pane.

## The second round

**The light of a window falls on whoever stands in it.** In a won room, heroes, folk, jars and chests take the color of the pane that
the light came through: green under the tree of bells, violet at the organ. Before is left, now is right:

![A miller and a cloche, before and now](../shots/art/light.jpg)

[light.mp4](../shots/art/light.mp4) shows three of them walk through it. In a fight next to nothing of it is seen, so foes stay as
they were.

It is one more rectangle and one look at a texture for each pixel. Without a graphics card a frame took about 15% longer. I had no
real card to measure on. If frames are late, the game turns to its simple light by itself, and that does without it.

| Was weak                                         | Now                                                                                         |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Candles that looked alike                        | The small hours are an hourglass, and wax is a cake with a seal. The find stays a candle    |
| Blank heads in the family's rose window          | A hat, a bun, a bell, a beard and a beak                                                    |
| The great window hid who stood before it         | Its foot is a third darker, up to about three times the height of a hero                    |
| `flueClimb`, 39 when won                         | 42: the moon shines down the flue, and sparks go up ([picture](../shots/art/lit-rooms.jpg)) |
| `lostProperty`, 40                               | 44: a lamp behind the shelves                                                               |
| `tooManyDoors`, 42                               | 43: light behind and under each door, each with a color of its own                          |
| `giantTable`, 42                                 | 46: a brighter moon, candle and mouse houses                                                |
| The jelly was as bright as a foe                 | Bottle green until the room is won                                                          |
| The gray gallery, 39 in a fight, and ribbons, 45 | 35 and 40                                                                                   |
| New pages and upgrades were on no sheet          | The gate, the chronicle, the day, an ending and all upgrades are on that of the pages       |

The great-aunt was never a candle: she has a bonnet, spectacles and a bag. My first report was wrong there, and she stays.

The ten candles, the new finds and the upgrades hold up beside the rest, and I changed nothing in them.

## The third round

**The hall of a boss comes alight as the boss loses health.** With the first third the middle of the great window shines, with the
second all of it, and with the last blow the whole hall. Each hall has walls of its own now, which catch some of that light: a belfry,
ranks of pipes with one missing, and quilts among sacks of down. Left is before, then a boss with all of its health, and with a third:

![The three halls](../shots/art/halls.jpg)

[thirds.mp4](../shots/art/thirds.mp4) shows it in motion, and after that a room by the light of The Dim Relation.

- **Supper for One** has light behind the far side of the tablecloth, on which the two places are laid in thread. On the floor are his
  slippers, those that he put out for a guest, and a spoon. In a fight the room went from 23 to 29. Before and now:

  ![Supper for One](../shots/art/supper.jpg)

- **The Dim Relation:** a room starts dark, and whoever falls gives a slice of its window back, until all of it shines. The dark lies
  behind the foes now, so they and their warnings are always seen. Left is before, with two fallen; then now, with none and with two:

  ![The Dim Relation](../shots/art/dim.jpg)

- **Heroes are who they are.** Of all that one wears the finest two are seen, and nothing on its head. Honey runs from the weapon, and
  the eggshell crown hovers over the hat. Above before, below now, with the same things on, but for the crown,
  which I only put on them below:

  ![Five heroes with all they can wear](../shots/art/worn.jpg)

| Brightness                   | All health | A third gone | Two thirds gone | Won |
| ---------------------------- | ---------- | ------------ | --------------- | --- |
| The bells of Tollcrab        | 25         | 34           | 45              | 68  |
| The organ of the two         | 27         | 39           | 50              | 75  |
| The loft of the Eiderdowager | 32         | 42           | 52              | 78  |

The first three columns are of the whole picture with its bars, so they are a little higher than those of the sheets.

## The fourth round

- **The hall of the Hundredwight has walls of its own** (`characters/weighHouse.ts`): at both sides a cabinet of drawers up to the
  roof, where all that was ever weighed is put away. Its panes catch the light of the thirds. Nothing was added between them, and no
  weights stand on it, as those are what one has to look out for. ![Before and after](../shots/art/weigh-house.jpg)
  On the sheets it is 27 in the fight and 62 when won. The mean of the whole picture went from 14 to 19 with all his health, from 25
  to 35 with two thirds gone, and from 36 to 53 when won. That is a plainer measure than the one of the table above.
- **The toy engine is not flat.** In `docs/shots/traps-2/nursery-line.jpg` it is the plain sketch that stands in for glass until it is
  painted: the picture was taken too soon. Painted, it belongs to its wagons, so I left it as it is.
  ![The engine](../shots/art/nursery-express.jpg)
  On this slow machine, which has no graphics card, it took 1.1 seconds from a cold start, going straight into the room. In a run it
  is asked for from the room before. I didn't time that.
- **Three pairs of eyes were white or pale:** Osbert, the sound sleeper and the sleeping star. They glow now, as the standard asks.
- **Left as they are:** the other five new traps, the six new rooms, the eight hidden ones, and the spells. I looked at them on the
  sheets, and none is clearly below the standard. I didn't look at them moving.
  The five newest champions and the four newest weapons came in while I was at it: I saw them in pictures, and left them too.
- **The hall of the Stenotaph has walls of its own too** (`characters/recordHall.ts`), as he came into main just in time: the volumes
  that are full, as high as the roof lets them, alike on both sides of the fold. The eyes of the castle hung on a column and a wall,
  and now each looks in through a dark window. They were white and flat, and are dim amber lamps now (`castleEyes.ts`).
  ![Before and after](../shots/art/record-hall.jpg)
  On the sheets it is 25 in the fight. At his end it is 81, which is more than any other room: the page that lights up made it 76
  before. I left it so, as it is the end of the game.

## The fifth round

I looked at the sheets of heroes, foes, folk and pages, at some fifty rooms, and at the hunter, the basket, the cards, the feathers and
the map. Eleven things were the weakest. Each has a commit of its own, and pictures with before at the left or above:

| Was weak                                                                                       | Now                                                                                                                 |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| The hunter: with four hats, two cords and a purse nothing of it was seen                       | One hat on its head, one on each side, one cord ([picture](../shots/art/5-hunter.jpg))                              |
| The page of the heirs: a long tale lay on the name and on the gauges                           | Each has its own line ([picture](../shots/art/5-heirs.jpg))                                                         |
| The page after a fall: two loose white strokes, as the lost blueprints under them had vanished | The blueprints are seen, and struck out ([picture](../shots/art/5-lost-prints.jpg))                                 |
| The gate: candles that can't be lit yet were nearly black                                      | Dim, and one sees who they are ([picture](../shots/art/5-gate.jpg))                                                 |
| The chronicle: a bat over its neighbors, candles over the frame                                | Each picture in its pane ([picture](../shots/art/5-chronicle.jpg))                                                  |
| What hangs nearest to the eye was as bright as what one plays with                             | Darker, and the ladles don't look like coins ([picture](../shots/art/5-front-and-windows.jpg))                      |
| Pale panes were the brightest of the wall in a fight                                           | The sky behind all windows is a third darker while there are foes (same picture)                                    |
| Three rooms full of paper were too light                                                       | `quietPlease` 36 to 31 and 93 to 79 when won, `writingMachine` 41 to 37 ([picture](../shots/art/5-paper-rooms.jpg)) |
| Prices lay on the feathers next to them                                                        | Smaller, and smallest where there isn't enough gold ([picture](../shots/art/5-prices.jpg))                          |
| The bunting under ceilings had the gold of the ground                                          | Duller: bright gold is what one can stand on ([picture](../shots/art/5-ceilings.jpg))                               |
| The unrolled map had a thin violet line around it                                              | The gold frame that the pages have ([picture](../shots/art/5-map.jpg))                                              |

**In front, to stand on, and out:** ways out are plain in every room I saw: mint, with arrows and a lamp. What is to stand on has gold or an
icy edge, and since the ceilings are duller nothing else has that gold. What is in front was the weakest of the three, and is dark now.

**Good as they are:** the foes of the deeper parts, the folk, the heroes, the washing basket, the cards of a bargain, and the guard
room and the band room but for what the table says. The cloth of Supper for One stays light in a fight, as foes are seen against it.

**Not looked at:** the halls of the lords, the rooms that weren't among those fifty, and weapons, which claude/class-weapons is at.
Nearly all that moves I saw in single pictures, not in motion.

The sheets of rooms had stopped working, as the hunter in them looked for ways out that aren't there. They work again.

## The sixth round

- **Every upgrade is painted by hand,** all 43 with the purse in boots that came into main meanwhile, as the heroes are: light from one side, shade, and a few strokes of its own. An
  upgrade that one owns has a lit eye in the color of its branch. Lighting one glares, sends a ring of light out, and nudges the
  feathers around it. ![Before and after](../shots/art/6-upgrades.jpg) ![Lighting one](../shots/art/6-lighting-one.jpg)
- **No feather is cut by the frame.** One that has no room stays shut, and if something beyond the edge can be bought, a gold diamond
  at the frame says so. ![Before and after](../shots/art/6-feathers-at-the-edge.jpg)
- **The wardrobe:** what one wears has a halo, what can be bought has a dark tag with gold letters, and the rest steps back. The egg
  that leads to the hen is golden. ![Before and after](../shots/art/6-wardrobe.jpg)
- **The halls of the five lords.** I filmed most of the wind-ups and blows of each. Left is before:
  ![Before and after](../shots/art/6-halls.jpg)
  - The bells of Tollcrab were good, and I left them.
  - The organ loft had walls of red velvet, and red is danger. They are plum now.
  - The quilts of the drying loft were as colorful as the Eiderdowager. They are dark until she is beaten.
  - The great scales were louder than Hundredwight. Post and beam step back while he is there, and the pans stay bright, as one stands
    on them.
  - Stenotaph was pale before a pale book. The book is darker, and so are the eyes of the castle. The lords of ink that he reads out
    were darker than the wall though they hurt: they are lighter, and the one that swings has red light behind it.
- **The large map is of leaded glass.** Four panes are painted once, and each room takes its color from them. The little map in the
  corner keeps its plain paint, as it is too small for more. ![Before and after](../shots/art/6-map.jpg)

**How quick the page of the hen is,** before and after, in milliseconds for each frame on a machine without a graphics card:

| Upgrades that one owns | Before | After        |
| ---------------------- | ------ | ------------ |
| A few                  | 2.61   | 2.11         |
| Half                   | 2.02   | 2.03 to 2.55 |
| Most                   | 2.58   | 2.30 to 2.96 |
| All                    | 2.06   | 1.64 to 2.14 |

That is without what Pixi takes to draw it, and two runs differ by as much as before and after do. With that it was 4.3 to 5.4, and is
3.8 to 6.0. To paint all emblems takes 780 instead of 646 ms of a worker, once. The wardrobe takes 0.44 to 0.48 instead of 0.54 to 0.69.

## The seventh round

Everything that was added for clear reading, looked at together: 25 fights of bots in all parts, and seven of the lords. The edges, the
red of what hurts and the lips do their work. What was wrong was around them. The worst ten, left before and right now:

![Parts 1 and 2](../shots/art-7/fights-1-2.jpg)
![Parts 3, 4 and 5](../shots/art-7/fights-3-4-5.jpg)
![Lords](../shots/art-7/lords.jpg)

| Was wrong                                                                  | Now                                                                  |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Rooms were gray or black in a fight, and each part looked like the others  | The color stays. Dark glass comes up, and bright glass comes down    |
| Great solid things, such as the green hill, were louder than foes          | They hold back by half as much as walls, and their lips not at all   |
| The shape in the soot was the palest and largest thing in its room         | Less than half of its light until the room is won                    |
| Shut gates shone in blue and gold all through a fight                      | They shine as they slam, and then step back. Their locks stay bright |
| "The gates are shut!" said what the gates, a sound and the map say         | Once in a run                                                        |
| The combs of furniture were whiter than any ledge                          | The same ice as ledges have                                          |
| A ring at each foe that fell looked like the new one where something lands | No ring for that, and slimmer ones elsewhere                         |
| Lamps in the halls were brighter than the lord                             | Half of their light until the lord is beaten                         |
| The posts of the Bridegone glowed in the cream of the hero                 | Dark amber, and the violet chimneys are calmer                       |
| A ledge hid the name of the Bridegone                                      | Dark glass behind each name, and it fades less                       |

`npm run clear`, before and after, with the "lit" way of foes-clear in both:

| What is measured                | Before | After |
| ------------------------------- | ------ | ----- |
| Foes that are lost              | 12%    | 12%   |
| The same, in a wind-up          | 7%     | 6%    |
| The same, as they strike        | 14%    | 13%   |
| The hero, lost                  | 9%     | 9%    |
| How clear a foe is              | 3.02   | 2.86  |
| Middle brightness of four rooms | 13–16  | 23–28 |

So color costs a little of how far a foe stands out, and no foe is lost by it. Jars needed nothing more, as "lit" had darkened them
meanwhile. The standard has a chapter on fights now.

## What is weak, and what it should become

The weakest first.

1. **Guards with a cyan ring and gold balls** are as loud as what hurts, and four of them fill a room. That is for foes-clear.
2. **Flour and other large clouds of a hero** are the brightest thing in a fight, and lie over foes.
3. **`chimneyRow`, `twinTowers` and `bookStairs`** still lose a foe in four or five looks.
4. **The marks on the large map are plain paint** on rooms of glass: the gate, the basket, the jaws and the arrows. They are easy to
   read, so they should be painted without losing that.
5. **Two rooms of paper** are still a little over the 75 of the standard once they are won: `quietPlease` has 79, and `writingMachine` 78. In a fight `writingMachine` has 37, where 35 is the most.
6. **Hundredwight is blue before a blue window,** and only his outline and his light part him from it. Another sky would help more than
   less light.
7. **The four dark rooms have light now, but much stone around it,** so their numbers grew by little. More would need another shape.
8. **The ribbons** are still the brightest room in a fight. What is left is the ground, which has to be seen.
9. **The outer ends of Supper for One,** beside the legs of the table, are still dark in a fight.
10. **The title has places for eleven heroes** (`PLACES` in `title.ts`). Nine are there. A twelfth wouldn't be shown.

## What a person should judge

- On the TV: whether rooms have enough color in a fight now, or too much. It is one line, `HELD` in `src/draw/glass/scene.ts`: a
  smaller `lift` is darker.
- Whether one misses the ring at a foe that falls (`src/draw/effects/falls.ts`), and the words at the gates.
- Whether lighting an upgrade is a joy, or too much by the thirtieth time: `light()` in `src/draw/pages/hen/feather.ts`.
- Whether the gold diamond at the frame is understood as "there is more to buy out there".
- Whether the lords of ink are seen soon enough: `INKED` in `src/draw/oldLords.ts`.
- Whether the hunter is still funny enough with two hats less. They are `worn` in `src/draw/foes/vespergilt.ts`.
- Whether a fight is still light enough behind the windows: `OUTSIDE` in `src/draw/room.ts`.
- Whether prices that are too high can be read from a sofa: `TAG` in `src/draw/pages/hen/feather.ts`.
- Whether a boss is still seen at once when two thirds of its health are gone, above all Tollcrab, who is orange before orange. Less
  light is `STAGES` in `src/draw/glass/bossLight.ts`, and the swell with each third is `THIRD` in `src/draw/room.ts`.
- Whether one misses the hats that one found. They are only seen in the wardrobe now.
- Whether the light on the heroes is strong enough to be noticed, or too strong: `FALL` and `MOST_FALL` in `src/draw/glass/scene.ts`.
- Whether it is steady at 60 frames on a real computer, above all a laptop at full size.
- Whether won rooms are now bright enough, or have lost some of their night.
- Whether Huffkin and Dame Treble are still who they were.
- The page of what is kept: a piece that was chosen is lit, and the one looked at only has a frame. I read that twice.
- Whether the eyes of the castle, in the hall of the Stenotaph, are still seen enough now that they are dimmer.

## What I chose

- The light of a boss never goes back, also when it gets up again by the last candle.
- Of two things that are as fine as each other, that is seen which covers less of the hero. What was bought counts by its level.
- The dark of The Dim Relation keeps its rule and its words. Only what is seen changed, and eyes in the dark are gone, as all of a foe
  is seen.
- In a fight in the dark, those who are still to come count too, so the window is only whole with the last of them.
- The badge of the small hours is an hourglass and not a clock, as a find is a clock already.
- The light also dims a little what it doesn't color. If it only added, white hair and cloches lost their drawing.
- Bristow's glasses are amber and not white, as they are his eyes.
- The light of won rooms follows how much their windows let in, so a new room gets it without a number of its own.
- Painting all glass took about two and a half times as long as flat glass (30 against 11 seconds of a worker, for 458
  pictures). That was before look-b made the painter about 40 % faster. Workers do it, and the browser test of speed still passes.

## Changed outside of my job

- Seventh round, looks only: `src/draw/siege.ts`, `hangings.ts`, `hud.ts`, `furniture.ts`, `furniture/` (`combs.ts`, `flue.ts`,
  `washLine.ts`, `sootShape.ts`), `effects/falls.ts` and `sparks/sparks.ts`.
- Sixth round: `src/draw/pages/` (`upgrades.ts`, `wardrobe.ts`, `rack.ts`, `tag.ts`, `hen/`), `src/draw/hud/map.ts` and
  `wholeMap.ts`, `src/draw/oldLords.ts`, `furniture/greatScales.ts` and `castleEyes.ts`: looks only, but for feathers that stay shut
  at the edge.
- Fifth round: `src/draw/pages/` (`heirs.ts`, `gate.ts`, `broughtPrints.ts`, `hen/feather.ts`), `src/draw/deeds/index.ts`,
  `src/draw/hud/wholeMap.ts`, `src/draw/hunter/purse.ts` and `src/draw/foes/vespergilt.ts`: places, sizes and colors only.
- `src/draw/furniture/`: the eyes in `osbertsDoor.ts`, `soundSleeper.ts`, `sleepingStar.ts` and `castleEyes.ts`, and nothing else
  there.
- `src/draw/candles/`, `src/draw/view.ts`: the dark is a layer of its own, behind the effects and the foes.
- `src/draw/gear/dressed.ts`, `src/draw/upgrades/worn.ts`, `src/draw/finds.ts`: what is worn, by `src/draw/gear/seen.ts`.
- `src/draw/view.ts` and `src/draw/room.ts`: one layer more, between the world and the front, for the light that falls.
- `src/draw/room.ts`: how much a won room lights up, from `src/draw/glass/reward.ts`.
- `characters/honeyCellar.ts` and `characters/giantTable.ts`: colors, and the two lit houses. Nothing that holds was moved.
- `src/draw/pages/title.ts` and `keep.ts`: places and a plate, as above.
- `test/sim/foes/tollcrab.test.ts`: jumping over its claws is one test for each hero now, as all nine in one took longer than a
  test may at GitHub. It checks the same.
- `package.json`, `knip.json` and `tsconfig.json`: a line each for the sheets.

No box, time or number of the rules was changed.

**For claude/ci:** the browser test "past the boss" ran out of its 90 seconds at GitHub on 38ca0de2 of `main`, and on this branch after I
had merged that. The same commit took 66 seconds on `start`. Here both take 14 to 15 seconds, so it is the machine there and not the
light. I left the test as it is.

**Sounds:** each third of a boss could be heard as the window lights up: a low chord of glass that swells for a second, higher with the
second third. A slice of the window in the dark could be one note of it. Neither is there yet.
