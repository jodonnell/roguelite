# Characters of rooms, the 10th to the 18th

Nine rooms, from `goldenNook` to `longShelves`, each with one great thing that can be played with. All are in
[one picture](../shots/characters-c/nine.jpg). [The clip](../shots/characters-c/playthings.mp4) shows the trap, the book, the
trolley, the moth and the storm, with [stills of them](../shots/characters-c/playthings.jpg), and here is
[the knight](../shots/characters-c/guarded-hoard.jpg).

## What a person should judge

- **The trolley** (`longShelves`): is it fun to stand on it, strike its handle and run a foe over? It does 28 to a foe.
- **The trap** (`hungryLoft`): its bar does 60 to foes and 18 to you, 66 steps after its bait is struck. Is that time enough?
- **The book** (`greatSpine`): whoever stands on a scene that folds is thrown up. Funny, or a nuisance in a fight?
- **The moth** (`hangingLamps`): it goes on to the next lamp by itself once you stay on its back. Does one find that out?
- **The cork** (`inkDrip`): a plunge on it shoots you some 16 cells up the bottle. Does one think of trying that?
- **How light it is.** In `hungryLoft` and `longShelves` the wall is now a calm blue before they are won, so that shelves, foes and
  you stand out: [before and after](../shots/characters-c/before-they-are-won.jpg). They change less when they are won.

## What is weak

- Nothing says that a plunge works on the cork, other than that it bobs. It is the only piece that asks for one.
- The moth goes on by itself, so whoever wants a chest on its way has to jump off in time.
- The great pieces turn into glass after the room does, so for a moment they are flat. Here, without a graphics card, that took
  up to a minute. I couldn't measure it on a real one.

## What was polished afterwards

- `hangingLamps`: the stair broke off in the middle, and a scaffold is the slow way past. The moth flies straight up, and sheds
  gold at each lamp that it takes you to, once a lamp. A second chest lies on a ledge by the wall.
- `inkDrip`: a cork floats in the ink. The climb is now stumps, tongues of the label, a barb, a thread of glass, and the bent end of
  the feather, no two alike. [The cork and the moth](../shots/characters-c/cork-and-moth.jpg), and [moving](../shots/characters-c/cork-and-moth.mp4).
- `guardedHoard`: his sword and his shield lean beside him, and are the way up on the left.
- `honeyCellar`: one plug is by the door, at the height of a blow. They bulge, more so when you are near, honey drips past them into a
  puddle, and one that gave way long ago shows what is behind. The glint is left to characters-a.
- No weapon is offered in front of a piece that can be struck or stood on, in any room.

## What each should sound like

They all push `furniture` events, and have the plain knock for now.

| Piece               | Says                    | Should sound like                                                                 |
| ------------------- | ----------------------- | --------------------------------------------------------------------------------- |
| `pennyJam`          | crash                   | a jammed coin that gives way, then a slide of pennies inside china                |
| `popUp`             | folds, standsUp         | a stiff page turned, then a clap of cardboard                                     |
| `knightHand`        | creaks, stops           | an iron elbow without oil, then a clunk                                           |
| `visor`             | clanks                  | a pan lid thrown open                                                             |
| `cork`              | bobs, dunks, pops       | a hollow knock, a gulp, and the best cork of the year                             |
| `nightLamp`, `moth` | lights, takesOff, sheds | a wick that catches, then a carpet beaten slowly; `sheds`: a sieve of small coins |
| `honeyPlug`         | cracks, runs            | wax that snaps, then a thick, slow gulp                                           |
| `waxLid`            | cracks, breaks          | a thin crust of ice, but warm                                                     |
| `mouseTrap`         | creaks, crash, winds    | a spring drawn tight (the warning), a slam, a ratchet                             |
| `inkNib`            | taps, drips, splashes   | a pen on glass, a fat drop, a splash                                              |
| `stormJar`          | chimes, thunder, clears | a glass rim, thunder in a bucket, one bird                                        |
| `trolley`           | rolls, bumps            | four wheels, one of which squeaks, then buffers                                   |

## What I changed outside of my job

- `body.ts`: a body that is stuck in a wall is no longer put through it when it goes the other way.
- `stepFurniture.ts`: a ledge that goes up catches who is coming down on it. The moth flew through its rider.
- `stands.ts`: no weapon stands in the doorway beyond a door, where a part of the room isn't there, nor in front of furniture.
- `room.ts` and `character.ts` in `src/draw/glass/`: a character may say how its stone is cut (`stoneCut`).
- `test/bot/ways.ts`: the bot that knows the ways through a room knows what furniture holds.

## Found, and not mine

- The `rose` of characters-b spills its gold without an event in that step, so the tester calls it "gold out of nothing"
  (`SOAK=1 FROM=337`, wandering). It needs a `tell` where it opens.

## What was tried

- All unit tests and all 13 browser tests pass. The browser tests ran with the Chromium that is installed here, as the one that
  the project asks for isn't.
- The tester played 99 more runs over the last two merges, and found only the rose. After the polish it played its random, mashing and
  wandering players from seeds 700 and 900, 20 runs of each, and found nothing.

## The plan

This was written before anything was built. What came out differently:

