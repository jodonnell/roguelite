# The six common monsters of The Quiet Floor, judged and lifted

I filmed each in a real fight that the `player` bot has (`scripts/film/quietFights.ts`, new), and in strips, gave
marks, changed them, and gave marks again after the same films. The marks are mine alone: no one else has judged them.

Marks from 1 to 10, before > now:

|              | small | waits | starts | wind-up | blow  | tired | hit   | end   | paint |
| ------------ | ----- | ----- | ------ | ------- | ----- | ----- | ----- | ----- | ----- |
| Overdue      | 4 > 8 | 6 > 8 | 6 > 7  | 6 > 9   | 5 > 8 | 7 > 8 | 3 > 9 | 6 > 6 | 5 > 8 |
| Hushpuppet   | 9     | 7 > 8 | 8      | 9       | 8     | 6 > 8 | 3 > 9 | 7     | 8     |
| Lumbago      | 9     | 7 > 8 | 8      | 9       | 8     | 7     | 3 > 9 | 8     | 9     |
| Leaflet      | 6 > 7 | 8     | 7 > 8  | 8       | 8     | 8     | 4 > 5 | 6     | 7     |
| Eavesdropper | 9     | 8     | 9      | 9       | 9     | 8     | 6 > 8 | 7     | 9     |
| Biter        | 8     | 8     | 8      | 9       | 8     | 8     | 3 > 8 | 7     | 9     |

- **All** lacked pain: they squinted at most, and some smiled on. Now each has a pose of its own for a blow that
  stuns it (`hit.jpg`, and `fight.jpg` from real fights).
- **Overdue** looked like a row of tins. She has a ruffled gown now, whose hems open one after the other, and it fans out
  behind her as she winds up. After her sweep she brakes with both hands up. Hit, she shrieks and her glasses fly up.
- **Hushpuppet** lay still for over a second. Now it tries twice to lift its finger, which flops down again. While it waits
  it looks around, taps its hem and sighs. Hit, it bends back and shakes its sore finger.
- **Lumbago** did each little habit once and then only swayed. Now they go on. A blow rattles up its back, and its hat hops.
- **Leaflet** had wings like the ears of a cat. They are spread like an open book now, beat as it hops, and it
  jumps with fright when it sees the hero.
- **Biter** bites its own tongue. **Eavesdropper** is flung back on its rope, with its ears down.

## What was checked

- No rule was touched: `src/sim/` is as it was, so nothing is harder. All drawn is still where it can be hit (`reach.test.ts`).
- Time: as many draws per frame as before (69 in a fight). The middle frame of a fight took 16.2 ms of script, before
  15.6 (+4%), from one run each on a busy VM, so that says little. By itself a Hushpuppet takes up to about 7
  millionths of a second more per frame, the Lumbago 4, the others less or nothing clear.
- The crowned Overdue wears the new gown in her own colors, and it suits her.

## Still below 8

- **Ends** (6 to 8): I left them to `foe-feel`. When an Overdue falls apart, the pieces of her gown are
  stacked the wrong way round, so the ruffles are hidden for a moment: `shatter` in `figure.ts` forgets `isBehind`.
- **Leaflet**: it is so small that little of it can be seen, and it mostly dies from one blow.
- **Lumbago, tired** and **Overdue, start**: fine, but not more than that.

Pictures in `docs/shots/look-2/`: `fight.jpg`, `hit.jpg`, `overdue.jpg`, `leaflet.jpg`. Left is before, right is now.
