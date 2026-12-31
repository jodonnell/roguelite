# Hidden rooms and long mysteries

![The model of the castle in the small house](../shots/hidden/small-house.jpg)
![Above the roof, among stars that have dozed off](../shots/hidden/star-roof.jpg)
![At the bottom of a basin](../shots/hidden/carp.jpg)

Two short clips: [knock.mp4](../shots/hidden/knock.mp4) and [small-door.mp4](../shots/hidden/small-door.mp4). They give two of
the mysteries away. All pictures are staged: the hero was put into the room.

## What there is, without telling how

- **Eight hidden rooms**, each with a way in, a character and a thing to do of its own. A castle has one or two of them, the
  kitchen from before among them. One that the family has not seen yet comes first. The first heir's castle has none.
- **One more place** that every castle has from the second on, and that few will ever find. It does not count among the two.
- **Three long mysteries.** They need several heirs, as what is known is kept in the family. One ends with a new choice on the
  title, one with somebody who comes along from then on, and one with a door that stays.
- Nothing of it is needed to win. A way in never works while foes are in its room, so looking costs no health there.
- All nine heroes get out of every hidden room by each of its doors, unhurt: `test/sim/hidden/leave.test.ts` plays it.
  The bots of `test/tester/` play in them too.

---

# From here on, everything is given away

**Stop here if you want to find it yourself.**

## The rooms

Whatever leads to one has a shine of opal, which nothing else in the castle has.

| Room                          | The sign                                            | How to get in                           | What is there                                                                                    |
| ----------------------------- | --------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Above It All                  | A cold hearth whose sparks fly up                   | Stand in it and hold up                 | Seven sleeping stars. Ride the smoke rings, and have all awake at once, for gold                 |
| The Deposit                   | A basin lit from below, whose bubbles sink          | Jump, and plunge into it                | A carp. Kneel at its till to leave gold: a later heir gets twice as much                         |
| The Wrong Side of the Gallery | A picture that hangs crooked, with light at an edge | Strike it, and jump into the hole       | Portraits from behind. A blow through the eyes halves the health of the foes in that room        |
| Do Not Wake                   | A bed whose quilt breathes                          | Stand on it and do nothing              | A sleeper. Get past him quietly, to the drops that heal. Wake him, and he turns over: one is out |
| Take One, Leave One           | A slab that wobbles over some light                 | Jump on it three times, or plunge once  | An honest box. Take the find in it, and the oldest of one's own stays for a later heir           |
| The Thirteenth Hour           | A clock that has stopped, with thirteen hours       | Strike it, hour by hour, up to thirteen | Thirteen seconds that stand still, with coins hanging in the air                                 |
| The Small House               | A mouse hole with a light and a doormat             | Kneel before it                         | This castle as a doll's house, with a light for oneself. Strike a room of it: its jars fall down |
| The Other Side                | Somebody knocks, in the first room                  | See below                               | Great-Uncle Osbert                                                                               |

## The small house

1. **Odd:** a button as large as a table lies about in some hall. It rings, and is good for nothing.
2. **Understood:** in the small house, a tiny button lies in one of the rooms, and beside the house are a coin, a cake and a
   door. Strike one, and it flies in, while the button comes out. The next heir finds a coin as large as a wheel in that
   castle, or a cake that heals three times. What is put into the model stands in the next castle.
3. **Answered:** put in the door. In the next castle it stands in the middle of a hall, without a wall. Hold up before it. It
   leads into the small house, and one has walked into one's own toy.
4. **From then on** the title has one more choice: **The small door.** That run begins in the small house. The rooms that
   one may choose glow in turn. Strike one, and the run goes on there.

## The sleeper

1. **Odd:** over his nightstand hang the shadows of slippers, spectacles and a cup.
2. **Understood:** the slippers are on a chimney in Above It All, and the cup is in The Thirteenth Hour. The spectacles are the
   carp's: it gives them away once it has paid a family back, so once two heirs have been honest with it.
3. **Answered:** go to his nightstand. It takes what the family has found, also what others of it found.
4. **From then on** he gets up and comes along with each heir, with a candle. Now and then he breathes in, which is seen and
   heard, and yawns. Foes near him are drowsy for two seconds. Bosses and champions are not.

## The one that few will find

Somebody lives behind the wall of the first room, in every castle from the second on. The only thing to see is a few cracks,
without any opal. Stand still there for ten seconds, with no foes left. He knocks: **two, one, three**. Strike the wall in the same
rhythm. Slow weapons have time enough.

What tells of it: the same strokes are scratched under Take One, Leave One, and drawn beside a hand behind the pictures. The
storyteller says now and then that Osbert was good at hiding, and that he knocks when he is bored.

Osbert has been hiding for forty-one years, as nobody told him that the game was over. His other door leads to the room before
the last one. Once he is found, the wall has a door for good, and each heir can take that shortcut by holding up.

## Worth a look

- **The shortcut and the small door skip rooms, and so their gold and finds.** I have not measured whether they make winning
  too easy or too hard. Nobody can drop into the last room, a siege or another secret by the small door.
- The first room can now hold a door from the second castle on. It is the only secret there.
- Which castle has which room was counted over 200 seeds: the small house always fits when it has to be there.

## What should change in AGENTS.md

Under "Adding to the game":

> - **A hidden room:** a room of the kind "hidden" in `src/sim/rooms/`, with one `@` where one comes in, its name in
>   `src/sim/hidden/names.ts`, and its sign and way in under the same name in `src/sim/hidden/ways.ts`. The way in is a piece of
>   furniture that calls `goIn`, and shines with `secretLook`. What it says is heard in `src/sound/hidden.ts`. What a family
>   keeps of it is in `lore.ts`. `leave.test.ts` plays all nine heroes out of it without another line.
