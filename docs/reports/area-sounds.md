# What each area sounds like when nobody fights

**Nobody has heard any of this: it was only measured.** To listen, open `docs/sounds/area-sounds/index.html`. Its buttons play
each area live, from the game's own code, so there are no recordings. One can switch on and off the steps, the music, a
fight, and "as it was before", turn the air up or down, and play each small thing by itself.

| Area             | Always there, and never the same         | Now and then                                     | Steps and landings                 |
| ---------------- | ---------------------------------------- | ------------------------------------------------ | ---------------------------------- |
| Below Stairs     | A simmer, and a little steam             | Pots bubble, drops, iron ticks as it cools, a lid | Flagstones, some of them wet       |
| The Quiet Floor  | A low hush that comes and goes           | A shelf creaks, a far page, a book falls over, the house breathes out | Carpet, and a board now and then |
| Under the Roof   | Wind in the beams, with a thin whistle   | A gust, a sheet on a line, a long beam, a knock  | A quilt on a hollow board          |
| Over the Roofs   | Wide wind, another one in each ear       | One to three far bells, a gust, a weathervane    | Slates that clack                  |
| Where It Is Written | Hardly anything                       | A pen writes a word, ink drips, a page, a nib    | Dry paper that crinkles            |

Before, there was nothing but music between fights, and steps were the same everywhere. What comes now and then is drawn by
chance: how long it takes, from where, how near, and never the same one twice in a row. In a fight only 30% of the air is left and
nothing small is heard. With a lord, at the end of a run and on the pages there is none. As the hunter comes, it goes down.

## Measured
| A minute of each, in dB(A)                     | 1     | 2     | 3     | 4     | 5     |
| ---------------------------------------------- | ----- | ----- | ----- | ----- | ----- |
| The music, mean                                | -54.4 | -53.9 | -54.4 | -53.4 | -53.9 |
| The air, mean                                  | -65.7 | -71.5 | -68.9 | -64.6 | -68.5 |
| The air is below the music by                  | 11    | 18    | 15    | 11    | 15    |
| A step, all nine heroes (it was -60.3)         | -61.0 | -59.2 | -59.1 | -59.4 | -58.8 |
| A landing (it was -54.9)                       | -55.1 | -54.1 | -53.4 | -54.0 | -53.7 |

- **How alike:** the air of two areas differs by 4.4 dB in each third of an octave at least (kitchens and attic), and by 12.4 at most
  (library and book). Steps differ by 3.2 (flagstones and slates) to 8.5 dB (attic and book). Where it was all the same, that was 0.
- **Warnings:** in five fights, one in each area, one warning was on the edge of being drowned, the Sockdolager's. I played that
  fight six times over with the air and six times without: it stands out for 51% and 50% of its time. So that isn't the air.
- **Cost:** about 4% of one core on this VM, beside the game and not in its frames, and 3 ms once as it begins.

## What to listen for first
1. Are the bells over the roofs far enough away? They ring in G and D, as the music does, but it doesn't wait for them.
2. Is the pen in the book tiring? It is the highest of all, and the one that comes most often there.
3. Flagstones and slates are the two grounds most alike.
- If it is all too loud or too soft: `loud` in each file of `src/sound/areas/`. `npm run sounds areas` measures again, and
  `npm run sounds areas page` makes the page anew. It doesn't follow changes by itself.
- Not mine, and left as it is: the Sockdolager's warning is the faintest in a crowd, and stands out by about 3 dB where others have 13 or more.
