# The Slipsmith, as the star of a film

Strips: [before](../shots/anim-slipsmith/before.jpg) and [now](../shots/anim-slipsmith/now.jpg). Films:
`npm run film slipsmith-flings`, `slipsmith-slips` and `slipsmith-hurries`.

**What it does now**

1. It is still an oilcan in an apron that is always in a hurry for others, but about 40% larger, with a spout of three joints for a nose.
2. Alone, it waddles to and fro on its tin legs, wipes its face with its rag, taps its foot, and sniffs up the drop at its nose.
3. It notices: its spout shoots straight up, its eyes go round, and its heels leave the floor.
4. It grits its teeth, takes the lever on its back, and pumps itself up three times. Each time its belly grows, a gulp of ink climbs its spout, and the ball at the end gets larger.
5. It holds its breath: round as a balloon, cheeks full, all of its ink held out behind it. The ball begins to glow.
6. The last sign, always 13 steps before: it screws up its eyes, leans right back, and the ball opens its own. One hears a squeak.
7. It lets go: the spout whips over its head with a smear, and the ball leaves from its end. Only then does the spout hurt.
8. It goes too far, its feet slip away, and it sits down hard, empty, with spirals in its eyes. It wipes its brow for over a second: now one can hit it.
9. A blow still sends it off on its oil, now on its back and kicking. Into a wall, and it is dented.
10. Its sounds follow all that: a gulp, three pumps that climb, a held breath, a squeak, a whip, a thud and a pant.

| Measured                                                         | Before         | Now             |
| ---------------------------------------------------------------- | -------------- | --------------- |
| Motion sheet: `alive`, `told`                                    | 4%, 16%        | 36%, 33%        |
| Body; wind-up and rest in steps                                  | 92x110; 50, 70 | 124x160; 76, 98 |
| `player` bot, one alone: health lost, seconds (180 fights)       | 3.2, 2.7       | 2.0, 2.5        |
| `player` bot, its champion: the same (90 fights)                 | 23.9, 13.3     | 21.9, 11.0      |
| `player` bot, rooms with it: health lost, not cleared (64 rooms) | 18.9, 9        | 18.7, 6         |
| Script of a frame with six in a room                             | 1.83 ms        | 1.87 ms         |
| The whole frame with six, without a graphics card                | 87 ms          | 99 ms           |

- **Painting is over the limit of 5%** in that last row: 13% with six, so about 2% for each. Drawn at its old scale it was still 8%. Not measured on a real card.
- The bots say that it is about as hard as before, or a little kinder. The differences are within chance.
- Health and harm are unchanged. Its champion is 1.2 times as large as it, not 1.35, or its trick could no longer be jumped.
- Changed elsewhere: `inkBall.ts` can begin a ball further ahead and higher. `hotoven.test.ts` takes an alphabite for who is safe in the shade, as this one now sticks out of it.
- Looked at in 14 rounds of films and sheets, also in gray at 160 pixels. Nobody has played it by hand or heard its sounds.
