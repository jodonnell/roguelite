# The monsters of Over the Roofs, beside each other

I filmed all six in real rooms, with the `player` bot and the camera of the game (`npm run film look4-`), and in strips.
**In a real fight one mostly sees them being hit, and there none of them did anything:** they flashed white and kept a calm or
sleepy face. That was the weakest thing about all six. Nobody has played this by hand yet.

## Marks, before → now (out of 10)

| Monster     | Outline | Life  | Start | Wind-up | Blow  | Worn out | Hit   | End | Paint | What was missing                                       |
| ----------- | ------- | ----- | ----- | ------- | ----- | -------- | ----- | --- | ----- | ------------------------------------------------------ |
| Moonbob     | 8       | 6 → 8 | 8     | 8       | 5 → 8 | 7 → 8    | 5 → 8 | 8   | 8     | It swung as a stiff disc with one face                 |
| Buttress    | 9       | 7 → 8 | 7 → 8 | 9       | 9     | 8        | 5 → 8 | 8   | 9     | Hit, its head didn't even move                         |
| Dingle      | 7       | 8     | 7     | 8       | 8     | 7        | 6 → 8 | 7   | 8     | A bell that didn't ring when struck                    |
| Rodomontade | 9       | 6 → 7 | 7     | 7 → 8   | 6 → 7 | 9        | 6 → 8 | 8   | 8     | Such a long neck, and it was a pole                    |
| Dandelord   | 9       | 8     | 6 → 8 | 8       | 6 → 7 | 8        | 7 → 8 | 7   | 8     | It blew without its body, and noticed one with a blink |
| Sockdolager | 7       | 7     | 7 → 8 | 9       | 8     | 8        | 5 → 8 | 8   | 8     | It looked sleepy while it was struck                   |

## What is new

- **Hits, all six** ([picture](../shots/look-4/hits.jpg)): eyes shut, then wide open, and each body answers in its own way. The Moonbob's
  cap jumps and its jaw rattles, the goat's head flies back, the neck of the Rodomontade is knocked in and springs up, a dent runs
  down the Sockdolager, the Dingle rings, the Dandelord is thrown back. In a wind-up only 0.3 of it shows, so that the warning stays clear.
- **Moonbob** ([picture](../shots/look-4/moonbob.jpg)): it swallows before it is full, roars along its path with its tongue behind it, hangs
  at the far end with a round eye, and is dragged back seasick. Asleep, it snores louder each time until its own snort half wakes it.
- **Starts** ([picture](../shots/look-4/starts.jpg)): the stone goat jumps with all four hooves off the roof, the Sockdolager's threads stand
  on end, the Dingle rocks as an alarm bell does. All tufts of the Dandelord stand up, and its monocle jumps out.
- **Blows:** the Dandelord's is a sneeze with all of its body; the thunder throws the Rodomontade higher. The Buttress chews its cud.

## Still under 8

- The outlines of Dingle and Sockdolager: one is tiny, the other a tube. Both are what they are; I left them.
- The blow of the Rodomontade lands where the lightning does, far from its body, and the Dandelord's tufts hide it as it blows.
- Life of Rodomontade and Sockdolager; start of the Rodomontade; start, worn out and end of the Dingle; end of the Dandelord. Better or as before, not yet great.

## Checked

- No rule changed: nothing in `src/sim/`. All that is drawn is where it can be hit (`reach.test.ts`). 3 new tests, for the hits.
- Time for a frame, old and new by turns, in 9 films: between 1.9% less and 0.6% more. That was without a graphics card.
- After main got its green night I filmed them again: all six stand out from it. As the castles changed too, those fights aren't the same ones
  as before. The pictures here are of staged fights, which are the same but for the hue of the room.

## Seen, and left alone

- "my hair!" pops up in words as a Dandelord is blown bald. Words popping up were turned down elsewhere.
- Whoever has just hurt the hero gets an orange edge for a moment (`figure.ts`), which is close to a body that turns red.
- The map covers what flies at the top right, most often a Moonbob.
