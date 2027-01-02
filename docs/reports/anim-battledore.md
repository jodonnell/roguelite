# Battledore, as the star of a film

Strips: [before](../shots/anim-battledore/before.jpg) and [now](../shots/anim-battledore/now.jpg). Films:
`npm run film battledore-serves`, also `-answered`, `-idles`, `-dozes`, `-doubles` and `-crowd`.

**What it does now**

1. It is a racket that hits with its own face, and has never got used to it. It is about 40% larger each way, and hovers top-heavy.
2. Alone, it practises its swing with one eye shut, and dotes on the chick that it holds by the scruff.
3. It notices you with a start: round eyes, a gulp, and every feather on end.
4. It bends back like a bow, in three pulls that creak, and holds out its chick to where the blow will go.
5. It holds its breath, trembles, and looks with one eye whether it is over.
6. The last sign, always 16 steps before: the chick goes up with a peep, its head goes down, and its cheeks fill.
7. It lets go: its head whips over with a smear, and meets the chick with its teeth bared.
8. It swings too far, hangs there upside down, and sinks, with a spiral in one eye and its tongue out. Then one can hit it.
9. If you send the chick back, it is alarmed, and the blow leaves it dazed. If it loses its chick, it is sorry.
10. In doubles, each waits for the other's serve and swings at every pass. Several keep out of each other's way.

| Measured                                                   | Before         | Now            |
| ---------------------------------------------------------- | -------------- | -------------- |
| Motion sheet: `alive`, `told`                              | 41%, 27%       | 62%, 38%       |
| The same in a wider frame, without the light around it     | 55%, 54%       | 72%, 54%       |
| Wind-up, and the rest after a serve, in steps              | 44, no own     | 74, 64         |
| `player` bot, one: health lost, hits, seconds (100 fights) | 5.5, 0.27, 3.8 | 1.9, 0.10, 3.3 |
| `player` bot, two at once (90 fights)                      | 7.0, 0.39, 4.2 | 2.1, 0.12, 4.0 |
| Frame with four in a room, without a graphics card         | 98 to 100 ms   | 108 to 110 ms  |

- **`told` has not doubled.** The old one already tilted off its own small outline. The number doesn't see the size or the toss.
- **Frames are 10% slower, over the limit of 5%.** Half of it is the larger light around it, half its larger area. Fewer parts and glows gained nothing. Not measured on a real card.
- **It is much easier than it was,** as the longer wind-up and rest show. If that is too kind, shorten `SPENT_STEPS` first. Its health and harm are unchanged. The bot played just before the last small changes of looks.
- Changed elsewhere: the chick flies back at 11, not 14, and is drawn larger (`chick.ts`, `shots/attic.ts`); `doubles.ts` serves after the new wind-up; `comeApart.ts` has its new parts; in `dollsHouse.ts` one of them starts a row lower, as it was in the ceiling.
- Looked at in about eight rounds of films and sheets, also in gray and small. Nobody has played it by hand or heard its sounds.
