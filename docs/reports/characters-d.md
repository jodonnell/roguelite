# Characters of rooms, the last nine

Nine rooms are now places of their own. The plan they were built from is at the end. Pictures and a clip are in
`docs/shots/characters-d/`: all nine once won (with a hero on each screen), three moments, and a clip.

## What there is

| Room            | Name in the game              | Size     | What is played with                                                                              |
| --------------- | ----------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `splitPantry`   | Half Each                     | 1 screen | A saw through the wall. Three strokes, and a cupboard falls on whoever is below.                 |
| `sunkenKitchen` | Soup of the Century           | 2 by 2   | A cauldron. A blow tips it, and a wave of soup takes along what stands on the floor.             |
| `thimbleWell`   | Which Thimble?                | 1 screen | Two gloves shuffle three thimbles. Watch the right one for three rounds of gold.                 |
| `threeLofts`    | The Top Bunk                  | 1 by 2   | Three beds on a mill wheel. A blow turns it, and the top bed is the way up.                      |
| `toadstools`    | Number Ninety                 | 2 by 1   | A toad who waits. Poked, he licks up a foe, or lays his tongue across the room as a bridge.      |
| `toothyPassage` | The Coat Nobody Came Back For | 3 by 1   | A zip in the floor. Whoever stands on it is in the pocket.                                       |
| `twinTowers`    | The Twins Who Never Missed    | 3 by 2   | A cannon on each tower. It fires at foes, or shoots the hero across.                             |
| `twoStairs`     | The Weather House             | 1 by 2   | He comes out for rain, she for sunshine. Strike the weight, and they change places.              |
| `wickWalk`      | The Wedding Was Off           | 2 by 1   | One long fuse. The spark burns foes, sets off fountains, and at last a rocket that one can ride. |

Seven of them also have something small that rings and swings (`dangler.ts`): a ham, three pans over the stair, a bell for service, a
pocket watch, a bell for supper, a wind chime and two wedding bells. The toad looks up when the bell for service rings, and the town
puts its lights on when it hears the one for supper.

## Two rounds of the weakest things

**First round,** mended:

1. The toad's mouth stayed shut while his tongue came out. Now his jaw drops, his throat swells, and he swallows with his eyes, as
   toads do.
2. The weather changed nothing but the couple. Now there is cold light and rain on his side, and warm light on hers.
3. The rain fell in two straight lines.
4. The spark of the fuse, its fountains and the rocket were small and without light.
5. Most rooms had nothing to play with but their great thing: hence the things that ring.
6. A black square hung on the wall over the saw.
7. In the weather house the moonbob hung where hardly anybody could hit it. The bot never won that room, and now always does.
8. From the left tower there was only a fall of 22 cells. A hoist hangs halfway now.
9. A ride on furniture could lift the hero into a ceiling.
10. The painted pans and plates were behind those that can be struck.

**Second round,** with the playtest that came into `main` meanwhile:

1. "The great things hardly matter to a fight" (its finding 4). Soup, beds, weather, sparks, zip and saw now do 28 to 40 harm, and
   most plain foes have 14 to 40 health.
2. "I won it, and it is still dark" (its finding 8). These rooms were like that too. They are now about a quarter brighter once
   won, and just as dark as before in the fight.

3. The great things outshone the foes. They now stand back in the dark until they are struck, and light up while they work.
4. The glint that is new in `main` ran over things that were busy or used up. It now shows what helps: the one end of the saw that
   can still be pushed, the tag of the zip, a pan that still hides something.
5. The weight of the weather house hung too high for a plain swing. The tester never once hit it.
6. The right loft of the Top Bunk was only reached over the wheel. A chest of drawers is the step now.
7. The new place of the moonbob had it swing through the wall. It hangs further to the right.
8. In the pantry, the rail for pans led under a ceiling too low for a head. It is shorter. And on the right, the way
   out was four cells above the shelf, so that it depended on where the saw had been left. It is three now.
9. The coat hanger ended a jump too early, so that a foe could be carried where nobody follows.
10. When a wall or a tower holds the thing that is struck, only the thing trembles, and not the tower.
11. The spark on the fuse was so thin that its lead hid the glass: a black star. It is full and bright now, as it is what one runs after.

## What is weak

- **The bot still stops now and then in the Weather House:** in 2 of 10 tries, after the fight was won. I didn't find out why.
- **The bot plays with nothing.** That the great things pay in a fight I know from their numbers and tests, not from play.
- Three of the nine are blue: towers, wheel and weather house. The castle may put two of them next to each other.
- The gloves are the only great thing without a use in a fight, as their room has none.

