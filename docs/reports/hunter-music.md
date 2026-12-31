# Music for being hunted

Branch `claude/hunter-music`. The hunter has strings of its own under the piece that is playing, and coming home has a phrase.
**I can't hear any of it.** I measured it and looked at it. Whether it is beautiful needs your ears.

- [hunted.mp3](../shots/hunter-music/hunted.mp3): a minute under the piece of the castle, with the wings and coins of the game
- [hunted-deeper.mp3](../shots/hunter-music/hunted-deeper.mp3): the same under the piece near the boss
- [came-home.mp3](../shots/hunter-music/came-home.mp3): the basket rings, and up it goes (40 seconds)

![What is heard, and only the hunter's strings with the deep tone of the fight](../shots/hunter-music/hunted.jpg)

## What there is

- **It draws near:** celli hold a low D, and others lean on it with an Eb. It swells and goes. The sooner the hunter will come, the
  shorter the silence between. It begins once the hunter is next door and half willing, so it is no drone for a whole run.
- **It hunts:** violas murmur in fives. The beat goes in fours, so they never settle on it, and there are no drums. They creep in within
  some 5 seconds, get louder the nearer it is, and stop to listen less and less.
- **It loses the trail, flees or is beaten:** somebody breathes in, the Eb sinks to the D at last, and all fades for 10 seconds.
- **One piece:** same key and pace. Its notes follow the chords, and the piece goes on as if nothing were there (a test checks that).
- **Coming home by the basket:** a cello goes up to the B and comes to rest in G major, and a violin waves back. About 23 seconds,
  then a minute of silence, then once more, softer. A win keeps its old music.

## How to see it

- In the game: an old family (the first heir never meets the hunter), `/?debug&seed=5`. In the console:
  `game.screen.run.hunter.appetite = 0.99`, then walk on. Home: any washing basket.
- `npm run sounds tales` makes the recordings anew. `ONLY=hunter` before it leaves only its own strings.
- Numbers to turn, in `src/sound/music/hunted.ts`: `MURMUR` and `LOW` (how loud), `SILENT` (how long between two swells).

## What is weak

- In the hall's echo the fives are still soft at the edges. If they blur for you, turn up the first number of `heavy`.
- A low D is hardly heard on a phone. The D an octave above it carries it there.
- The breath out is cut off by a lord, and the phrase for home by whoever skips the page at once.
- Celli and violas have three desks more in `orchestra.ts`. They cost nothing while silent. I didn't measure what they cost when all play.

## What to change in AGENTS.md

"In `music/`, each part of a piece says from which color of the room on it plays along" isn't true any more. Instead: "In `music/`, a
piece is lines for strings, and `index.ts` says which way the game goes through it. `hunted.ts` has what the hunter adds to any piece."
