# What is heard in a fight
**Nobody has heard any of this.** A bot fought 18 fights, two in each part of the castle and one with each of eight lords, and I
measured them. To listen, open `docs/sounds/impact-sound/index.html`.

| In 18 fights, 8 minutes                                 | Before  | Now     |
| ------------------------------------------------------- | ------- | ------- |
| Of 265 warnings, drowned for most of their time         | 4       | 1       |
| The faintest tenth of them stands out by no more than   | 8 dB    | 11 dB   |
| From the softest warning of a foe to the loudest        | 15 dB   | 3 dB    |
| Most sounds that begin within a tenth of a second       | 24      | 13      |
| Loudest moment in the fullest fight, where 1 would clip | 0.75    | 0.45    |
| Music stands out somewhere, in rooms and with lords     | 49, 64% | 49, 64% |

## What I changed

- **Warnings:** 28 were mended. The Hundredwight's leap was 10 dB too soft, and the Sockdolager 5 dB too loud.
- **Piles:** of most kinds only 2 to 4 begin at once, and together they are hardly louder than one. Nearly all that is left out are coins.
- **All else goes down by 3 dB for a third of a second** as a warning begins. Levels changed, but no timing.
- **Music:** each blow used to end the moment in which it makes way for a warning. Now it stays down for 0.9 seconds.
  It isn't louder, and is heard for half of a fight in a room. For more, raise `MUSIC_LEVEL` in `output.ts`.
- **Too loud and often:** the grandmother's answer, the miller's boom, the magpie's theft, the chimney, the lucky penny and a few more.

## The ten that I trust least

1. The Bridegone's boots: mostly a hiss, like a swing. The one warning that is still drowned.
2. The Hundredwight's leap, three times as loud: it may be harsh now.
3. Nobody's "fetch", half as loud again, for the same reason.
4. All that dips under warnings: with many foes one may hear it go up and down.
5. Coins: nearly half of them are left out now, so their tune has gaps.
6. The grandmother's answer, half as loud: it may have lost its triumph.
7. Swings that hit nothing: about 10 dB softer than hits, and perhaps too soft.
8. The warnings of the biter and the candleback, which are both mostly hiss.
9. The Sockdolager's warning, half as loud: does such a large foe still sound large?
10. The blow of the second jump with cloud boots: it came 103 times, and hardly varies.
## Left to do, and for whoever merges this

- Not measured: two warnings at once that cover each other, the hunter's fight, and the Shortwick candle, whose warning is still 4 dB too loud.
- Shared: a commit of its own for `knip.json`, three lines for the new tool.
- To add to AGENTS.md: "`node scripts/sounds/fights.mjs` tells which warnings are drowned in fights, and with `often` how loud each sound is.
  Too many of a kind: `crowds.ts`. Too loud: `TURNED_DOWN` in `levels.ts`. A new wind-up needs a line in `LEVELS` there."
