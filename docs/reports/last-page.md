# The last page

![A family of sixty comes home](../shots/last-page/4-the-way-home.jpg)

**What it was worth before,** read from the code: about 20 seconds.
- 0:00 The last blow, a burst of light, and the castle from afar. Good, and kept.
- 0:05 One page, "Five more minutes": three lines and a sleepy castle. Funny, but it named nobody who was lost, and was the same for each family.
- 0:13 The summary, as after any run. After ten hours that was all.

**What there is now.** Whoever wins climbs one more stair. At the top hangs a bell of glass, gone dark, with a pane for each of the family.
- Up to four of the lost stand in its window, one by one: the name, what felled them, what is left of them at home (a line of its own for each quirk), and who has seen to it since. Then each becomes a light and flies to its pane. It picks the first, the last, and between them those with the most to tell.
- All the others follow in a stream, with a picture and a name each. The last pane is the winner's.
- "It had been a poor bell." From outside: "It was a very good lamp." That is the answer: the belfry is a lamp, so that whoever is still out finds the way home. In its light the night of the opening goes backwards, tower by tower.
- They all come home by it, the last one with the soup.
- And then? The castle can't sleep, and there is a candle at the gate that nobody has lit.

**How long.** A family of four 62 seconds, one of sixty 83. Later wins take about 35, tell only of those who went since the last one, and ask for one more candle. A press goes on to the next part and never past it all, and the last picture stays until somebody presses.

**How to see it.** `npm run film belfry-four`, or `belfry-sixty`, `belfry-again`, `belfry-only-one`. In the console of `/?debug&seed=5`, in a run: `game.screen.run.ending = "won"`. Four pictures and a clip of the sixty are in `docs/shots/last-page/`.

**The five weakest things, mended**
1. The lamp was out of the picture as one first saw it from outside. Now one looks at it, and the castle mends itself around it.
2. The lamp was pale. Now its panes have the colors of those inside.
3. Sixty at the gate were a heap. They come two by two now, and who waits there stands aside.
4. What had felled somebody fell across the words. Now it falls behind the sill.
5. Whoever won with the first heir of all stopped the game. Now that has a line of its own.

**Music and sound.** `BELFRY` in `src/sound/music/score.ts` is the place for the piece of lord-music. Until then the phrase for coming home goes on. The sounds are in `src/sound/pages/belfry.ts`: a note for each pane, no drums. They were measured, and nobody has listened to them yet.

**Checked.** All unit tests, and the browser tests `boss` and `limits`. For a family of sixty, the script takes 1 to 6 ms of a frame here. This VM has no graphics card, so please look once at the large TV.

**Still weak**
- The piece of 90 seconds has to bear presses: parts are skipped, so it can't count on a fixed time.
- The bell has room for 56. In a larger family the eldest have no pane, except those who are told of, but all come home.
- Who closes the game in the middle doesn't see it again.
- The second and third part of the old end (five and ten candles) come right after it, and are plain beside it.

**For AGENTS.md:** under "A quirk", add: "It needs a line in `src/draw/belfry/leftAtHome.ts`: what is left at home of somebody who had it." Under "Tests": "On a cloud VM whose browser is another version than Playwright's, the browser tests need `launchOptions.executablePath`."
