# Hits with more weight are the normal game

What a player tried as `/?debug&oomph=2` is what everybody sees and hears now. There is no switch any more.
**In one sentence:** what you hit gives way, and a great blow lights up the room.

![Third blow of a row, before and now; a blow on the open Notarantula, before and now](../shots/oomph-in/hits.jpg)

Rows one and three are before, two and four now. Every second step of the game is shown.

**What is gone:** strengths 1 and 3, `&stop`, the save of its own, the file that made saves for trials (nothing else used it any
more), and the shiver that hits and falls had before. The code is in `src/session/blows.ts`
and `src/draw/blows/`, and the films are `npm run film weight-`.

**Measured on the same fights,** on `main` as it was with the lighter fights and the felt upgrades, before and now:

| | before | now |
| --- | --- | --- |
| warnings missed (`npm run warned`) | 3 of 25 | 3 of 25 |
| foes lost (`npm run clear`), in 4208 looks | 15% | 15% |
| of these, while they warn or strike | 14% | 14% |
| the hero lost | 11% | 10% |
| script of a frame in a fight, middle of two runs each (`npm run speed frames`) | 9.4 and 9.7 ms | 9.6 and 9.6 ms |
| the slowest 1 in 100 | 29.5 and 25.0 ms | 34.0 and 25.3 ms |

The first run of "now" had other work beside it. There is no graphics card here, so only the script was timed.
Main has since got longer wind-ups, new light and repainted rooms: those were merged and tested, but not measured again.

**With what is new since the trial**

- **Redrawn bosses:** filmed with the Stenotaph and the Notarantula as they lie open. They ring, and the window behind them lights up.
  The Bridegone, Butlerfly and Insomniarch are drawn by the same code, and weren't filmed.
- **Redrawn heroes:** filmed with the Bellguard, the Angler and the Foxglove, and it looks right with each. The other six weren't filmed.
- **Upgrades, one thing mended:** the Lucky Penny now works for heroes with many small blows too, and each lucky peck shook the
  room like a great blow. Now a peck stays light, lucky or not. It keeps its star and its double number.

**The settings count:** no shaking is no shove and no ringing, fewer flashes is a faint light, and it lights up brightly at most three
times a second. Tests check the shove and the light. No health, harm or price was changed, and no rule of a fight.

**For a person to judge:** whether the shove tires after an hour on a large TV, and whether the short silence before a great blow is
heard as weight or as a gap. I have not heard it.
