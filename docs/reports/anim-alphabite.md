# The Alphabite is one big mouth

**Each letter is now two halves with a hinge at its back. To strike, it opens as wide as it can, rings, and leaps with its teeth
first. Its name, its blue ink, its one eye and its swarm have stayed.** Before, and now, at the same scale:
![Before](../shots/anim-alphabite/before.jpg)
![Now](../shots/anim-alphabite/now.jpg)

1. **It notices:** up on its toes, its eye wide, its flourish on end.
2. **It gathers:** its mouth flies open, its tongue falls out, and it leans back from where it will leap.
3. **It holds its breath:** the mouth gets wider and wider, and the light of swallowed words swells in it.
4. **The last sign:** it drops flat like the key of a typewriter, its flourish snaps up, and a bell rings. The leap comes always
   0.2 s after that, to where the hero stood as it rang.
5. **It leaps** in an arc, stretched out, with a smear of its own ink for the first 3 steps.
6. **It lands on its teeth** and is stuck, feet in the air. It tugs, pants, tugs again, and pops off: 1.3 s to hit it in.
7. **The swarm is one large thing:** as one opens its mouth, all others lean back; as it rings, all duck. They stand in a line,
   and the next one only rings once the last has landed.
8. **Habits:** an "a" yawns, a "b" chews, an "i" juggles its own dot. All waddle, turn round with their whole body, and snore.
9. **Sound:** a creaking mouth, chattering teeth, the bell, a thump, and a pop as it gets free.

![Four of them in a room](../shots/anim-alphabite/room.jpg)

| | before | now |
| --- | --- | --- |
| body that can be hit | 44 x 46 | 60 x 62, and its open mouth too, which hurts nobody |
| warning, and rest after the leap | 0.7 s, 1.1 s | 1.0 s, 1.3 s |
| `told`, by the motion sheet | 19% | 34%: 1.8 times as much, so not quite double |
| its outline while it warns, without any light | shrinks to 0.8 | grows to between 1.6 and 2.0 |
| health that Alphabites took in 160 rooms of the last area, `player` bot | 266 in 18 hits | 129 in 9 hits |
| all health lost there, and rooms cleared | 4568, 144 | 4931, 146 |
| a swarm of four alone, 180 times | hit 15 times | hit 6 times |
| a frame with five in a room, without a graphics card | 102 ms | 106 ms: 4% slower |

- **Health, harm and gold are as before.** That 8% more was lost in all comes from other monsters, and goes up and down from
  one set of rooms to the next. I take it for chance.
- **Nobody has listened to it yet:** the sounds were only measured. A film of it: `npm run film alphabite-swarm`. It has no glass
  as a champion, so there was nothing to change there.
- **Seen elsewhere, and left:** a body wider than 60 doesn't find room beside the foot of a slope, by one pixel. The motion sheet
  counts light on the floor as movement, and cuts off its last two columns.
