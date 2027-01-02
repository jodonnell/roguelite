# The Sloshpot throws its jam, and one sees it coming

![Before](../shots/anim-sloshpot/before.jpg)
![Now](../shots/anim-sloshpot/now.jpg)

## What it does now
1. **It flies** with heavy strokes of its two lids, drops between two of them, and its jam sloshes after it.
2. Now and then **it swirls its jam** and looks down at how much there is. It dozes with a bubble on its rim.
3. **It notices** (0.15 s): both lids go up, and its eyes and mouth are round.
4. **It gathers** (0.6 s): it leans away, and in three gulps its jam climbs out into one large ball, which a lid holds up.
5. **It holds its breath**, with full cheeks, and shakes under the weight.
6. **The last sign**, always 0.2 s before: it ducks and shuts its eyes, and the ball opens its own.
7. **It throws** like a shot-putter, with a smear of jam for a few pictures. The ball that flies has the same face.
8. **It goes too far**: the empty glass swings over, and the lid claps shut too late.
9. **It is worn out**: empty, with its tongue out, flapping with one lid after the other. It sinks to where one can hit it.
10. **Count Bottomless** wears all of that: the ball lifts his crown. Before his own trick he blows himself up, without a ball.

## In numbers
| What                                                       | Before     | Now        |
| ---------------------------------------------------------- | ---------- | ---------- |
| Size of its body                                           | 146 × 88   | 194 × 117  |
| Wind-up                                                    | 0.8 s      | 1.2 s      |
| `told`, how far its outline changes until it throws        | 17%        | 35%        |
| `alive`                                                    | 58%        | 59%        |
| `player` bot, one alone: health lost, seconds (240 fights) | 2.3, 3.0 s | 1.2, 2.4 s |
| `player` bot, three at once: health lost, seconds (240)    | 3.3, 3.6 s | 1.4, 4.0 s |
| Script of a frame with four of them, in the middle         | 1.75 ms    | 1.75 ms    |

Its health and the damage of its ball are as before, so the longer wind-up makes it kinder.

## What else changed
- No red flood. Its lids and the ball that it holds up can be hit too, and that hurts nobody who touches them.
- Under a low ceiling it throws flat. At its new size, the ball burst on the stone above it at first.
- Several no longer hover in one place: each keeps 3.5 cells further out than the last.
- `npm run film sloshpot` has five scenes of it. It is heard as it is seen: lids, three gulps, a strain, and a squeak as the ball opens its eyes.
- It stands one mark further right in `cellarBend`, and the window that teaches in `pantryDrop` hangs 12 pixels aside.

## To know
- The red ring where the ball lands, and the red edge of whoever has just hit the hero, are there for all foes. I left them.
- `npm run sheets motion` draws 8 pictures in a row, but the sheet cuts off the last two. So these strips have 6.
- Nobody has played this by hand, and the sound was made without being heard.
- The frames were measured without a graphics card, each time in the same fight with the old and the new drawing.
