# Slow music

The drum and bass is gone, and so are the piano and the six pieces that `main` had. There are three slow pieces in G minor for
strings alone, five to six minutes each. The game has them played live, note by note: nothing is a recording.
`docs/sounds/slow-4/` has them as they are written, to listen to.

**I can't hear any of it.** I measured it and looked at it. Whether it is beautiful needs your ears.

## When what is played

| Piece      | Where                                  | What it leaves out             |
| ---------- | -------------------------------------- | ------------------------------ |
| **line**   | The title, all pages, and the way home | Its crest                      |
| **closer** | The castle                             | Its crest                      |
| **wider**  | The half of the castle near the boss   | Its crest                      |
| **wider**  | The boss                               | Its slow start, and its ending |

- **It goes its slow way over many rooms.** Doors, treasure and fights don't make it start anew. In the castle it plays up to
  where it nearly rises, is silent for a minute, and then goes on with the way down, softly, to its ending in major.
- **It remembers where it was.** If an heir falls, the next one hears how it goes on, and not the first minute again. The second
  time around others play it: the violin's line goes to a viola, an octave lower.
- **Deeper in,** "wider" takes over once the hero has been in a room at least half as far away as the boss. It waits until
  "closer" is through with its section, and stays.
- **A fight brings weight:** the celli push on the note that the chord stands on, with a deep tone below. More foes, champions and
  later waves weigh more. It comes within a second or two, and is gone some ten seconds after the last foe. The rest of the
  music doesn't notice. A fight in a silence has only the weight.
- **The boss** is one long climb. Each crack takes it a part further, and it doesn't go back. **The one great crest of the game comes
  with the last part**, some ten seconds after the last crack, and only once. The lord who lodges halfway doesn't get it.
- **After a win** the violin leaps up into major while light runs home, and that goes on over the pages.
- **When an heir falls** all bows are lifted. It is silent until the page.
- **Color:** in a grey room the strings are duller, and get brighter with its color.

## What changed beside the music

- The way home of the light had a lute, a drum and a horn. It rings on glass now, in the key of the strings.
- The drum roll as the boss's window bursts is still there.
- A purchase plays the next note of "line".
- A few notes of the great moments were changed from B and E to B flat and E flat, for G minor. I left the notes in `play.ts`,
  `traps.ts`, `champions.ts` and `gear.ts` alone, as `claude/sounds-2` works there. Some there still have a B or an E.

## Measured

- **Loudness:** as an ear hears it, a fight and the boss are about as loud as the old music was (-32 and -31 dB, where that had -36
  and -33). Quiet passages are 5 to 10 dB below that, and the crest 6 above.
- **Warnings** are heard better than over the old music, as the strings make way for each for 0.6 seconds. In one narrow range of
  pitch, against the loudest fight:

| Warnings of           | Over the old castle, median and faintest | Over the new one | Over the old boss | Over the new one | Over its crest |
| --------------------- | ---------------------------------------- | ---------------- | ----------------- | ---------------- | -------------- |
| `main`                | +4, -12 dB                               | +18, -1 dB       | +1, -2 dB         | +11, +9 dB       | +5, +3 dB      |
| `claude/sounds-2` now | +13, +2 dB                               | +30, +14 dB      | +15, -1 dB        | +24, +10 dB      | +20, +3 dB     |

The faintest on `main` is the trap with the tomes. `claude/sounds-2` has a better sound for it.

- **Work for the computer:** the strings take 5% of one core of this VM when it is calm, and 17% if all play at once, which is rare. They play
  on a thread of their own, so slow frames can't tear a hole: a browser test has 1.5 seconds between frames. The first
  key costs some 0.07 seconds once.
- Without https (`npm run dev:mac`) a browser allows no such thread. They play within the game then, with the same notes.

## What is weak

- The title begins with the violin and not with the chords before it, as they are too soft for a short look at it. They come later.
- Most runs are shorter than a piece. It is told on from heir to heir, but nobody hears "closer" from start to end in one go.
- If the boss falls within ten seconds of its last crack, the crest is cut off.
- The silence of a minute may come at a dull moment. `MINUTE` in `music/index.ts` says how long it is, and the lines around it when.
- When the last part of the boss lasts for minutes, it goes around in 40 seconds of music after the crest.
- "Deeper" goes by how far away a room is, and not by the candles at the gate.

## When you merge

- **This branch once began on `claude/sound-2`,** and its history still has those commits, although nothing of them is left in the
  files. A plain merge would make Git think that `claude/sound-2` is merged as well. `git merge --squash` avoids that, and also
  keeps the older clips out of the history of `main`.
- **`claude/sounds-2`** clashes with this in one place, in `sound.ts`, where a cue has been played. Both are wanted:

  ```ts
  band?.hear(cue)
  if (cue.type === "heroHurt") makeWay(output, context.currentTime)
  ```

- `test/tester/gates.test.ts`, which came with `main`, failed in most runs of this branch at GitHub: it takes 5.1 to 5.9 seconds of a
  slow machine, and 5 are allowed. Then all checks passed without a change to it. I left it as it is.

## What should change in AGENTS.md

- "In `music/`, each part of a piece says from which color of the room on it plays along" isn't true any more. Instead: "In `music/`,
  a piece is written as lines for strings, and `index.ts` says which way the game goes through it. `strings/` has those who
  play."
