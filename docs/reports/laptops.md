# Old laptops

`npm run speed`, script of a frame in ms: middle / 1 in 100 / slowest. One run each, too rough to claim a gain from.

|                         | main as I began     | main an hour on     | the same with mine |
| ----------------------- | ------------------- | ------------------- | ------------------ |
| first visit: page, room | 0.8 s, 6.3 s        | 0.9 s, 5.9 s        | 1.0 s, 6.4 s       |
| a run begins            | 28.9 / 53.7 / 135.9 | 22.8 / 71.7 / 152.5 | 16.9 / 33.8 / 73.5 |
| door                    | 24.5 / 49.7 / 69.6  | 20.6 / 56.1 / 63.3  | 16.7 / 49.3 / 66.3 |
| fight                   | 11.4 / 24.5 / 43.8  | 12.3 / 33.2 / 41.2  | 8.7 / 27.1 / 43.4  |
| on the card, 16 ringers | not measured        | 386 MB at most      | 389 MB at most     |

**No real laptop was measured.** There is no graphics card here: the processor draws, and I counted painted pixels.
Most often, painting makes a frame late. The longest frames are at the start of a run and at doors, where many small things add up.

## Mended, and the same to the eye

Sky and land are painted only behind the windows, glass only where there is some, and two bars replace a mask over the picture.

| 1366x768, before and now         | crowd        | siege         | a lord's hall |
| -------------------------------- | ------------ | ------------- | ------------- |
| whole picture painted over       | 9.0 to 5.5   | 9.1 to 4.4    | 9.2 to 4.1    |
| a picture drawn by the processor | not measured | 294 to 208 ms | 289 to 181 ms |

In 16 frozen pictures 3 in 100 values differ at most, by 19 of 255 at most. A slow processor alone gains nothing.

## When it can't keep up

- **First a fifth fewer pixels each way, then simple light and half the splinters.** Warnings, shots and signs all stay. It
  decides in 2 to 4 seconds, and keeps less only if that helps. In the last two sieges it changed once each. Key G still chooses.
- **Slow motion is gone, but for the first seconds.** Drawn by the processor, the siege ran 17 of 60 steps a second, and now 56
  to 59. With a processor 5 to 6 times slower it begins at 47 to 55, as before, and gets to 60 within some seconds.
- **No press is lost.** Where my test counted fewer, it had pressed again before it let go, as no finger does.

## Small screens

At 1280x720 title, pages, pause and fights are whole and readable; so were cards, settings and summary before main's last art.
The word at the weapons was covered at every size, and is free now. At 1366x630 the smallest words are 11 pixels high. Not
looked at: opening, passage, belfry, homecoming, ending. `npm run speed laptop` measures the three fights.
**Worth doing next:** play a siege on a friend's laptop.
