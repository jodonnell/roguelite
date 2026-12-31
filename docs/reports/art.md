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

## What is weak, and what it should become

The weakest first.

1. **The name of the game** is still "Game Name" (`src/draw/pages/title.ts`, `index.html`). Once there is one, its letters should be cut
   from glass and leaded, as all else on that page is.
2. **At the gate, candles that aren't lit are nearly black,** so one can't tell who they are before choosing. Those that can be lit
   should be seen as well as the first three are. For claude/pages.
3. **In the chronicle, deeds that aren't done are too dark to be read as pictures.** Twice as bright, and in one color, would do.
   For claude/pages.
4. **The upgrades are flatter than all else.** They are cut and leaded alike, but not painted, as they are drawn on a page's plate.
5. **The four dark rooms have light now, but much stone around it,** so their numbers grew by little. More would need another shape.
6. **The ribbons** are still the brightest room in a fight. What is left is the ground, which has to be seen.
7. **The title has places for eleven heroes** (`PLACES` in `title.ts`). Nine are there. A twelfth wouldn't be shown.

## What a person should judge

- Whether the light on the heroes is strong enough to be noticed, or too strong: `FALL` and `MOST_FALL` in `src/draw/glass/scene.ts`.
- Whether it is steady at 60 frames on a real computer, above all a laptop at full size.
- Whether won rooms are now bright enough, or have lost some of their night.
- Whether Huffkin and Dame Treble are still who they were.
- The page of what is kept: a piece that was chosen is lit, and the one looked at only has a frame. I read that twice.

## What I chose

- The badge of the small hours is an hourglass and not a clock, as a find is a clock already.
- The light also dims a little what it doesn't color. If it only added, white hair and cloches lost their drawing.
- Bristow's glasses are amber and not white, as they are his eyes.
- The light of won rooms follows how much their windows let in, so a new room gets it without a number of its own.
- Painting all glass took about two and a half times as long as flat glass (30 against 11 seconds of a worker, for 458
  pictures). That was before look-b made the painter about 40 % faster. Workers do it, and the browser test of speed still passes.

## Changed outside of my job

- `src/draw/view.ts` and `src/draw/room.ts`: one layer more, between the world and the front, for the light that falls.
- `src/draw/room.ts`: how much a won room lights up, from `src/draw/glass/reward.ts`.
- `characters/honeyCellar.ts` and `characters/giantTable.ts`: colors, and the two lit houses. Nothing that holds was moved.
- `src/draw/pages/title.ts` and `keep.ts`: places and a plate, as above.
- `test/sim/foes/tollcrab.test.ts`: jumping over its claws is one test for each hero now, as all nine in one took longer than a
  test may at GitHub. It checks the same.
- `package.json`, `knip.json` and `tsconfig.json`: a line each for the sheets.

No box, time or number of the rules was changed. New sounds: none are needed.
