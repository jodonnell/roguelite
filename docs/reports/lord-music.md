# Music to choose from: lords, places, the end

Eight sketches for strings, all our own. **The game plays none of them yet.** They are in [docs/shots/lord-music/](../shots/lord-music/),
all equally loud. **I can't hear any of it**: I measured it. Whether it is beautiful needs your ears.

| Listen to                                                                  | What you hear                                                                                                                                                       |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Lord 1, stairs](../shots/lord-music/lord-1-stairs.mp3)                    | Short bows that limp forward. From 0:25 the bass climbs a step at a time while the violins come down to it. From 0:55 both climb.                                    |
| [Lord 2, at your heels](../shots/lord-music/lord-2-heels.mp3)              | One says something, another repeats it: eight beats behind, from 0:30 four, from 0:59 two, then one. At the very end all say it together.                             |
| [Lord 3, one note](../shots/lord-music/lord-3-one-note.mp3)                | One player won't let go of one note. It comes faster in each part (0:28, 1:00), and only after 1:08 does it move, upwards.                                           |
| [The Quiet Floor](../shots/lord-music/place-2-quiet-floor.mp3)             | Two whisper close to your ear and say more each time, until they are hushed in the middle of a word. **Its mark: near, dry, with silences.**                         |
| [Under the Roof](../shots/lord-music/place-3-under-the-roof.mp3)           | A cradle rocks, three beats there and two back, and twice the wind slides through. **Its mark: warm, low, never still.**                                            |
| [Over the Roofs](../shots/lord-music/place-4-over-the-roofs.mp3)           | Thin high violins like stars, a deep floor, and one violin that looks up. **Its mark: nothing in the middle, and the widest echo.**                                  |
| [Where It Is Written](../shots/lord-music/place-5-where-it-is-written.mp3) | A violin writes in small strokes, dips the pen, and writes a longer line. Last it signs and sets a dot. **Its mark: the scratching pen.**                            |
| [The end, all of them](../shots/lord-music/end-all-of-them.mp3)            | Each heir is the same four notes, and stays on the last. From 0:50 it is major. The most of them are there at 1:03. They leave, and the first says it once more.     |

**For the lords I would take the third.** One follows it without trying: the faster the note, the worse the fight. The steps are easy to
tie to the cracks of a lord. Stairs is my second choice, and the more tuneful one.

## Measured

![How loud each is, from start to end](../shots/lord-music/loudness.png)

|                      | The three approved pieces | The lords    | The places   | The end |
| -------------------- | ------------------------- | ------------ | ------------ | ------- |
| The loudest comes at | 68 to 72%                 | 84 to 89%    | 60 to 80%    | 69%     |
| From soft to loud    | 23 to 27 dB               | 13 to 18 dB  | 14 to 21 dB  | 18 dB   |
| In the muddy range   | 13 to 46%                 | 26 to 31%    | 14 to 40%    | 36%     |
| Clicks               | none                      | none         | none         | none    |

- **The weakest was Where It Is Written:** nobody would have heard the pen, and it was too much like three others. I wrote it anew.
- **The lords had no drive at first,** as groups of three and the hall blurred the short bows. Now one player leads them, and the hall is small.
- **The most alike** are now Where It Is Written and lord 3, which both have quick bows, and then lords 1 and 2.
- **Weak still:** the first half minute of lord 2 drives the least. Under the Roof is the most harmless of them, and may be too sweet.

## Later

- The scores are in `src/sound/music/sketches/`, and nothing in the game imports them, so the download stays as it is.
  `npm run sounds sketches` makes them anew, `npm run sounds sketches lord-3-one-note` only one. Names of pieces in the game work too.
- One that is chosen moves up a folder and gets its ways in `music/index.ts`. They are in the key of the game, and the places stand on
  chords that the hunter's strings know. Each would have to grow longer first, as the approved three did.

## What to change in AGENTS.md

- "In `music/`, each part of a piece says from which color of the room on it plays along" isn't true any more. Instead: "In `music/`, a
  piece is lines for strings, and `index.ts` says which way the game goes through it. `sketches/` has pieces to choose from, which the
  game must not import."
