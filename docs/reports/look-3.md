# Six monsters of Under the Roof, acting

Battledore, Hatboa, Skylurk, Lonesole, Tapewyrm and Fortywink, marked from 1 to 10 in strips, mended, and marked
again in the same strips (before → now). The `player` bot fought them in three real rooms, before and now: the same fights.

|            | Outline | Idle  | Notices | Wind-up | Blow  | Worn out | Hit   | End | Paint |
| ---------- | ------- | ----- | ------- | ------- | ----- | -------- | ----- | --- | ----- |
| Tapewyrm   | 7       | 5 → 8 | 7       | 6 → 8   | 6 → 7 | 5 → 8    | 2 → 9 | 8   | 8     |
| Hatboa     | 9       | 5 → 7 | 8       | 9       | 8     | 8        | 3 → 8 | 7   | 8     |
| Battledore | 8       | 9     | 9       | 9       | 8     | 8        | 4 → 8 | 7   | 8     |
| Skylurk    | 8       | 6 → 8 | 8       | 8       | 7 → 8 | 6 → 8    | 5 → 8 | 8   | 9     |
| Lonesole   | 9       | 8     | 8       | 8       | 7 → 8 | 8        | 5 → 9 | 8   | 9     |
| Fortywink  | 7       | 8     | 9       | 9       | 7     | 8        | 6 → 8 | 7   | 8     |

**What was missing in all of them:** none acted when it was hit. Each has a reaction of its own now:
[three](../shots/look-3/hit-1.jpg), [three more](../shots/look-3/hit-2.jpg), [in a room](../shots/look-3/in-a-room.jpg).
And [three blows](../shots/look-3/blows.jpg).

- **Tapewyrm** ([pictures](../shots/look-3/tapewyrm.jpg)): a blow runs through it roll by roll, and its tape blurts out. Idle, it
  rears up to feel about, and an itch runs up its back. Before it bites it backs away in three pulls. Worn out, it gulps its
  tape in lumps, and hiccups. A stray bit of tape in its wind-up is gone.
- **Hatboa**: a blow knocks its boxes zigzag, and its lid jumps off two round eyes. Idle, it peeks out further and turns over
  in there, so that the whole tower shifts.
- **Skylurk** ([pictures](../shots/look-3/idle-and-rest.jpg)): it yawns, peeps and chews, and its shutters clatter when it is hit.
  Chased until it drops, it lies there for 160 steps, but looked well again after 78. Now it looks worn out until 18 before the end.
- **Lonesole**: it folds like a bellows, and its tongue flies out. It snaps all the way down in its blow. **Battledore**: it clenches its teeth and nearly loses its chick.
- **Fortywink**: it shouts, and its cap jumps. In its blow it stretches, curls up and lands as a star.

**Numbers.** "Alive" is how much of its picture changes while it is idle, in my own, denser strips: Tapewyrm 15 → 28%, Hatboa
25 → 41%, Skylurk 33 → 40%, the others the same. One monster takes at most 3 µs more of a frame of 16,667 µs (Battledore the
most, 22 → 25 µs). I timed its own code before the last
touches, not whole frames. Nothing in `src/sim` changed, so I ran no balance.

**Still below 8:** the blows of Tapewyrm and Fortywink (a straight tape, and a small square that spins), the
Hatboa's idle (its boxes are stiff by nature), the Tapewyrm's outline and its start, the Fortywink's small outline, and the
ends of Hatboa, Battledore and Fortywink, which come from the shared way of falling apart.

**Seen, and left alone**

- In real fights the flash and the numbers of a blow hide much of a reaction, and many fall within two or three blows.
- For about 15 steps after a hit, a monster is drawn up to 65 pixels above where it can be hit (60 before), and a Battledore
  up to 108 beside it (84 before). `reach.test.ts` looks at no hits, so it can't tell.
- A Fortywink that was chased until it dropped would doze off at step 62 of its 160, as the Skylurk did. I haven't seen it happen.
