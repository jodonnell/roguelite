# The Eavesdropper, animated

Every move on a plain wall: [before](../shots/anim-eavesdropper/before.jpg), [now](../shots/anim-eavesdropper/now.jpg). In a room:
![before](../shots/anim-eavesdropper/fight-before.jpg) ![now](../shots/anim-eavesdropper/fight-now.jpg)

1. It hangs by one paw on its bell rope, which bends with it. Its ears turn to sounds one by one.
2. It leans far out to listen, and it laughs to itself behind its wing. It pulls itself up in jerks.
3. It turns round its rope with its whole body, and its eyes follow the hero.
4. It notices the hero: wide eyes, and both ears shoot up.
5. It swings back and fills itself in three gulps. Its belly nearly doubles, and its horn slides out piece by piece.
6. It holds its breath, trembling, with round cheeks and a light in its horn.
7. Last sign, always a quarter of a second before the shout: it claps its ears shut. From then on its aim is fixed.
8. It swings far ahead in 3 steps, and the shout leaves from the mouth of its horn.
9. It hangs there empty: ears down, tongue out, two heavy breaths. Then it listens whether that has hit.
10. If its own echo hits it, it lets go of its rope, lies there dizzy, shakes its head and climbs up again.

| | before | now |
| --- | --- | --- |
| told / alive (motion sheet) | 17% / 26% | 38% / 43% |
| wind-up | 0.83 s | 1.3 s |
| body that can be hit | 176 by 124 | 236 by 166 |
| `player` bot against one, 240 fights: health lost, hit in | 5.1, 23% | 2.7, 14% |
| against two at once | 8.3, 30% | 4.4, 20% |
| seconds to beat one / two | 4.1 / 5.1 | 4.1 / 4.7 |
| script of a frame, five on screen, middle value | 2.6 ms | 2.7 ms (average: 2.77 ms both) |

- It is clearly kinder than before, not only a little. To make it harder, shorten `REST_STEPS`.
- I made its light on the wall dimmer, as the sheet takes that for its body: part of the gain in "told" is only that.
- Nothing warns in red. The red edge in one picture is the game's own, for whoever has just hit the hero.
- Shared files: in `figure.ts` a foe may hover, and what a part doesn't show is no longer worked out, for every foe.
  `ropes.ts`, `attic.ts`, `comeApart.ts`, `hoot.ts`: its rope, the size of its shout, how it breaks, a slower start.
  `bookStairs.ts`: its place is 3 cells further left, as the larger body stood in the wall.
- Not checked: nobody has heard its new sounds, they were only measured. Frames were timed without a graphics card.
