# Over the Roofs: each monster is seen by itself again

![Before](../shots/crowd-4/before.jpg)
![Now](../shots/crowd-4/now.jpg)

Above are six fights of the `player` bot before, and the six best pictures now, from other fights. I filmed 19 fights before and 50 on the way, in 11 rooms, and looked at them large and [as small as on a far TV](../shots/crowd-4/small.jpg).

## The ten things I found, all mended but for what is said below
1. **Large ones stood in each other**, as one lump with two heads. On the floor they make room now, by the one rule of `elbowRoom.ts`.
2. **Two of a kind struck from both sides**, and no step was right. Large ones of a kind attack one at a time now.
3. **Little bells wound up before a goat's head.** They wait until they are seen, for 3 seconds at most.
4. **The bells hung in a heap.** They line up now, and whoever has waited longest is next.
5. **Up to nine bells at once.** No second swarm comes along near a first, and no second large one of a kind.
6. **Who flies attacked from above the picture.** Its middle has to be in it first.
7. **The Buttress reared into ceilings**, or stood on a shelf shorter than its walk. It only comes where it can rear.
8. **Monsters were put into each other from the start**: in the Rose Court, and around the long neck of the Rodomontade.
9. **The Dock had all its large ones on one quay.** There are some on both now.
10. **The knight's visor hid who was behind it.** It is seen through for a monster now, as for the hero.

Also: the wind of the old vane blew far monsters out of open doors, and no longer does. A toy ram ran over whoever came into `bellRopes` by one door, and is a floor higher now. The Vane Roof can have a way home, and baskets hang farther from monsters, in all areas.

## In numbers (`player` bot, 48 castles, about 200 fights each)

|                                           | rooms of 7c88690fe | new monsters, without this job | now  |
| ----------------------------------------- | -----------------: | -----------------------------: | ---: |
| Health lost in a minute (±10)             |                 83 |                             65 |   65 |
| Strikes that began hidden in another      |                10% |                            13% | 5.6% |
| Of all steps, two or more attack          |               5.4% |                           4.4% | 2.8% |
| Strikes in a fight right after another    |               0.54 |                           0.18 | 0.09 |
| Wind-ups partly out of the picture        |                 3% |                            11% |  10% |

So the area is **about a fifth easier than it was, not the same**. That came with the new monsters; this job didn't change it. The six warnings are heard apart by `npm run sounds warnings` (0.82 at most, where 1 is the same). Nobody has listened.

## What is left
- **Who flies can still drift into somebody**: the shared rule is only for the floor. I had one for the air too, and left it out for the one that crowd-3 makes. It is in `elbowRoom.ts` of commit 3fe07c784.
- **Wind-ups partly out of the picture**: mostly the tip of the Rodomontade a floor higher. Socks and bells swell a little into low ceilings.
- The red edge around who has just hurt the hero is as strong as an attack (`figure.ts`). The map lies over who flies at the top right.
- `unhurt1.test.ts` takes 57 to 70 seconds of a processor on main too, and may take 60. It fails at times when the VM is busy.
- Shared files: `turns.ts`, `stepFoes.ts`, `sight.ts`, `company.ts`, `newcomers.ts`, `homeward.ts`, `gale.ts`, `champions/court.ts`, `foes/foe.ts`.
