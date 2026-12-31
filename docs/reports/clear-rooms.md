# Clear rooms: what can be stood on, and what is only there

The user: "it's not always visually distinctive what's in the foreground. I'm on a bookshelf and some of it's not clear at all."

## What there is now

- **What can be stood on or bumped into is the clearest thing in a room** after danger, heroes and foes. Each shelf has a bright
  front board, right below its edge. A solid block (cloth, crates, the table in The Pincushion, piles of books) is lit, and has thick
  lead all around it.
- **What is only there steps back:** less color, darker, lead a little more than half as thick. Great walls keep more of their color, so
  that a room stays what it was, and windows keep nearly all of their light once it is won.
- **The edges are from claude/depth:** gold on what is solid, slim ice on what one can drop through. My boards lie below its ice.
- **Every room has it.** Those with a character of their own went over what they cut, one by one. The plain ones, those with traps
  and those of claude/folk get it from the drawing that they share, and I looked at each.
- **A test** goes through all that a room cuts as something that holds, and fails if there is only air in the rules. It
  found nothing else after I had seen a scaffold in the wrong place in `hangingLamps`.

`docs/shots/clear-rooms/` has each room at its real size, before on the left and now on the right, before it is won. Some have other
colors and another window than before, as the part of the castle they are in says so since claude/depth, and two were
half lit when the first picture was taken. The bosses' rooms have no pair: they have hardly anything to stand on.

## How to use it

- In a room's `Character`, `back` is for what is only seen: it steps back by itself. `holds` is for what can be stood on or bumped into
  and is no stone: use `ledge`, `block` and `body` from `characters/holding.ts`. `boards` says what its shelves are made of (pale
  wood, if it says nothing). `front` is for what lies before the ground, and is lifted.

## What is weak

- Rooms are darker than before while they are lost, as walls and props gave up light. `hangingLamps` and `flueClimb` are the darkest.
- Boards of pale wood look alike in many rooms. Bone, wax, slate, steel and iron tell only some apart.
- Large furniture is flat until it is painted, and is then the brightest thing in the room for some seconds.
- Many colors of the props are hard to see in the dark now. They come back when the room is won.

## What a person should judge

- Whether a lost room is still beautiful, or too dark, on a real screen.
- Whether ice above a bright board still says "one can drop through this".

## Changed outside of my rooms

`room.ts`, `decks.ts`, `stone.ts` (only the blind niches), `ledges/beam.ts`, `ledges/shelf.ts` and the chains in `hangings.ts`.
`behind.ts` of claude/depth is gone, as `recede.ts` does the same with more grades. claude/champions brings no rooms that
are in main yet: what they cut in `back` steps back by itself once they are, and their platforms get boards.

## What was unclear in each room, before

Seen in the game at its real size, before each room is won, as that is how it is fought in. "Looks solid" means that one can
walk through it, "looks empty" that one can't.

**In all of them**

- Everything is cut with lead of the same width and lit alike. Only the thin line of gold tells what holds, and rails, frames and
  brass on the wall are gold too.
- The line of gold is all there is: what is under it is as dark as the wall, so a shelf looks like a stripe and not like a thing.
- Solid stone is darker than the wall behind it, so it looks farther away than that wall.

**With shelves**

| Room            | Looks solid, and isn't                                                          | Is solid or holds, and doesn't look so                                                        | Competes with the ground                                                |
| --------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `longShelves`   | cases of books, the posts of the trestle, brass at the feet of columns          | shelves among shelves: the third board of a case has no gold, and holds nobody                | rails of the gallery in brass, books in all colors, rings of the vaults |
| `ribbonShelves` | spools, the great button, the scissors, the purple wall under the brown block   | the stack of cloth on the left and the brown block on the right: the same glass as the spools | the button, twice as bright as the ground                               |
| `bookStairs`    | the case, its books, the ladder on the left                                     | lying books that one stands on, among standing ones that one doesn't                          | the great skirt of the lamp, books in all colors                        |
| `pageWell`      | the open book, struts under the ledges, the giant quill in the water            | the ledges of stone are as dark as the wall                                                   | the pages, the brightest thing in the room                              |
| `greatSpine`    | walls of the dolls' house, its beds and tables, posts, clouds                   | the red cover on the left is a wall, and looks like a curtain                                 | windows and rooms of the dolls' house                                   |
| `fineDesk`      | the desk and its legs, the lamp, the paper basket, shelves of books on the wall | piles of books on the right, as dark as the books on the wall                                 | the shade of the lamp                                                   |
| `splitPantry`   | columns, arches                                                                 | the floor in the middle is a dark strip                                                       | the great window, chains across it                                      |

