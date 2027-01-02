# Three heroes that move: Doorward, Miller, Grandmother

Only the drawing has changed: nothing in `src/sim`, no timing, no reach. To film: `npm run film life-`.

Pictures: Doorward [before](../shots/look-heroes-3/doorward-before.jpg) and [now](../shots/look-heroes-3/doorward-now.jpg),
Miller [before](../shots/look-heroes-3/miller-before.jpg) and [now](../shots/look-heroes-3/miller-now.jpg),
Grandmother [before](../shots/look-heroes-3/grandmother-before.jpg) and [now](../shots/look-heroes-3/grandmother-now.jpg).

**What is new for all three** (since joined into `src/draw/heroes/life/`: see [heroes-joined](heroes-joined.md))

- Head, free hand and what they carry come after the body and swing past it. Never the weapon in a blow: it is where it hits.
- New poses: stopping, turning round, the top of a jump, a hard landing (only from higher than a jump of their own), the
  moment after a blow, the second half of being hurt, and a bounce as they come to lie.
- They look at the nearest monster, not only at one that winds up. Their eyes go wide if one winds up near them, and they
  smile after a win.

**What each has of its own**

- **Doorward:** his whiskers are two wings that fly, droop and rise with his mood. The door rides up and down on his back. After
  a win he bows to the guest. Waiting, he knocks, puts his ear to the door, and shrugs. After he bursts out he
  puts the door onto his back: he held one stiff pose for half a second there.
- **Miller:** beard, mouse and moustache swing. His belly goes on when he stops, and the stone jumps up after a smash.
  After a handful of flour he shakes off his hand.
- **Grandmother:** the arm that throws her needle was hidden behind her: now it is seen. On guard she bobs, and stamps now
  and then. She lands in a curtsy, dashes flat, and her point springs up after a thrust. She grits her teeth when hurt.
  Waiting, she looks along her rapier, flicks it, and pushes up her glasses.

**Marks, from 1 to 10** (my own, given to both after comparing the films; what was an 8 is nearly as it was)

| What                       | Doorward | Miller | Grandmother |
| -------------------------- | -------- | ------ | ----------- |
| Standing, waiting          | 5 → 8    | 6 → 8  | 5 → 8       |
| Running, stopping, turning | 5 → 8    | 6 → 8  | 5 → 8       |
| Jump: up, top, falling     | 6 → 8    | 6 → 8  | 5 → 8       |
| Landing softly             | 6 → 8    | 6 → 8  | 6 → 8       |
| Landing hard               | 4 → 8    | 4 → 8  | 4 → 9       |
| Dashing                    | 8 → 8    | 8 → 8  | 6 → 8       |
| Blows of the row           | 6 → 8    | 7 → 8  | 7 → 8       |
| Blows up and down          | 6 → 8    | 6 → 8  | 7 → 8       |
| Knack                      | 4 → 8    | 6 → 8  | 4 → 8       |
| Being hurt                 | 6 → 8    | 6 → 8  | 6 → 8       |
| Falling in the end         | 8 → 8    | 8 → 8  | 8 → 8       |
| Face                       | 4 → 8    | 5 → 8  | 4 → 8       |

**Numbers**

- A frame, old and new by turns, 3 or 4 rounds of up to 130 frames, without a graphics card (not measured on a real one):
  Miller running -1%, Doorward running +1.1%, Grandmother fighting -2.2%. The Miller's knack: +1.7% against today's `main`
  (+3.3% against the `main` I began from, which had another sky). Rounds differ by 1 to 7% from each other.
- New test, `test/draw/life.test.ts`: in the first step of a blow out of a run and two turns, each tip is as far as the rules hit.