## For the user to judge

- Is the shuffling of the third round too quick, or too slow? That needs a person's eyes.
- Is it understood at once that the cannon takes a hero who stands on it, and shoots at foes otherwise?
- Does the spark of the fuse invite one to run along? It is a little slower than the slowest hero.
- Whether 28 to 40 harm makes any of these fights too easy.

## How each new thing should sound

All of them push an event, and have the plain knock until then. The words are the `what` of the event `furniture`.

| Piece                  | Words                                          | Sound                                                                                                                    |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `saw`                  | saws, sticks, cracks, crash                    | A long stroke through wood, up and down by turns. A twang. Wood that gives way, then all the crockery.                   |
| `bedWheel`             | turns, stops                                   | A mill that groans, with springs in it. A soft bump, and someone turns over.                                             |
| `toad`                 | croaks, licks, reaches, rolls                  | A croak that comes up from very far down. A wet slap. The same, longer. A tape measure that rolls up.                    |
| `cauldron`             | tips, pours, splashes                          | Iron on a chain. A thick, slow gulp. A wave that breaks, with peas in it.                                                |
| `thimbles`             | shows, swaps, asks, lifts, pays, laughs        | A tap of tin. A quick slide, higher each round. Two fingers that drum. A lid. Coins. A glove that snaps its fingers.     |
| `zip`                  | opens, closes, catches, sticks, stops          | A zip as long as a street, rising or falling. A tooth that jams. A clink at the end.                                     |
| `cannon`               | burns, fires, carries, lands, loaded           | A fuse. A deep, round bang. The same, with a whistle that rises and falls. A pudding that lands. A click.                |
| `weatherPair`          | turns, rains, shines                           | Wooden gears. Drops on an umbrella. Two notes of a cuckoo that is glad.                                                  |
| `fuse`                 | lights, sprays, rises, sputters, bursts, ready | A flint. A fountain of sparks. A rocket. A cough. A great bang, and then small ones like bells. A match box that closes. |
| the seven of `dangler` | rings                                          | Ham: a dull slap. Pan: a gong for a kitchen. Watch: five ticks. The others are bells, from small to large, and a chime.  |

## What I chose

- `thimbleWell` stays without a fight, as a place to breathe between two others.
- What a slider, a tongue or a cannon does to a hero never hurts. Only the sawn-off cupboard does, and that one creaks first.
- Gold comes only the first time from anything that can be struck again.
- The saw is no way over the wall, as the plan had it: one goes under it. The toad's chest is reached over his tongue. The left
  tower has no door at its foot.
- With `main` came three foes that suit these rooms: an eavesdropper hangs in the left tower, and a dandelord waits at the toad's.
  A fortywink sleeps in the kitchen, just where the soup comes down.
- In the Top Bunk the left loft is a cell higher and wider, so that the first bed is an easy jump. Both foes of the air start
  over the lower half, where the wheel can be used against them.
- The computer that ran this was set up for a branch of another name. I pushed only to `claude/characters-d`, as I was told.

## What I changed outside of these rooms

- `src/sim/stepFurniture.ts` and `body.ts`: what one rides on never takes the hero into stone.
- `test/bot/bot.ts`: the bot didn't know, when it thought a jump through, that furniture holds it. So it didn't dare to go on the beds
  of the Top Bunk, and stood still in the porch. Now it does. That changes what `npm run balance` finds in all rooms with furniture.
- Two tests rested on which rooms the first castles have: `color.test.ts` now leaves out rooms with a trap, and the one of locked rooms
  (`knacks/siege.test.ts`) knows that one gets to a slope and to a door.
- Two tests of furniture (`offers`, `doorstop`) relied on which castle seed 1 builds, and now set up their own.
- `src/draw/glass/castle.ts` shows new pieces as it did the others. `piece.ts` and `boards.ts` had small changes to share.
- `dimmed` in `src/draw/furniture/dimmed.ts` darkens a great thing during a fight. Only mine use it, but others could.
- `test/sim/rooms/fights.test.ts`: `main` has put an iron, a gong or a ram into each hall, and wants just one such thing in each. My eight
  halls keep their own great thing for that, without a second one. All eight hurt foes, again and again. The bot of
  `npm run balance` knows how to lure to the gong, the iron and the ram (`test/bot/lures.ts`), but not yet to these.
