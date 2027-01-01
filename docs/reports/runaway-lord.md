# The Bridegone, a lord that runs away

A bridegroom who climbed out of a window on his wedding day, a hundred years ago, and still runs, with the kettles of his wedding tied to him. He is the
second lord of "Over the Roofs": once the family has beaten the Hundredwight, the seed says which of the two is there.
Why it is as it is: `docs/design/runaway-lord.md`. Pictures and a clip: `docs/shots/runaway-lord/`.

**How it plays.** He runs from house to house, and there are two ways after him: along the roof, or over the washing, which springs and is quicker.
Strike his kettles as he runs, and he falls on his face. Strike the post of the line that he is on, or the chimney that coughs. Hit back his white
slipper, the last that he throws. At the last gable he whirls the kettles: strike those, and he is tied up in his own string. Then his bride runs past.

**Measured** in 81 fights of middling bots: 39 seconds, 51% won, and by each hero 44 to 67%. No more than 0.6 seconds in which nothing could be done
to him, and 4.1 without a blow (doorward 5.8, angler 5.2). The Hundredwight takes 63 seconds and 41% win, in 27 fights. Magpie, miller, warhorse
and angler need only 26 to 32 seconds, which is less than the 35 that you asked for. Only from afar he was beaten in 35% of fights, before his last tenth of health.

**The boss designer's review is followed,** but for one thing: a bot that chooses nothing should do clearly worse, and wins 44% and not 50%. In 36
fights that may be chance. Whether choosing is felt is for a hand on the keys to say. I only saw him played by bots, and heard nothing of him.

**The five weakest things that I saw, and mended**

1. Whoever stayed behind left him standing out of sight for ever. Now he comes back to look.
2. He fell twelve times in a fight, by nearly any blow. Now he falls six or seven times, and each of them is earned.
3. His teal trousers were lost against the teal roofs. They are gold now, and the camera looks ahead of him as he runs.
4. The last gable was over before one saw what he does there. Now he whirls first, and it takes six seconds.
5. His bride came by only as the castle was shown already. Now all of it is over before that.

**Not done:** he has no new ideas for a second fight, as the other lords have. He does remember whom he felled, and opens with that.
"Avenged by", in the story of the family, goes by the part: whoever beats the Hundredwight also avenges those whom the Bridegone felled.

**For AGENTS.md** (I changed nothing there)

- What claude/climb-lord wrote about `others`, and: "It also needs a sign in `src/draw/lordDoors/signs.ts` and a line in `src/sound/music/lords.ts`."
- "A scene for `npm run film` can have a bot play it: `scripts/film/bridegone.ts`."
