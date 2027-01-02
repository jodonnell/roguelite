# Dandelord, as the star of a film

![Before](../shots/anim-dandelord/before.jpg)
![Now](../shots/anim-dandelord/now.jpg)
As small as on a far TV, in gray: before above, now below. ![](../shots/anim-dandelord/far.jpg)

**What it does now** (`npm run film dandelord` films it)

1. Its hair is a clock of seven tufts. It pushes itself along with that as a jellyfish does, and its body trails behind.
2. It twirls its moustache, pulls its bow straight, and preens if you look at it. Its face goes round before its body does.
3. It starts: eyes wide, moustache up.
4. It folds its hair like an umbrella, tucks up its legs, and its chest swells with a long breath in.
5. All of it bursts open, half as large again. One of the seven tufts points at you.
6. It holds its breath: cheeks full, on its toes, trembling, and still growing.
7. The last sign, always 12 steps before: its eyes go shut, its hair draws in, and it squeaks. It aims no more from here on.
8. It lets go: each tuft is torn long, and its seed flies the way that the tuft pointed.
9. It hangs there bald like a wet glove, its monocle out of its eye, and feels for its hair, which pops up again tuft by tuft.
10. Blown bald by you, it is shocked, peers after its hair, sobs, and then is as vain as before.

**Numbers**

- A third larger, and the body that is hit too: 136×188 → 180×240. While its hair is open, a blow at that counts as well.
- The wind-up takes 78 steps (1.3 s), not 54. It waits 100 steps before one, not 90, and is bald for 92, not 84.
- The `player` bot alone against one, about 100 fights each: hit 0.25 times a fight (was 0.36), loses 5.6 (was 7.8). A little kinder.
- Its champion, the Earl of Weeds: 71 of 86 fights won, was 88 of 100. That is within chance. He is bald a little longer (190 steps, was 165).
- **`told` has not doubled:** 17% on the sheet (was 13%). The sheet cuts off the opened hair. In a taller frame without the light
  on the floor it is 51% (was 30%). `alive` is 28% (was 24%), and 49% (was 43%) in that frame.
- **A frame is over the limit of 5%:** five in a room take about 150 to 154 ms, were 134 (+12 to 14%), painted without a graphics
  card. It was +21% at first. Script is about 0.6 ms of it, and the rest is the larger area. Not measured on a real card.

**Also changed, a line or so each**

- `figure.ts`: a part may say `isInner`, as what lies in a face: then no edge is drawn behind it, which nobody would see.
- `seedTime.ts`: it hangs less far below the sock, as it is too tall now to hang where it did. `bellRopes`: it stands 2 columns to the left.
- `comeApart.ts` knows its new parts. The Earl has poses of his own: he digs in his basket, and throws a pip with each swing.
- The sound follows the same steps: a start, a breath in, an umbrella, a held chord, the squeak, and the pops of new hair. The tests
  of sounds pass, but I can't hear, so nobody has listened to it yet.
