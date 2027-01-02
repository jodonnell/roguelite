# Puddlewick, animated

It is still the old candle that bows and pours its wax. What is new is that one sees it coming, and that it costs it dearly.

| ![before](../shots/anim-puddlewick/before.jpg) | ![now](../shots/anim-puddlewick/now.jpg) |
| ---------------------------------------------- | ---------------------------------------- |
| Before                                         | Now                                      |

## What it does now

1. **Walks** in heaves: its body leans ahead, then its foot is dragged after it.
2. **Passes the time:** sniffs up its running nose, wipes it with its sleeve, and minds its flame when a draft gets at it.
3. **Starts** (0.1 s): all of it goes up, with wide eyes and an open mouth.
4. **Melts** down into itself, while its flame flares up.
5. **Heaves** all that wax up over its head in both sleeves: now it is about a third taller.
6. **Holds** it, bent far over backwards, and wobbles under the load.
7. **Last sign,** always 11 steps before it lets go: it shuts its eyes, and its flame draws in to a needle. One hears that too.
8. **Lets go:** the wax flies over in one sheet for 5 steps. Where that lands, the wave runs out, as before. Jump it.
9. **Is stuck** with its head in its own wax for about a second, with dazed eyes, and pulls twice until it pops off: hit it now.
10. **Pants,** burnt down to half and smoking, gets up, and is lit again.

No red, no marks: I also took away the red glass that lay on the floor where its wax would run (`warnings.ts`). In `flueClimb`, its place moved by 5 cells on the same ledge: the ceiling was too low for it there.

## Numbers

|                                         | Before   | Now      |
| --------------------------------------- | -------- | -------- |
| Body                                    | 64 × 176 | 84 × 232 |
| `alive`                                 | 34%      | 72%      |
| `told`                                  | 37%      | 56%      |
| Wind-up                                 | 0.8 s    | 1.2 s    |
| Two of them: hits on `player` per fight | 0.08     | 0.05     |
| Frame with six of them, without a card  | 55.5 ms  | 58.1 ms  |

- **`told` has not doubled:** it is half as much again. Its foot and trunk stay where they are, and the tool counts those.
- **The frame is 4.8% slower,** measured with six at once, in three turns each. It was 6%, until what lies on its face lost its glow. Turns of the same game differ by up to 7%, so this is close to the limit, not safely below it.
- **The bot fought 60 times.** So few hits say "not harder", and no more than that.
- Its champion wears the new glass. `npm run film puddlewick` has five scenes. Nobody has played this by hand yet.
- Not mine, and left: the frame of `npm run sheets motion` is too low for tall monsters, and cuts off what they hold up.
