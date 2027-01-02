# Bugs found with bots and in the browser, fourth hunt

Eight faults found and mended. No error was thrown, no door stayed shut and no number went wrong.

## Mended in the rules, each with a test that failed first

1. **"Meet a monster" stayed empty:** whoever was felled in the very step it came back never came again (seen with Fortywink).
2. **Yolkels stood in a sleeping doorman,** who only wakes once all others are gone. Nobody is put into him or a stack of hats now.
3. **Coins lay in the stone of the small house,** under the model of a wide castle. The widest model is a little narrower.
4. **The Doorward's door let a Skylurk out into a shelf of stone,** where it hung. Only nine points of a monster were looked at,
   and a thin shelf fits between them. His spare room had the same fault.

## Mended in the drawing

5. **A hint lay over a long health bar** and hid its own key: `docs/shots/bugs-4/hint-before-now.jpg`.
6. **A long hint ended under a wide map.** It is fitted between the two now: `docs/shots/bugs-4/long-hint-before-now.jpg`.
7. **So did the words about the flower.** They take two lines there: `docs/shots/bugs-4/flower-before-now.jpg` (on the right, the
   health is set to 340 to make it tight).
8. **Each room left the shader of its light in memory for good,** about 0.15 MB. After 40 rooms: 496 listeners, now about 300.

## Played

- Bots: 91 long runs, 2,609 with mishaps, 202 meetings with monsters and champions, 147 with bosses or the hunter, 74 that took
  the 18 weapons in turn, 12 sessions with closing and going on, 26,782 castles built. After the mends, 646 with mishaps: clean.
- Browser, with a picture every few seconds: with keys and with a made-up gamepad, areas 1 to 3 in one run (the gamepad into area
  4), and areas 4 and 5 to the end in another. Another run with keys won all five in one go, without pictures. Also a new
  family, the daily castle, and every monster, champion and boss once.
- Memory, 16 times as fast: 37 minutes of play took it from 200 to 800 MB, and then it stayed near that for 106 more, as the bot stood
  still. About 100 MB of that was fault 8. Much of the rest waits to be painted, as the painter has a 16th of its time at that
  speed. At 6 times the speed it stayed below 575 MB. I haven't played the hour again since mending 8.
- Sounds end: mostly 10 to 300 are there at once, and they don't add up. **Not explained:** twice, for about 25 s, they piled up to
  3,000 and more, and then went. The clock of the sound seems to have stood still, and it lags on this busy VM anyway. It didn't
  come back in 17 more minutes.

## For others, not touched

- **Rooms:** `chimneyRow` door 3 puts who comes in on a sleeping Buttress (6 of 276 castles, unhurt as far as seen).
- **Taste:** words on the wall, such as "The lamp is out. Nobody minds.", show through the glass under the map.
- Drawing speed can't be told on this VM, which has no graphics card.
