# Bellguard, Magpie and Foxglove Witch, animated anew

Only the drawing changed: nothing in `src/sim`, no timing, no reach. The tests for the tip of each weapon are untouched
and pass. Each strip below is filmed by the real rules with `npm run sheets strips <hero>`, which is new.

![Bellguard](../shots/look-heroes-1/bellguard.jpg)
![Magpie](../shots/look-heroes-1/magpie.jpg)
![Foxglove Witch](../shots/look-heroes-1/foxglove.jpg)

**Marks, by my own harsh eye, before → now.** "Top" is the top of a jump and the fall. "Down" is the blow down.

|           | stand | near a foe | set out | run | turn | stop | jump | top | land soft | land hard |
| --------- | ----- | ---------- | ------- | --- | ---- | ---- | ---- | --- | --------- | --------- |
| Bellguard | 3→8   | 2→8        | 6→8     | 4→8 | 5→9  | 5→8  | 5→8  | 5→8 | 5→8       | 5→8       |
| Magpie    | 6→9   | 2→8        | 6→8     | 6→8 | 6→8  | 5→8  | 6→8  | 7→8 | 6→8       | 6→9       |
| Witch     | 4→9   | 2→8        | 4→8     | 3→8 | 4→8  | 3→8  | 4→8  | 5→7 | 5→8       | 5→8       |

|           | dash | blow 1 | blow 2 | blow 3 | up  | down | knack | hurt | win | fall |
| --------- | ---- | ------ | ------ | ------ | --- | ---- | ----- | ---- | --- | ---- |
| Bellguard | 6→7  | 7→8    | 6→8    | 6→8    | 6→8 | 6→8  | 6→8   | 4→8  | 6→8 | 4→8  |
| Magpie    | 7→8  | 7→8    | 7→8    | 7→8    | 7→8 | 7→8  | 5→7   | 4→8  | 6→9 | 5→8  |
| Witch     | 6→8  | 6→8    | 6→8    | 6→8    | 4→8 | 6→8  | 4→8   | 4→8  | 5→8 | 5→8  |

- **All three:** knees, head and hands follow one after the other. Blades are broad in the step that hits. They look at the
  nearest foe, are startled by one that draws back, wince, and are glad after a win.
- **Bellguard:** the sword drags after him, his bell is never quite where his head is. Left alone, he knocks at it.
- **Magpie:** wings and tail brake it and fold one by one. Left alone, it throws up a knife and admires itself in the other.
- **Witch:** she skips, and her lantern hangs and swings. Left alone, she knocks at it, and somebody in there answers.
- **Still 7:** the Bellguard's dash (one long lean, and his feet hardly show), the Witch's fall (she hangs rather still)
  and the Magpie's grab at nothing (it is over in a few steps).
- **Cost:** 4 to 5 millionths of a second more in each frame for the hero, by script, of about 1 ms in all: under 1%.
  A whole frame on this VM has no graphics card and varies by more than 3%, so that I could not measure.
- Seen in the real game too, at the normal camera, and with each of their six found weapons.

**For whoever merges:** look-heroes-2 and 3 clash with this in `src/draw/heroes/figure.ts` alone. All three add a layer over
the pose. Mine is called `weight`, so keep both sides of each clash.
**Seen, and left:** the first turn of a figure is never animated (`hasLooked` in `figure.ts`).
