# The Bridegone, a lord that runs away

A bridegroom who climbed out of a window on his wedding day, a hundred years ago, and still runs, with the kettles of his wedding tied to him. He is the
second lord of "Over the Roofs": once the family has beaten the Hundredwight, the seed says which of the two is there.
Why it is as it is: `docs/design/runaway-lord.md`. Pictures and a clip: `docs/shots/runaway-lord/`.

**How it plays.** Strike the kettles that he drags behind him, and he falls flat on his face. In the second part he runs on washing lines: strike a post, and
the line comes down. In the third he dives into chimneys: strike the one that coughs. At the last gable he has to turn round, and whirls the kettles:
strike those, and he is tied up in his own string. His boots can be struck back. At the end his bride runs past. She had climbed out of the other window.

**Measured** with `npm run judge longRoofs`, 27 fights of middling bots, three by each hero:

| Lord         | Seconds | Won | Longest wait | Nothing can hurt it for |
| ------------ | ------- | --- | ------------ | ----------------------- |
| Bridegone    | 45      | 59% | 3.8 s        | 1.0 s                   |
| Hundredwight | 63      | 41% | 9.1 s        | 14.8 s                  |
| Tollcrab     | 32      | 37% | 3.3 s        | 1.7 s                   |

Each hero won at least one of three, which says little about one hero. The bellguard takes the longest: 67 seconds.

**The five weakest things that I saw on film, and mended**

1. Whoever stayed behind left him standing out of sight for ever. Now he comes back to look, or goes only a little ahead.
2. He was nearly black as he got his breath back. Now he stays bright.
3. He fell across slopes, half in the air. Now he lands where the roof is level.
4. His bride came by only as the castle was shown already, and her kettles had no string.
5. He came on so rarely that he was won against in 22 seconds. Now he attacks wherever he gets to.

**Not done, or to know**

- He has no new ideas for a second fight, as the other lords have. He does remember whom he felled, and opens with that.
- His music is the piece for all lords. If claude/lord-music is merged, one line in `lords.ts` there can give him another.
- "Avenged by", in the story of the family, goes by the part: whoever beat the Hundredwight also avenges those whom the Bridegone felled.

**What should change in AGENTS.md**

- Add: "**A second lord of a part:** its hall goes into `others` in `src/sim/parts.ts`. It needs a door and a sign in `src/draw/lordDoors/`, a sound in
  `src/sound/lordDoors.ts`, its attacks in `src/sim/revenge/attacks.ts`, and their names and lines in `src/draw/revenge/`."
- Add: "A scene for `npm run film` can have a bot play it: `scripts/film/bridegone.ts`."
