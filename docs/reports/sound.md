# Sound

Everything is made in code from tones, filtered noise and bells (`src/sound/synth.ts`). There are no recordings, and the
tunes were written for this game. All that rings is in tune with the music: a mode on D with no sharps or flats.

**I couldn't listen to any of it.** I measured the loudness, length and pitch of each sound, recorded a played run from
the browser and looked at its spectrum. Whether it _feels_ good needs your ears.

## How it works

- `cues.ts` looks at the game after each step and at what was there before, and tells what is to be heard. The rules in
  `src/sim/` don't know of it.
- `play.ts` says how each cue sounds. `foes/` and `heroes/` have a file for each voice. A foe or hero without one gets a
  plain voice, lower the wider the foe is, and a new event is silent until it gets a sound: nothing breaks when others
  add them.
- Sounds come from the side of the room they happen on, and all echo in a stone hall.
- `music/` has three pieces. Each part says from which color on it plays along.

## The volume

M mutes. - and = change all sound anywhere: "+" is left out of the hint, as it takes Shift on many keyboards, and Shift
dashes. Where a run is paused, the arrows change "All sound" and "Music". It is kept
between visits, apart from the save. A bell in the corner shows it on the pages, and in a run for a moment after a change.

## What each thing sounds like

**The hero**

| What              | Sound                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Jump, air jump    | A short round chirp upwards. In the air it is higher, with a puff                             |
| Landing           | A soft, low pat                                                                               |
| Dash              | A quick rush that rises                                                                       |
| Swing             | A rush of air, loudest just when it can hit. Knives: two thin flicks. Millstone: a low hum too |
| Plunge, slam      | A whistle that falls, then a deep thump with rubble                                           |
| Bounce            | A wobbly spring                                                                               |
| Fireflies         | Three glassy notes upwards, and a tiny one as each goes out                                   |
| Hiccup, moth      | A squeaky hic; a flutter of dry wings                                                         |
| The hero falls    | The music stops, and five bells go down                                                       |

**Being hurt** is always a dull thump, for which the music makes way, and then the hero's own cry:

- Bellguard: the helm rings like a bell for more than a second, and twice more, softer, as it rocks.
- Foxglove Witch: the small bells of her hat tumble down.
- Grandmother: a teacup cracks, and its shards tinkle.
- Magpie Thief: two dry squawks.
- Miller: a grunt, and a puff of flour.

**Foes.** Any blow is a thump, deeper for more damage, with what the foe is made of on top. One that falls bursts like paper
and pops upwards.

| Foe           | Wind-up                                       | Strike                     | When hit      |
| ------------- | --------------------------------------------- | -------------------------- | ------------- |
| Biter         | Pages riffle faster and faster                | A swish, and covers snap   | Paper slap    |
| Candleback    | The flame hisses up over a hum of wings       | A rush, and scurrying feet | Hollow knock  |
| Sloshpot      | Bubbles come to the boil                      | A wet cough                | Fired clay    |
| Tollcrab toll | A groan that rises, and a creaking yoke       | The cracked bell, and a boom | Cracked bronze |
| ... scuttle   | Claws tap faster and faster                   | A low rumble along the floor | the same    |
| ... peal      | Six small bells go up                         | A higher clang, and a hiss | the same      |

**Things and rooms**

- Coins: two bright notes, higher for each coin in a row. Honey cake: two bites and three warm notes.
- Jars shatter high, chests knock like wood and splinter.
- A door: a large page turns, and a latch.
- A foe falls and color comes back: three notes upwards, which begin higher the more color there is.
- A room is clear: six notes bloom over a soft chord.
- The boss wakes: the doors grind shut, then one great cracked bell. The boss falls: seven clean bells go up.
- Pages: a tick for a choice, a turning page, a stamp and four chimes for an upgrade, two dull knocks for one that is too
  dear, and three notes and a heavy door on the way out.

## The music

All of it is in bars of seven beats, two and two and three, so that it limps along a little, like the family does. The castle
has four phrases of four bars that fit in any order, and they are shuffled as its rooms are.

- **The castle:** in charcoal there is only wind, a low drone and now and then the first note of a forgotten tune on a music
  box. With color come a lute, a bass, a drum with a shaker, reeds, and at last a flute that plays the whole tune.
- **The boss:** faster and darker, with drums, a crawling bass and a cracked bell. It goes by the boss's lost health instead
  of color: a horn joins first, then quick strings, then bells.
- **The pages:** the castle's tune, slowly, on the music box with a few strings of the lute.

`docs/shots/sound/color-returns.png` is the spectrum of a played room: time goes to the right, and pitch goes up.

## What works