**With a great thing**

| Room           | Looks solid, and isn't                                                    | Is solid or holds, and doesn't look so                                 | Competes with the ground                 |
| -------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------- |
| `giantTable`   | goblet, candlestick, legs of the table and the chair, the post with rings | the table: its top is as gray as the cloth that hangs from it          | the arched window, the candlestick       |
| `paperBridge`  | crates, sails, posts under deck, the anchor                               | the paper deck is solid only along its strip; crates hold on top alone | sails, as bright as the deck             |
| `lowGallery`   | scaffolds, the arm, the head                                              | the green dress is a hill, and looks painted on the wall               | the face                                 |
| `atticBeams`   | ribs, jaws, props under the roof                                          | crates under the spine                                                 | portholes                                |
| `danceFloor`   | columns, braces, curtains, instruments                                    | landings in the wings are stripes                                      | tall windows, the harp                   |
| `crookedClimb` | barrels, wheels of cheese on the wall, posts                              | shelves of cheese on the left are stripes between posts                | the moon window                          |
| `spikeWell`    | columns, props under the ledges, ladder, tools                            | ledges, as thin as the props                                           | clouds, the ladder                       |
| `scullery`     | pots and cups between the plates, washing, the fork, pans                 | plates one stands on are as gray as the pots                           | the round window                         |
| `pendulumLoft` | wheels, struts, crossed beams                                             | ledges before the wheels are lost in them                              | the dial, and all of the wheels          |
| `flueClimb`    | the shaft of smoke, the hearth, props, cracks                             | irons across the flue, thin and dark                                   | the beams on both sides of the hood      |
| `guardedHoard` | the knight himself, posts of the throne                                   | knees, boots and shoulders hold only on their rims                     | his plates, as light as the rims         |
| `inkDrip`      | the feather, the label                                                    | barbs and tongues are the color of what they grow from                 | the vane of the feather                  |
| `hangingLamps` | stairs from the side, rails, scaffold posts                               | steps are clear, but their stone is as dark as the wall                | rails and braces                         |
| `honeyCellar`  | drops, portraits                                                          | ledges of wax before walls of wax                                      | combs in the back wall                   |
| `hungryLoft`   | the wardrobe, boots, the chimney, rafters                                 | the tie beam and the board of the trap are dark under their gold       | rafters                                  |
| `eggTimer`     | hourglass posts, props                                                    | the sand is clear; ledges are stripes                                  | the head in the middle                   |
| `bellRopes`    | frames, posts                                                             | beams of the belfry                                                    | bells that don't ring                    |
| `jarPantry`    | stairs overhead look like stairs to climb, posts of the shelves           | shelves are stripes                                                    | jars on the shelves that can't be broken |
| `paperVault`   | pigeonholes, props                                                        | ledges by the wall                                                     | rows of arches                           |
| `goldenNook`   | the ray of light                                                          | the heap is a hill, and its slope has no edge at all                   | the ray                                  |
| `porch`        | doors, windows, posts, ivy                                                | shelves of boots                                                       | the door                                 |

**Without a character of their own**

| Room                                                                                 | What is unclear                                                                                    |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `cellarBend`, `dryDock`, `twoStairs`                                                 | wheels let into the solid stone are brighter than the stone; the barge of the dry dock looks solid |
| `sunkenKitchen`, `threeLofts`, `thimbleWell`, `toadstools`, `twinTowers`, `wickWalk` | chains cross the great window, and columns and books are as light as the stone                     |
| `toothyPassage`                                                                      | five wheels in the thick ceiling are the brightest of all                                          |
| `bellChamber`, `dryingLoft`, `organLoft`                                             | clear enough: one floor, and little on it                                                          |
