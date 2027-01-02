# Huffkin, animated

Pictures: [before](../shots/anim-huffkin/before.jpg), [now](../shots/anim-huffkin/now.jpg): barge, puffs, flop and chord.
Films: `npm run film huffkin-` has each of his attacks in his hall.

## What he does now

1. He is a real pair of bellows: four folds of leather that stretch, bend and press flat, and two arms with mittens.
2. **The last sign** is the same each time: he hiccups. His moustache stands out wide, his hat hops, and 0.23 s later it hits.
3. **Barge:** he folds back like a sling in two stages, scrapes a foot, points ahead, and follows his hat. Then he skids on his heels.
4. **Puffs:** all out, then three breaths in until he is a balloon. Each cough folds him up over his long nose.
5. **Flop:** he presses himself flat twice, shoots up as a tower, turns over in the air, and lands as a cushion with spirals for eyes.
6. **Chord:** he pulls himself up by his hat and slams down. He hiccups before the second and the third wave too.
7. **Skylark, pogo:** he is squeezed under her with full cheeks. Alone, he climbs on what is left of her and nearly falls off.
8. **Rope, umbrella:** he leans into each turn of the rope. The umbrella sticks, snaps open and scares him, then he strolls.
9. **Standing:** he tips his hat, twirls his moustache or swells with pride. He waddles, and his hat turns round last.
10. **Out of breath:** he sags over his lower board with his tongue out, and pulls himself together at the end.

## Numbers

| | before | now |
|---|---|---|
| Size of the body | 150 by 130 | 178 by 156 (19 and 20% more) |
| Wind-ups of barge, puffs, flop, pogo | 1.13, 0.9, 0.97, 0.93 s | 1.2, 1.2, 1.1, 1.03 s |
| Outline that differs from standing just before the blow: barge, flop, puffs, chord | 25, 32, 10, 12% | 50, 49, 52, 53% |
| The same for skylark, pogo, rope, umbrella | 45, 59, 15, 12% | 39, 56, 37, 16% |
| `player` bot, 36 fights with each hero | 71% won, 44 s, 0.7 lives | 83% won, 43 s, 0.6 lives |
| One frame in his hall, four of him (no graphics card) | 107 ms | 105 ms |

- Nothing of him turns red. Where he comes down is told by his shadow. The rope glows in its own color, with a shadow too.
- Arms and hat can be hit, and hurt nobody. He is a little kinder than before; I gave him no more health for it.
- His sounds follow the new moves, and end with the same hiccup. I measured how loud they are, and didn't listen to them.
- Skylark and pogo changed his outline much already, and are about as they were in that. Under the umbrella the blows are hers.
- Shared with Dame Treble, and changed: how far apart the two stand (14 more), and the look of the rope.
- Tried together with `claude/anim-treble` as it was at 07:13 UTC: no clash, and they look like one pair. Once both are in,
  nothing uses `DANGER` in `src/draw/duet.ts` any more, and lint stops there until that line is deleted.
