# Music for the lords, the places and the end

It is in the game now, played live by the strings that were there. **I can't hear any of it**: I measured it. Whether it is
beautiful needs your ears. [docs/shots/lord-music/](../shots/lord-music/) has it as one hears it while a bot plays, with all other sounds.

| Where                                | What plays                             | Listen                                                                                                                                                                                                                        |
| ------------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tollcrab, and the lodger halfway     | As before                              |                                                                                                                                                                                                                               |
| Huffkin and Treble                   | At your heels                          | [won, and on into the next part](../shots/lord-music/fight-heels-won.mp3)                                                                                                                                                     |
| Eiderdowager                         | Stairs                                 | [won](../shots/lord-music/fight-stairs-won.mp3)                                                                                                                                                                               |
| Hundredwight, Stenotaph              | One note                               | [fallen](../shots/lord-music/fight-one-note-fallen.mp3)                                                                                                                                                                       |
| Parts 2 to 5 of the castle, one each | The Quiet Floor to Where It Is Written | two minutes of each: [2](../shots/lord-music/walk-quiet-floor.mp3), [3](../shots/lord-music/walk-under-the-roof.mp3), [4](../shots/lord-music/walk-over-the-roofs.mp3), [5](../shots/lord-music/walk-where-it-is-written.mp3) |
| The belfry after the last lord       | All of them                            | [as it is written](../shots/lord-music/end-all-of-them.mp3)                                                                                                                                                                   |

- **A fight** has three parts, and each crack takes it on at the next bar. A part lasts a minute and a half before any of it comes again, and
  then others play some of it. A win and a fall each have a short end of their own, within a beat. After a win the next part's music begins.
- **A place** lasts 3:20 to 4:00. The game goes around its crest, with a minute of silence there and half a minute after it, as in the first part.

- **A new lord** needs one line in `src/sound/music/lords.ts`: `bridegone: "heels",` for `claude/runaway-lord`, and `tallboyar: "stairs",` for
  `claude/climb-lord`. They aren't in `main` yet. Without a line a lord has Tollcrab's piece.
- **The belfry** was in `main`, so I put its piece in. It turns to major as the last pane lights up, however long that took.

## Measured

- **Warnings are heard over it.** In their clearest range of pitch, so many dB above the music (median and faintest): heels 34 and 20 (with Tollcrab's
  piece 36 and 26), stairs 33 and 23 (32 and 21), one note 26 and 9 (19 and 5). On these walks the faintest are 21 to 26 above it. **In another walk
  over the roofs, one Sloshpot of 90 warnings was no louder than the high violins.**
- **Loudness:** places are as loud as the first part of the castle. Lords are 2 to 3 dB below Tollcrab's piece.
- **Cost:** 9 kB more to download. The strings take 12 to 21% of one core of this VM, and Tollcrab's 19 to 24%, on a thread of their own: no frame waits
  for them. The game's own thread has 0.02 ms to do each half beat, and once, before the first picture, 25 ms.

## What is weak

- **A fight is loud,** and blows cover much of the strings. For more music, raise the numbers at the end of each file in `music/lords/`.
- **Stairs and heels** are the most alike now. Under the Roof and One note have half tones that rub on purpose, which you may not like.
- Mended: the steps at your heels drive as much as the stairs, Under the Roof is darker, and Where It Is Written halts and hurries like a hand.

## What to change in AGENTS.md

Instead of "In `music/`, each part of a piece says from which color...", which isn't true any more: "In `music/`, a piece is lines for strings, and
`index.ts` says which way the game goes through it. `lords.ts` has a line for each lord that isn't fought to Tollcrab's piece.
`npm run sounds played` has a bot fight and walk, for one to listen to."
