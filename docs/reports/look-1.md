# The seven of Below Stairs, beside each other

Filmed with the `player` bot in four real rooms (20 seconds each, usual camera), and as strips, before and after.
Held against strips of Fortywink, Omnibus, Skylurk, Buttress and Hatboa. Marks from 1 to 10, mine, before → now where they changed:

| | small | idle | start | wind-up | blow | worn out | hit | end | paint |
| - | - | - | - | - | - | - | - | - | - |
| Candleback | 9 | 8 | 7→8 | 9 | 8 | 8 | 5→8 | 7→8 | 9 |
| Sloshpot | 8 | 8 | 8 | 8 | 8 | 8 | 4→9 | 8 | 8 |
| Puddlewick | 8 | 8 | 8 | 9 | 9 | 9 | 5→9 | 5→8 | 8 |
| Crumbailiff | 9 | 8 | 8 | 9 | 8 | 8 | 5→9 | 9 | 9 |
| Pewter | 8 | 8 | 7→8 | 8 | 8 | 8 | 4→8 | 7→8 | 8 |
| Yolkel | 7 | 6→8 | 6→8 | 8 | 6→7 | 8 | 5→8 | 8 | 8 |
| Inglecrook | 8 | 5→7 | 6→8 | 8 | 8 | 6→8 | 3→9 | 8 | 8 |

**What was missing.** Attacks were good. What nobody had was an answer to a blow: all seven were only squashed, and
five went on smiling or staring as they broke. Candleback and Puddlewick just melted where they stood. Yolkel hardly
changed its outline, and Inglecrook, the largest, was nearly still.

**The hit** ([strips](../shots/look-1/hit.jpg), before on the left, and [a fight](../shots/look-1/fight.jpg), before above). Each now takes a blow with its
whole body, away from it, already in the moment in which the game stops, and with a face that hurts: Crumbailiff loses hat
and crust, Sloshpot claps its lids together, Puddlewick bends double, Candleback's back jumps open, Pewter's ears fly,
Yolkel jumps in its shell, Inglecrook's lid and door fly open. In an attack it shows only a third, so a warning stays clear.
**The end** starts from that pose and that face. Horn, legs, nose and sleeves fly, while the wax runs ([pictures](../shots/look-1/start-and-end.jpg)).
**The start.** Pewter arches its back as a cat does, Yolkel leaps with its arms out, Inglecrook rears up and toots.
**Between fights.** Yolkel bobs. Inglecrook chews, swallows, sighs and simmers, and burps when it is worn out.

**The rules** are as they were: nothing in `src/sim` changed, and the same rooms play out the same way in the films. What is
drawn is still where it can be hit (`reach.test.ts`); many poses were made smaller for that.
**Speed.** The middle frame of a fight takes 15.3 ms, before 15.4. A hit costs 0.07 ms more, a fall 0.05 ms. The very slowest
frames vary too much from run to run on this computer (49 and 64 ms, one frame each) to say anything by themselves.

**Still under 8.** Yolkel is small, and so are its outline and its jump: more would need a larger box in the rules.
Inglecrook between fights is better, but still the calmest.

**Seen outside this job, and left alone.**
- Omnibus, Skylurk, Buttress and Hatboa hardly react to a hit either. A foe gets this by `winces` in its glass and a look named "hurt".
- `npm run sheets motion` lays eight pictures on paper for six, and cuts off tall foes.
