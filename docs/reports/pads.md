# Keys, mouse and gamepad

I went through the built game with each of the three by made-up input: title, heirs, hen, run, map, pause, settings, key page, quitting. Speeds and jumps are as they were.

## What was wrong, and is mended

- **Two keys meant together had to come in the right order.** A way pressed one step after the blow was lost: it went the wrong way. Now the second key may come up to 3 steps (1/20 second) late, for the drop through a floor 2. Of 9 heroes, it works for:

  | Second key comes           | Turn a blow | Turn a dash | Plunge | Drop through |
  | -------------------------- | ----------- | ----------- | ------ | ------------ |
  | 1 step late, before / now  | 2 / 8       | 4 / 7       | 1 / 8  | 0 / 9        |
  | 3 steps late, before / now | 2 / 7       | 4 / 7       | 1 / 7  | 0 / 0        |

  In time or early it is 8, 7, 8 and 9, before and now. The beekeeper swings nothing, and the foxglove's blink can't be turned.

- **Left and right held together stood still.** Now the last pressed wins.
- **Early presses were lost.** Jump, attack, knack and spell pressed in a dash wait for its end. So does a dash pressed while a hit throws the hero back.
- **The signs showed keys far from the hands.** With WASD they said X, C, V. Now they say J, L, I, or the mouse's buttons if it is in hand.
- **Ctrl stopped all keys,** and a key let go of in a long hitch stayed held. Both are mended. On a Mac, "delete" removes a key on the key page.
- **Any gamepad pulled out paused the run.** Now only the one that is played with does.
- **Without a keyboard, some pages had no way back.** "Back" can be clicked now, the heirs' page has it too, and a click anywhere goes on with a talk. A found spell flies to the mouse.

Before, and now, after playing with D and J:

![The signs on the pause page, before and now](../shots/pads/signs.jpg)

## Is it harder?

The `player` bot won 65 of 360 fights against the Hundredwight before, and 61 now: no difference that can be told from chance. A bot that only mashes wins 9 of 540, and 6 without the grace for late keys. So its test now allows 1 win in 4 seeds, not none.

## To know

- Tests I changed: that one, five recordings in `evenGround.test.ts` (with the grace off, the old ones still match exactly), and one press in `secrets/high.test.ts`, which now lasts 3 steps.
- Attack and jump don't wait through a hit: that rewarded hammering, and made a room with spikes worse.
- All 23 browser tests passed, with the Chromium of this VM and not the one that Playwright asks for.
- **Not tried:** a real gamepad, a Mac, and the Electron window, where Ctrl+W should no longer close the game on Windows and Linux. By mouse, plunging and setting a key weren't tried in the browser.
- My walk pressed the knack with each of the three, but didn't confirm in the browser that it worked. Unit tests do.
- An `rm -rf` of my own scratch folder was refused. I left the folder where it was; it isn't in the repository.