- `goldenNook`: the horse he saved up for is on the penny that is jammed in the slot. Struck, it falls with what was behind it.
- `greatSpine`: a dolls' house and a table stand over the open page. The slow way goes up through them, not over bookmarks.
- `hangingLamps`: one broken stair winds round the wall, and its last steps are of iron.
- `hungryLoft`: the mouse left a parlor in the wall, and a cat sits in the window before the moon.
- `inkDrip`: a second pen hangs in the neck, and the drops fall from that one.
- `longShelves`: the rails don't cross a gap, but a landing with a scaffold and the stacks under it.

**`goldenNook`, the piggy bank.** Small, a treasure room.

- What it is: the inside of a china pig as big as a cottage. A giant's child saved up in it for a horse, and forgot.
- The great thing: the pig. Belly, legs, snout and tail are the outline of the room, and light falls through the slot in its back.
- The way: in by the tail and out by the snout, over a heap of coins that is a hill to climb. A chest lies in a leg, below.
- The fight: none. It rattles when it is hit from inside, and now and then a coin drops through the slot.

**`greatSpine`, the book that pops up.** Large, a long hall that dips in the middle.

- What it is: a pop-up book that lies open. A princess read it so often that it learned to stand up by itself.
- The great thing: its paper scenes. Strike a tab, and the wood folds away and a castle stands up, with whoever is on it.
- The way: down over one page into the fold, up over the other. The high door is seen from the first screen, but only the paper
  castle is a quick way to it. The slow way is a stair of bookmarks.
- The fight: on the open page, where a scene that rises throws foes in the air, and one that folds takes their cover away.

**`guardedHoard`, the empty knight.** Middling, a treasure room, a high niche with a throne in it.

- What it is: a suit of armor as big as a house was put here to guard a hoard. Nobody told it that there is nobody in it.
- The great thing: the knight on his throne. One stands on his boots, knees and shoulders, and his palm is a lift.
- The way: three chests are seen at once: at his feet, in his lap, and behind his visor. That one is reached by his hand, or
  from inside, up through his hollow back.
- The fight: the guards stand on the even floor before the throne, and biters nest in the helmet.

**`hangingLamps`, the moth.** Large, a shaft of three screens under a dome.

- What it is: a lamplighter's shaft. He retired, and a moth as big as a cart still waits for each of his lamps.
- The great thing: the moth. Strike a lamp and it is lit, and the moth flies to it, with whoever stands on its back.
- The way: up a stair that winds round the wall, or from lamp to lamp on the moth. The top lamp is seen from the bottom.
- The fight: at the bottom, round and wide, where a lamp that is lit brings the moth down on whoever is there.

**`honeyCellar`, the abdicated hive.** Middling, a treasure room, a ring of six cells round a seventh.

- What it is: a hive as big as a chapel. The queen abdicated, the bees went with her, and nobody told the honey.
- The great thing: the queen's cell in the middle, full of gold, seen through its wax from all sides and open only at the top.
- The way: round the ring, up on one side or the other, then down into the middle. No corner of it is square.
- The fight: none, a place to breathe. A plug of wax, once it is hit, lets honey run, and a cake with it.

**`hungryLoft`, the mousetrap.** Middling, a treasure room under a roof.

- What it is: a gable where a giant set a trap for a mouse of his own size. The mouse was too clever, and moved out by the wall.
- The great thing: the trap. A chest is its bait, and a bar as wide as a cart hangs over it, on a spring.
- The way: the chest is seen from the door. A mouse's stairs in the hollow wall lead to it from behind.
- The fight: biters circle the bait. When it is touched, the bar creaks, shakes, and comes down on all that is on the board.

**`inkDrip`, the bottle.** Middling, two screens high, and narrow at the neck.

- What it is: the ink bottle of a poet who found a first line so good that no second one would do. The pen still stands in it.
- The great thing: the quill, which leans from the bottom up through the neck. It is the way up: a slope two screens long.
- The way: in at the shoulders or the neck, down on the feather or off it into the ink, and out by a crack in the glass.
- The fight: on the bottom, ankle-deep in ink. Drops swell at the neck and fall: they hit foes as gladly as heroes.

**`jarPantry`, the storm in a jar.** Small, a treasure room under a staircase.

- What it is: a great-grandmother put up what would not keep: one summer, a good laugh, a Tuesday, and a thunderstorm.
- The great thing: the jar with the storm in it, as high as three heroes. Its lightning is the light of the room.
- The way: the ceiling is the underside of stairs, so the room is low on one side and high on the other. Shelves follow it up.
- The fight: none, but plenty to break. Hit the great jar, and it thunders and rains coins, until the storm is rained out.

**`longShelves`, the returns.** Large, three screens wide.

- What it is: the last page boy had three hundred books to take back, and left. His trolley still wants to do its round.
- The great thing: the trolley on its rails. A blow sends it off, with the hero on it, through whoever is in the way.
- The way: the rails cross a gap in the floor, so that the ride is the quick way. The slow way is below, through the stacks,
  and that is where the gold is.
- The fight: along the rails, with an overdue who is cross about each of the three hundred.

**If two could be swapped.** A pig, a pop-up book, a knight, a moth, a hive, a trap, a bottle, a storm and a trolley: each has an
outline of its own (round, a fold, a niche, a shaft, a ring, a gable, a flask, a slanting ceiling, a long line), and each is
played with in another way (rattle, turn a page, be lifted, lure, tap, spring, climb, thunder, ride).

**What went, as `characters-a` had it first:** a skeleton of a bookworm, a pair of scales, a chandelier to cut down, and a row of
books that topples.

## Later

What can be stood on was made clear in all rooms: see [clear-rooms.md](clear-rooms.md).
