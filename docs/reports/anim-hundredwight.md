# The Hundredwight, animated

He is a set of weights that stand in each other now: belly, drum and lid, with moonlight between them. His whole body acts.
No part of him turns red, and the red air and the red pans are gone too: his own shadow on the pan says where he comes down.
![before](../shots/anim-hundredwight/before.jpg) ![now](../shots/anim-hundredwight/now.jpg)

1. **Heave:** he pulls himself down by the chains until only his eyes look over his rim, springs up to double his height, and lands flat.
2. **Ounces:** his lid tips open like a tin, the little ones peep out, and he claps it shut with his hand.
3. **Whirl:** he takes the ring off his head, leans low against it and spins. His back is seen too, with a hinge. Then he is dizzy.
4. **Leap:** he leans far back from where he will go, one foot up, and then tips over forwards after it.
5. **Hang:** he sees the hook, stretches up to it on all his parts, crouches and jumps. Hanging there, he enjoys it.
6. **Bowl:** one leg up, the ring high behind him, a hand to aim with. His arm goes on after the ring and nearly takes him along.
7. **Plumb:** he hangs on the line with all his weight, tugging, and lets go.
8. Before every blow his crescent swells and his eyes light up, always 11 steps ahead, with the same small bell.
9. **Between:** he sleeps with his lid going up and down, turns round feet first, gasps until the light in him shows, and hugs a little one.
10. **Cracks:** he bursts open, shakes, and can only just shut himself again. In the end he holds his own line while the moon goes up.

| | before | now |
| --- | --- | --- |
| size (what can be hit) | 180 x 190 | 210 x 232 |
| wind-ups | 0.73 to 0.83 s, shorter later on | 1.03 to 1.1 s, always |
| outline changed by the end of the wind-up ("told"), mean | 37% | 56% |
| of heave, ounces, whirl, leap, hang, bowl, plumb | 42, 39, 24, 40, 27, 51, 39 | 48, 53, 54, 66, 55, 53, 60 |
| `player` bot: health bars lost in a fight | 1.61 | 1.49 |
| `player` bot: fights won, and how long they take | 90%, 59 s | 89%, 60 s |
| a frame in his hall, in the middle | 4.2, 4.3, 4.3 ms | 3.9, 4.5 ms |

The bot played 108 fights before and 72 now, with all nine heroes. He himself costs 0.03 ms more in a frame.

Weak:
- `told` has doubled for the whirl and the hang only: on the whole it is one and a half times what it was. He was told from the
  outline of his arms before, and a round weight can only change so much. The last crouch of the hang looks much like the heave.
- Some marks are still on him in the fight, from files that all foes share: the red edge of shots, "Now!" and the stars.
- Found on the way, and left alone: in one of the bot's fights (bellguard, seed 4) `colorCastle` failed as he was beaten: "Cannot set properties of undefined
  (setting 'color')". I didn't find out why.

`npm run film hundredwight-does-heave` (or ounces, whirl, leap, hang, bowl, plumb), `hundredwight-wakes` and `hundredwight-ends` show him.
