# The Crumbailiff boils over before it bowls
It is a pork pie that guards its mat with a rolling pin, as before. Now all of it says so.
![Before](../shots/anim-crumbailiff/before.jpg)
![Now](../shots/anim-crumbailiff/now.jpg)

## What it does now
1. On guard it marches with its knees up, rolls from foot to foot, and turns with a hop that its hat comes after.
2. When nothing happens it knocks on the floor with its pin, sets its hat straight, or clears its throat so that its lid lifts.
3. It notices the hero: all of it jumps, the hat highest, with wide eyes.
4. It ducks, and swings the pin back over its head.
5. It roars. Its lid gapes over pork and a glowing egg, a foot goes up, and it swells and rattles more and more.
6. The last sign: the lid claps shut and throws the hat into the air. That is always 11 steps (0.18 s) before the pin comes.
7. It bowls under-arm, with a smear of the pin's own wood for 5 steps, and lunges so far that a leg flies out behind.
8. Then its hands are empty. It looks out for its pin with a hand at its brow, and shifts from foot to foot.
9. The pin comes back and knocks it over. It sits with the pin in its lap, pants, and wipes its brow.
10. Off its mat it throws up both arms and runs home, with its lid flapping. Each of these has its sound, the clap above all.

## In numbers
| What                                                          | Before       | Now          |
| ------------------------------------------------------------- | ------------ | ------------ |
| Body that can be hit (wide × high)                            | 128 × 120    | 168 × 184    |
| Wind-up, and rest after it                                    | 0.77, 0.77 s | 1.07, 1.03 s |
| `told` at the last step of the wind-up                        | 14%          | 22%          |
| `told` while it holds its breath                              | 13%          | 31 to 36%    |
| `player` in its five rooms: health lost, rooms cleared of 320 | 21.1, 305    | 21.0, 305    |
| `player` against one alone: hits in 160 fights                | 18           | 7            |

Health, harm, and the size and speed of the pin are as they were. While it winds up, what it flings out can be hit and harms nobody.
In the room `splitPantry` it stands four marks further left, as a wall was in its way.

## What isn't as asked
- **`told` didn't double at the last step**, where the sheet takes it: there it crouches. It is 2.5 times as much just before.
- **Frames are slower than the 5% allowed.** Five in a room took 4 to 20% longer, drawn without a graphics card and with about 5% of noise. Its size, its glows and its many parts each cost some of it. It wasn't measured on a real card.

## Seen elsewhere, and left
- The champion in its own realm still has a red strip on the floor and a red glow around its pin.
- Any foe that is hit again and again still turns reddish, and the edge after it has hurt the hero is red: both are in `figure.ts`.
- The sheet of `npm run sheets motion` cuts off its last two columns, so the end of each wind-up isn't on it.
- `ideas.test.ts` and `replay/tell.test.ts` hung on what one castle happened to have, so they look at more castles now.
