# The monsters of the Quiet Floor

A player: "monsters should be way more distinct. they feel so little you cant make out much identity." The six of the
library now each have a size, an outline, a way to move and an idea of their own. Nobody else lives there.

![In color, at true size, before and now](../shots/cast-2/line-up.jpg)
![As black outlines](../shots/cast-2/outlines.jpg)
![All at once in a room, with the nearer camera](../shots/cast-2/room.jpg)

| monster      | wide × high, before | now       | what it does                                                           | the answer                | warns for |
| ------------ | ------------------- | --------- | ---------------------------------------------------------------------- | ------------------------- | --------: |
| Leaflet      | 50 × 46             | 36 × 36   | paper birds, five at a time, that skip about and leap                  | hit first: a blow each    |     0.7 s |
| Biter        | 72 × 52             | 130 × 96  | a heavy book overhead that dives, and sticks in floor or wall          | step aside, then hit it   |     0.9 s |
| Overdue      | 74 × 92             | 210 × 92  | a ghost that lies in the air, sweeps through, and makes off with gold  | jump it                   |     0.8 s |
| Eavesdropper | 84 × 92             | 176 × 124 | two huge ears on a rope, never on the floor, that shout                | hit the shout back        |     0.8 s |
| Hushpuppet   | 72 × 112            | 150 × 194 | a glove as large as a door; its finger goes up and falls like a tree   | be behind it              |     1.0 s |
| Lumbago      | 84 × 128            | 132 × 238 | a lamp far over one's head that straightens up, and out goes the light | get close, into its light |     1.9 s |

How each moves, before and now: [Leaflet](../shots/cast-2/leaflet.jpg), [Biter](../shots/cast-2/biter.jpg),
[Overdue](../shots/cast-2/overdue.jpg), [Eavesdropper](../shots/cast-2/eavesdropper.jpg),
[Hushpuppet](../shots/cast-2/hushpuppet.jpg), [Lumbago](../shots/cast-2/lumbago.jpg).

- **A shout hit back** hurts who shouted, and it falls down its rope. The finger and the stuck book can be hit too.
- **None shields itself,** and the glove no longer hides behind others to throw books.
- **More in a room:** about 10 where there were 7, as Leaflets come in fives; never more than 8 Leaflets in one room.

The bot `player` in this area, 3000 spent, 90 runs each, and the script of a frame (three turns each, next to what main gets):

|                       | before |    now |
| --------------------- | -----: | -----: |
| gets to the lord      |   13 % |   27 % |
| hits in a minute      |    2.6 |    1.8 |
| harm in a minute      |     46 |     39 |
| a frame in the middle | 7.1 ms | 7.7 ms |
| one frame in 100      |  26 ms |  26 ms |

- **Not quite as fast to draw,** as there are more foes: fewer Leaflets (`swarm`, now 5) would save it.
- The Biter is still in the list of the area under the roofs, until that takes it out. There it is as large and strong as here.
- Tests that changed with the monsters: an area needs 6 kinds, no longer 7; some tests of knacks use the Biter as their target.
