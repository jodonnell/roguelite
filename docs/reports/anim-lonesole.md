# The Lonesole opens its mouth before it strides
It is a giant's lost boot that leaps at the hero, as before. Now one sees what it is about to do, and what it costs it.
![Before](../shots/anim-lonesole/before.jpg)
![Now](../shots/anim-lonesole/now.jpg)
![Now, in a room, every eighth step: the crouch and the leap, which the sheet leaves out](../shots/anim-lonesole/leap.jpg)

## What it does now
1. Alone, it taps its toe like one who waits, looks behind it for the other boot, and sighs so that its shaft sinks.
2. Then it clomps about its place to look for it: heel first, all of its weight behind, and the laces come after.
3. It notices the hero: its shaft shoots up, its bow stands like ears, its eyes go wide.
4. It rocks back onto its heel. Its toe goes up, and the sole comes off it: there is a mouth under it, with nails for teeth.
5. It gapes as wide as it can, and totters there with its breath held.
6. The last sign: clap. It shuts, and crouches as flat as a spring. That is always 13 steps (0.22 s) before it leaps.
7. It shoots up with a smear of its own glass. At the top it bows and looks down, and its sole begins to glow: that is what hurts.
8. It lands flat, pressed together by its own weight, and its sole sticks to the floor.
9. Its tongue hangs out of the top. It tugs, pants, tugs with all its might, and comes off with a pop.
10. When it falls, its tongue and bow sail away, and its foot and shaft topple over. Each of these has its sound, the clap above all.

## In numbers
| What | Before | Now |
| --- | --- | --- |
| Body that can be hit (wide × high) | 170 × 176 | 232 × 234 |
| Wind-up | 0.97 s | 1.25 s |
| `alive` and `told` on the sheet | 4%, 11% | 46%, 16% |
| The same without the light on the floor, which doesn't move | 6%, 26% | 68%, 54% |
| `player` against one alone, 48 fights: won, seconds, health lost | 46, 4.7, 3.6 | 48, 4.8, 2.5 |
| Drawing a frame with five in a room, without a graphics card | 136 to 140 ms | 162 ms |

Health, harm and gold are as they were. What it rears up can be hit and harms nobody. Once it has clapped it doesn't turn, and it never
leaps backwards, so whoever runs under it is rid of it. It fits all nine rooms it is in, but two held it fast, so in `nurseryLine` the bridge
is a cell thinner, and in `hungryLoft` the swing hangs a cell lower. The champion's crown and stocking, and a lucky one's hat, sit on its shaft.

## What isn't as asked
- **Frames are 15 to 19% slower, not 5%.** Drawn at its old size it takes as long as the old one, so that is all its size. It wasn't measured on a real card.
- **`told` on the sheet rose by half, and didn't double.** It did without the light on the floor, which the sheet counts as part of it.
