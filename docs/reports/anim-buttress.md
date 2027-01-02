# The Buttress rears up like a tower, and crashes down horns first
![Before](../shots/anim-buttress/before.jpg)
![Now](../shots/anim-buttress/now.jpg)

## What it does now
1. **It walks** as one moves a wardrobe: one pillar at a time, and its weight comes down on each. Hooves stay where they stand.
2. **On its rounds it stops**: it looks up whether the sky still holds, sighs, and tests the roof with a hoof. It chews all the while.
3. **It looks over its shoulder** at who is behind it, before all of it turns.
4. **It notices** (0.2 s): its head goes up, with round eyes. Then **it sinks onto its haunches** and tucks its head in.
5. **It heaves itself up** on two legs, twice as high as before, and sways there.
6. **It holds its breath**, leaning back as far as it can. **The last sign**, always 0.2 s before: it snorts, shuts its eyes, and its horns go over.
7. **It falls** with a smear of horn. **It goes too far**: its hind end flies up behind it.
8. **It is stuck**: dizzy, then it pulls three times with all its weight and pants in between. Once free, it shakes off the dust.
9. **Old Cornerstone** wears all of that, with his tower on his back, and does it three times in a row.
10. **It is heard as it is seen**: a bleat, two heaves, a groan, and the snort exactly at the last sign.

## In numbers
| What                                                           | Before                 | Now                    |
| -------------------------------------------------------------- | ---------------------- | ---------------------- |
| Size of its body (health and damage are as before)             | 216 × 228              | 300 × 296              |
| Wind-up                                                        | 1.0 s                  | 1.3 s                  |
| `told` and `alive`, as `npm run sheets motion` counts them     | 17%, 16%               | 33%, 26%               |
| `player` bot, one alone, 240 fights: won, health lost, seconds | 240, 7.4, 4.0          | 238, 5.3, 3.8          |
| The same with Old Cornerstone                                  | 135 of 141, 28.3, 11.2 | 113 of 122, 24.6, 11.8 |
| Frame with two of them, as many as any room has                | 134.9 ms               | 140.6 ms               |

## What else changed
- Old Cornerstone is 1.12 times as large as a plain one, not 1.15, so that he fits under six cells.
- In `twinTowers` the second goat stood in the stone at its new size. The low house there is a row higher now, and a test checks every room.
- Its warning is as loud as those of others. Only its horns and hooves hurt, and only while they come down. Its back harms nobody.

## To know
- **Frames are 4.2% slower with two of them**, close to the limit of 5%. With four, more than any room has, they were 8 to 10% slower before the last savings. I had no graphics card.
- **Old Cornerstone loses a little more often for the bot**: 93% won, and 96% before, though it loses less health. He also fits in fewer places.
- Commit 5d4099dff doesn't compile without the one after it: I cut those two apart wrongly. 8ce60e77f moved two foes in `twinTowers`, and the one after it undoes that.
- `told` has just about doubled. It counts the light around a foe as its outline: without the lights it is 56% before and 77% now. The two strips show those numbers, in a larger frame and with more pictures than the tool draws.
- Outside of my job: in `unhurt1.test.ts`, the Foxglove's way out of `mendingRoom` takes 44 to 46 s of processor time when run alone, also without my work. Beside other tests on this VM it mostly takes 67 to 78 s, over the limit of 60, so `npm run check` failed here on that alone, also with two tests at once. I left the test and its limit as they are.
- Also outside: `isFree` in `court.ts` looks a hair outside a box whose left side is exactly at a cell's edge. So no champion comes right at a wall.
- Nobody has played this by hand or heard its sound.
