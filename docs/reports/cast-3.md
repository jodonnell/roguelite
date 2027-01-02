# The monsters under the roof

A player: "the monsters should be way more distinct. they feel so little you cant make out much identity".
**In one sentence:** six live in the attic and nowhere else, no two alike in size, outline, movement or what to do about them.

![Before and now, at true size beside a hero, in color and as black outlines](../shots/cast-3/line-up.jpg)

## Who they are

| | Size, before and now | Its one idea | What to do |
| --- | --- | --- | --- |
| **Fortywink** | 94 × 84, now 54 × 50, and four of them | a pillow asleep in a heap; two noises wake all | sweep them off in their sleep |
| **Lonesole** | 96 × 102, now 170 × 176: fills a doorway | a giant's boot: one huge, slow stride | run under it, hit its heel |
| **Tapewyrm** | 84 × 74, now 226 × 72: long and low | always strikes low: its tape, then itself | jump, twice, or hit it to snap the tape |
| **Hatboa** | 96 × 104, now 108 × 214: a tower | always strikes high, over all heads | stay down, hit what hangs to the floor |
| **Skylurk** | 136 × 124, now 190 × 174 | never on the floor; its light lifts you | walk out of the light, or poke its eye |
| **Battledore** | 84 × 112, now 112 × 150 | serves a chick | hit the chick back |

![Each from left to right: at ease, winding up, striking, worn out](../shots/cast-3/moves.jpg)

![In a room of the attic](../shots/cast-3/in-a-room.jpg)

- **Each moves in its own way.** Pillows snore, start at a noise and go head over heels. The boot taps its toe, lifts it and lands
  flat. The tape draws up its back like an inchworm. The tower sways, the top box most.
- **Each has one color:** white, green, yellow, pink, blue, orange. The large shapes carry it, with little on them.
- **No blow is swallowed.** The Hatboa had a lid that kept blows off. That is gone, and nobody here has a shield.
- **Every wind-up is at least 0.7 s**, and the boot's is 1 s. Only the Battledore's return of a chick that you hit is quicker, as it
  was: there the chick in the air is the warning. There are no new signs.
- The others have left this area's list and its rooms. Each room has as many foes drawn in it as before, and the pillows come on top.

## Numbers

The `player` bot went through the area about 50 times before and now, from the same seeds:

| | before | now |
| --- | --- | --- |
| health lost for each cleared room | 47% | 32% |
| reaches the lord | 9% | 30% |
| rooms cleared in a run | 2.5 | 3.6 |

Drawing one of them takes at most 0.04 ms of a frame's 16.7, as before. Frames of the whole game weren't measured: that script gave
nothing on this machine.

## To know

- Areas 1 and 2 still have Fortywinks in their lists, so the pillows are there too, until whoever does those areas takes them out.
- A boot and a tape stand in two rooms of area 2. They were moved a few cells, as they are larger now.
- The pairs still work: the skylight hangs the tower over you, and the boot walks along the tape with longer strides.
- The rooms' tests now look at the whole of each foe. That found one stuck under a floor.
