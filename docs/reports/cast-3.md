# The monsters under the roof

A player: "the monsters should be way more distinct. they feel so little you cant make out much identity".
**In one sentence:** six live in the attic, no two alike in size, outline, movement or what to do about them.

![Before and now, at true size beside a hero, in color and as black outlines](../shots/cast-3/line-up.jpg)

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

- **Each moves in its own way.** Pillows snore and go head over heels. The boot taps its toe and lands flat. The tape draws up its
  back like an inchworm. The tower sways, the top box most. Each has one leading color, and little on its large shapes.
- **No blow is swallowed.** The Hatboa had a lid that kept blows off: gone. Nobody here has a shield, and there are no new signs.
- **Every wind-up is at least 0.7 s**, the boot's 1 s. Only the return of a chick that you hit back is quicker, as it was.
- All others have left this area's list and its own rooms' pictures, which have as many foes as before. The pillows come on top.

The `player` bot went through the area from the same 54 seeds, before and now (one of the runs now didn't end in time):

| health lost for each cleared room | reaches the lord | rooms cleared in a run |
| --- | --- | --- |
| 47%, now 32% | 9%, now 30% | 2.5, now 3.6 |

Moving one of them takes at most 0.04 ms of a frame, as before. The speed script gave no numbers on this machine for the whole game.

- Areas 1 and 2 still list the Fortywink, so the pillows are there too, until those areas are done.
- Two rooms of area 2 have a tape in them, which was moved a few cells, as it is longer now.
- The rooms' tests now look at the whole of each foe, and not at its middle. That would have found one that was stuck under a floor.