- `poses.ts` of the tests of rooms has a line for the fuse.
- New in `joinery.ts`: `waking`, which lights up a wall once its room is won. Other dark rooms can use it: `back: waking((cut) => …)`.

## The plan

Written before anything was built.

**`splitPantry`, the saw.** Small, one screen.

- What it is: two aunts inherited one pantry, and began to saw it in two. They fell out before they were through.
- The great thing: a saw for two, as long as a boat, still stuck in the wall between the halves.
- The way: under the wall on foot, or over it on the back of the saw. What is in the wall falls to whoever saws on.
- The fight: on the floor below, where the saw runs over heads and the sawn-off cupboard comes down.

**`sunkenKitchen`, the soup.** Large, two by two screens: a deep bowl, with a stair that winds down into it.

- What it is: the soup was never taken off the fire. It got so heavy that the kitchen sank.
- The great thing: the cauldron on its crane. Strike it, and it tips and sends a wave of soup along the floor.
- The way: over the crane from door to door, or down the stair, to the larder that lies under it.
- The fight: on the long floor, where the wave takes along all that stands in it.

**`thimbleWell`, the shell game.** Small, a treasure room, a round tent.

- What it is: a tailor lost his shop at this table. He is gone, and only the gloves of who won it still play.
- The great thing: three thimbles as large as barrels, and two gloves that shuffle them. Under one is the gold.
- The way: over the table, and up from the thimbles to the hatch in the top of the tent.
- The fight: none, but for one's own eyes. Three rounds, each quicker than the last.

**`threeLofts`, the wheel of beds.** Middling, a shaft of two screens under a gable.

- What it is: three sisters all wanted the top bunk. So their grandfather hung their beds on a mill wheel.
- The great thing: the wheel. Each blow turns it by one bed, with whoever stands on it.
- The way: from the hay up over beds and lofts. The top bed is the quick way, for who knows how to turn.
- The fight: on the floor under the wheel. What flies gets a bed in the back.

**`toadstools`, the toad who waits.** Middling, two screens wide, over a bog.

- What it is: a waiting room. He was told that a princess would be with him shortly. That was ninety years ago.
- The great thing: the toad, with number 90 in his hand. Poke him, and his tongue shoots out right across the room.
- The way: over the stools, through the thorns. The chest at the counter is only reached over his tongue.
- The fight: in front of him. The first foe in the way of the tongue is what he gets for lunch.

**`toothyPassage`, the coat.** Large, three screens long and low.

- What it is: the inside of a giant's overcoat, which he handed in at a cloakroom and didn't come back for.
- The great thing: its zip, which is the floor. A blow sends the slider along, and the floor opens behind it.
- The way: in by the collar and out by the sleeve. What he forgot in his pocket lies under the zip.
- The fight: on the zip. Whoever stands on it when it opens is in the pocket.

**`twinTowers`, the cannons.** Large, three by two screens: two towers, and a yard between them.

- What it is: twins had a tower each, and fired their supper at one another every evening. They never missed.
- The great thing: a cannon on each tower. Its shot falls into the yard, or it is the hero that is shot.
- The way: across by cannon, or down one winding stair, through the yard and over the rubble to the other.
- The fight: in the wide yard, with a cannon for whoever keeps the high ground.

**`twoStairs`, the weather house.** Middling, a shaft of two screens round a pillar.

- What it is: he comes out for rain and she for sunshine. They haven't met since the wedding.
- The great thing: the two of them on one beam through the pillar. Strike its weight, and the weather turns.
- The way: up on the left or on the right. His umbrella reaches one treasure, her parasol the other.
- The fight: at the foot of the pillar, and on the stairs. Whoever comes out in a hurry knocks foes aside.

**`wickWalk`, the fuse.** Middling, two screens wide.

- What it is: the fireworks for a royal wedding that was called off. Nobody dared to throw them away.
- The great thing: the longest fuse there is. Light it, and run with the spark, to the rocket at its end.
- The way: along the fuse, over barrels and crates. Who stands on the rocket in time gets to the loft with it.
- The fight: between the fireworks. The spark burns what it meets, and sets off each fountain that it passes.

**If two could be swapped.** Pull, pour, guess, turn, be bridged by a tongue, open the floor, be shot, change the weather,
race a spark. The outlines are halves, a bowl, a tent, a gable, a bog, a sleeve, two towers, a pillar and a store.
