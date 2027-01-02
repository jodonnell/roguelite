# Eiderdowager, as the star of a film

Strips: [before](../shots/anim-eiderdowager/before.jpg) and [now](../shots/anim-eiderdowager/now.jpg). Films: `npm run film goose-`, with the new
`goose-sails`, `goose-waddles` and `goose-hops`.

**What it does now**

1. She has new glass: a pearly neck that bends, two wings with feathers that part, brows, a beak with a tongue, and a quilt with five shapes.
2. Each attack begins with round eyes and a start. Then she gathers, holds her breath, and nothing of her turns red any more.
3. The last sign is the same for all, 13 steps before the blow: her eyes shut, her crown leaps off her cap, and it goes "ting".
4. Swoop: she rears up with both wings over her head, dives with streaks behind her, and sits there seeing double.
5. Pillows: she becomes a fat sack and shakes three pillows up. Drop: she stands up tall, snaps open into a roof over you, and lies there flat.
6. Peck: she crouches with spread wings, hisses and scrapes the floor. Her beak gets stuck in it, and she tugs with her whole body.
7. Honk: her beak goes to the ceiling as she fills up. Then her neck aims high or low, and that is where the first honk goes.
8. Balloon: gulp by gulp she swells until only a head sits on a ball, and off she goes.
9. Between attacks she looks through her glasses, ruffles her feathers or sniffs. She sails at first, waddles with one seam burst, and hops with two.
10. Worn out, she sits with her tongue out and fans herself. Once flat, she fills herself up again with one deep breath.

| Measured                                                          | Before                 | Now                    |
| ----------------------------------------------------------------- | ---------------------- | ---------------------- |
| Outline changed by the wind-up (`told`): swoop, pillows, drop     | 31%, 40%, 43%          | 58%, 48%, 78%          |
| The same: peck, honk, balloon                                     | 43%, 40%, 18%          | 61%, 51%, 36%          |
| Wind-ups of the six, in steps (before, shorter in later phases)   | 62, 52, 76, 58, 54, 62 | 72, 66, 80, 70, 68, 76 |
| `player` bot, 108 fights: won, lives lost, seconds                | 46%, 1.1, 52           | 64%, 0.8, 50           |
| Script of a frame in her hall, middle of four runs each, in turns | 6.6 ms                 | 6.7 ms                 |
| Her pictures painted ahead, all of them on one thread             | 0.75 s                 | 1.3 s                  |

- **`told` doubled only for the balloon**, and nearly for the swoop and the drop. The pillows gained least. The motion sheet has no bosses, so a strip of my own measured both versions in the same way.
- **She is kinder than "a little":** 18 in 100 more fights won. If that is too much, lower `idleSteps` in `eiderdowager.ts` first. Her health and harm are unchanged, and a bot that only strikes wins 2 to 4 in 100 (2 before), one that stays away 9 to 11 (7 before).
- She is drawn 13% larger, and more with her wings out. Her head and wings can be hit where they are seen. What hurts is about as large as before.
- She hangs lower before a swoop and the balloon, so that her head stays in the picture.
- The thread that shows the balloon's way stays, as no pose can tell where she bounces, but it is gold now, not red (`threads.ts`).
- **Left alone:** pillows and honks still have red edges, and a falling pillow a red ring on the floor. All shots share those.
- She has no champion glass. Without a graphics card, frames were measured by their script alone; several of her at once cost about 0.05 ms more each.
- Looked at in about ten rounds of strips and films, also small. Nobody has played her by hand or heard her sounds.
