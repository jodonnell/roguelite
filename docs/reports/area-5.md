# Area 5, Where It Is Written: the inside of a book

Light is turned round here. **What is black holds, and all that is pale is only paper.** Walls and floors are thick ink that drips
from the ceilings, with letters left out of it, some in red. The pictures of each room are still there, printed on the page
in a few pale colors, and nine rooms have great letters of their own. It is the only light area. No room's shape and no rule was changed.

Each area small and out of focus, in a fight. The last two are this one, before and now: ![Small](../shots/area-5/small.jpg)

All rooms once they are won, before and then now: ![Before](../shots/area-5/rooms-before.jpg) ![Now](../shots/area-5/rooms-now.jpg)

A fight, before above and now below: ![Fight](../shots/area-5/fight.jpg)

## Three ways

I tried one room with only its pictures, with only great letters, and with both. I took **both**: the letters say "book" from
afar, and the pictures tell one room from the next. They stand beside the room as it was. ![Ways](../shots/area-5/ways.jpg)

## How figures stand out on light paper

Dark edges in place of glowing ones were the first try, and far worse: 64% of the looks at foes were lost, where it had been 17%. Now
the edges glow as everywhere, and **each figure stands in a blot of ink**, so the page around it can stay light. In a
fight the paper is at about half its light, and the wave of a won room brings it up to cream. The combs one can drop through are blue ink.

| All fights of this area (`npm run clear fight-5`) | Before         | Now            |
| ------------------------------------------------- | -------------- | -------------- |
| How clear foes are, and how many looks lose them  | 2.79, 17%      | 2.76, 18%      |
| How clear they are as they wind up                | 2.75           | 2.88           |
| How clear the hero is, and how many looks lose it | 2.12, 20%      | 2.27, 15%      |
| Script for a frame of one fight, two runs of each | 8.3 and 8.0 ms | 8.7 and 8.4 ms |
| Things drawn in that frame                        | 86             | 91             |

"Before" is main of the same night. Both were measured before my last merge of main, and not again after it.

## What is not proven

- **`npm run solid` can't tell whether ledges are as clear as before.** It looks for bright edges, so for paper I made it look for dark
  ones, with a limit twice as high. In a fight it counts mock 773, dim 1858, side 277, heavy 3714, off 77. Before, with the
  old measure: 654, 250, 174, 53, 0. In a won room mock and heavy are far higher still, as it takes printed lines for edges.
  To my eye, blue combs and gold floors are found at once: nothing else is blue and level. Please look at that first.
- Swings, boards and other furniture one can stand on keep their pale combs with a black outline.
- The hall of the lord is paper too. I saw it in films, and measured nothing in it.

`src/draw/glass/paper.ts` and `letters.ts` hold the look. `npm run solid -- --part=5` paints rooms as they are in this area.