- Unit tests cover which cue is heard when, that instruments join as color returns, and the volume. A browser test checks
  that nothing is heard before the first key, that sound comes out after it, and that M silences it.
- Nothing goes above 0.96 of what a speaker can play, however much happens at once. Equal cues of one step are heard once.
- The music takes about 7% of one core of this VM when the game's drawing is left out.

## How fast it is, measured

The browser tests failed at GitHub, on 2 cores without a graphics card. **The tests competed for the computer; sound didn't
slow the game down on its own.** But slow frames did take beats out of the music, and that was a fault of the game.

Here, held to 2 cores, in a headless browser. "Before" is the game without sound (`1aba495`). One reading of each, and
drawing without a graphics card varies by 10% or more.

| CPU slowed by | Games at once | A frame of a run, before | with sound |
| ------------- | ------------- | ------------------------ | ---------- |
| 1             | 1             | 136 ms                   | 125 ms     |
| 1             | 2             | 135 ms                   | 149-180 ms |
| 4             | 1             | 138 ms                   | 137 ms     |
| 4             | 2             | 293-309 ms               | 266 ms     |

Nearly all of a frame is drawing in software. A step of the rules takes 0.06 ms and its sound 0.15 ms on average (1.3 ms in
the slowest 1%). With the CPU slowed by 4 it is 0.16 and 0.59 ms (7.6 ms).

The tests as they were, alone and both at once. I couldn't get them to fail here, only to slow down:

| Computer                     | `play` alone | `sound` alone | both: `play`, `sound` |
| ---------------------------- | ------------ | ------------- | --------------------- |
| 2 cores                      | 7.3 s        | 2.5 s         | 8.3 s, 3.0 s          |
| 1 core                       | not measured | 3.0 s         | 14.0 s, 6.9 s         |
| 1 core, shared with 2 others | 20.8 s       | 4.6 s         | 21.9 s, 7.4 s         |

At GitHub, 2 of 3 tests failed with two at once (run 52854829874), and all 5 passed in 36 s one at a time (run 52857435565).
That run had the fixes below as well, so it doesn't tell their parts in it from each other.

- The browser tests run one at a time. No time limit was raised.
- The sound test looked at 0.05 s of sound at a time, from the page. It now listens where the sound is made, and misses
  nothing.
- The music went on only with a frame. Of about 21 beats it played 14 at 600 ms a frame and 9 at 1 s. A timer has it play
  now, further ahead the slower the page is, and it plays all of them. A browser test with a frame every 1.5 s checks that.
- A blow whose page hangs for 0.4 s right after it is as loud as any other (0.32-0.36, against 0.28-0.32 on time).

The highest peak at full volume, rendered through the real output with the full music under it (1 is the most that a speaker
can play):

| Moment                          | Before | Now  |
| ------------------------------- | ------ | ---- |
| One blow                        | 0.78   | 0.48 |
| One blow that fells             | 1.43   | 0.82 |
| Three foes fall, the room clear | 2.68   | 0.87 |
| The boss falls                  | 1.68   | 0.90 |
| Hurt while the bell tolls       | 1.73   | 0.90 |

The first volume is 8 now instead of 7, to make up for the room left above.

## What is weak

- Nobody has listened to it yet: the balance, the flute and the horn are the likeliest to need another go.
- A foe that is hit in its wind-up is still heard winding up, for half a second at most.
- The music doesn't wait for the end of a bar when the room changes. The next piece begins at once.
- There are no footsteps, and no warning when health is low.
- In a browser, a gamepad alone may not start the sound until a key or the mouse is pressed. That is the browser's rule. The
  packaged game is told to allow it, but I haven't tried that there.

## Outside my job

- `playwright.config.ts`: the browser tests run one at a time.
- `src/session/game.ts`: tells whether a page takes presses yet, so that an early one isn't called too dear.
- `src/sim/foes/foe.ts` and `tollcrab.ts`: a foe may tell its pace, so that the boss's warnings fit when it hurries.
- `main.ts`: makes the volume and the sound, and calls them after each step.
- `src/session/buttons.ts`: three new buttons, `mute`, `louder` and `quieter`.
- `electron/main.cjs`: one line that lets sound begin without a key.
- `AGENTS.md`: where sounds are, and how to give one to a foe, a hero or an event.
- The volume is drawn over the pages by a file of its own, `src/draw/volume.ts`, and `screens.ts` wasn't touched. If the
  pause page gets things to choose with the arrows, the two have to be brought together. It uses the middle of that page from
  y = 700 down, and the lower right corner of all pages.

The browser tests ran with the Chromium that is on this VM, as the version that Playwright asks for wasn't there. In full
Chromium, instead of its headless shell, `smoke.spec.ts` fails as the page has no favicon. That was so before.
