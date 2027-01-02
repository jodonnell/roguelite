# The same pictures, for about a third less work

![A fight before](../shots/swift-2/fight-before.jpg)
![The same now](../shots/swift-2/fight-now.jpg)

A room that is won: [before](../shots/swift-2/won-before.jpg), [now](../shots/swift-2/won-now.jpg).

All fights paid for these, and no longer do:

1. The far wall and the sky were painted behind the ground too. Now only what shows is.
2. The lamps and beams of a room were worked out in a long-winded way: a fifth less time for the same light.
3. Foes out of sight were drawn. Now only those near the picture are, and lords always.
4. The light in the air was worked out for the whole picture, though 99 % of it is empty in a fight.
5. The dark behind each body was cut into thin slivers. As one picture it takes half the time.

A picture at 1920 by 1080, in ms, and how often it is painted over (mean of two moments). "Before" is 671cc9e5b, "animated"
this branch's start. There is no graphics card here, so only compare the columns. Castles differ a little from "before".

| fight      | before    | animated  | now       |
| ---------- | --------- | --------- | --------- |
| area 1     | 340 (4.9) | 351 (6.1) | 253 (5.4) |
| area 2     | 310 (3.9) | 420 (7.0) | 250 (5.9) |
| area 3     | 369 (5.2) | 383 (6.9) | 254 (6.0) |
| area 4     | 338 (4.7) | 385 (8.3) | 251 (6.5) |
| area 5     | 294 (3.9) | 335 (5.2) | 223 (4.0) |
| siege      | 355 (5.0) | 466 (9.1) | 327 (8.3) |
| first lord | 287 (3.7) | 297 (5.0) | 197 (4.2) |

- `npm run clear -- --cost`, one fight, twice: 138 and 157 ms as animated, 90 and 88 now. Draws 130, now 104.
- `npm run speed`, before and now: a frame of a fight 11 ms of script, now 10, and 1 in 100 takes 34 ms, as before. Through a door,
  1 in 100 takes 52 ms instead of 84. The first room is there after 5.2 s instead of 6.3.
- `-- laptop`, pictures in a second: last lord 14, now 19; siege 6, now 11; crowd 7, now 9.
- Memory is no better: at most 378 MB on the card after ten heirs, before 364. To load: 2092 kB, before 1917.

The pictures of 25 scenes were laid beside the same without this work: nothing differs but what flies about by chance, and a remark.

**What is weak:** please look at the frame rate on the TV, as no real card was at hand. Each picture is still painted over more often
than before the animations, most of all in a siege, where a dozen foes each have a dark and two lights. After the start, the
other threads paint 1183 pictures of figures for 69 s (`-- start`); "before" can't be asked that. Shared files touched: `scene.ts`, `hush.ts`, `foes.ts`, `view.ts`, `speed/pixels.js`.
