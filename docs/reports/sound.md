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
- `weapons/` has a voice for each weapon to find, `pages/` the sounds of the book, and `moments.ts` the great moments of a
  run. `homeward.ts` works out how light runs through the castle after a win.
- `music/` has seven pieces. Each part says in which mood of the game it is heard, and how loudly.

- `furniture/` has a voice for each piece that rooms are played with, `finds/` one for each find, `upgrades.ts` what upgrades
  do, and `shots.ts` all that flies, by its look: as it hangs, sets out, flies on and bursts.

**What still waits:** champions have the plain sounds of `champions.ts`. Their ten tricks and the four pairs warn with the
common voice of the foe, and should each have a wind-up of their own, as `champions.md` wishes. The coin that reaches the
purse, the boss's door and the doors that light up (`sparks.md`) are silent.

## The volume

M mutes. - and = change all sound anywhere: "+" is left out of the hint, as it takes Shift on many keyboards, and Shift
dashes. Where a run is paused, the arrows change "All sound" and "Music". It is kept
between visits, apart from the save. A bell in the corner shows it on the pages, and in a run for a moment after a change.

## What each thing sounds like

**The hero**

| What           | Sound                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------- |
| Jump, air jump | A short round chirp upwards. In the air it is higher, with a puff                              |
| Landing        | A soft, low pat. On stairs two heels, one after the other, and on a slope a skid               |
| Steps          | Hardly heard. A hard heel on stairs, brighter up than down, and grit on a slope                |
| Dash           | A quick rush that rises                                                                        |
| Swing          | A rush of air, loudest just when it can hit. Knives: two thin flicks. Millstone: a low hum too |
| Plunge, slam   | A whistle that falls, then a deep thump with rubble                                            |
| Bounce         | A wobbly spring                                                                                |
| Fireflies      | Three glassy notes upwards, and a tiny one as each goes out                                    |
| Hiccup, moth   | A squeaky hic; a flutter of dry wings                                                          |
| The hero falls | The drums fall apart, and night falls: see "The great moments"                                 |

**Being hurt** is always a dull thump, for which the music makes way, and then the hero's own cry:

- Bellguard: the helm rings like a bell for more than a second, and twice more, softer, as it rocks.
- Foxglove Witch: the small bells of her hat tumble down.
- Grandmother: a teacup cracks, and its shards tinkle.
- Magpie Thief: two dry squawks.
- Miller: a grunt, and a puff of flour.

**Foes.** Any blow is a thump, deeper for more damage, with what the foe is made of on top and a clink or two of glass. One
that falls bursts into scraps and a handful of shards, and pops upwards.

| Foe           | Wind-up                                       | Strike                                           | When hit                    |
| ------------- | --------------------------------------------- | ------------------------------------------------ | --------------------------- |
| Biter         | Pages riffle faster and faster                | A swish, and covers snap                         | Paper slap                  |
| Candleback    | The flame hisses up over a hum of wings       | A rush, and scurrying feet                       | Hollow knock                |
| Sloshpot      | Bubbles come to the boil                      | A wet cough                                      | Fired clay                  |
| Tollcrab toll | A groan that rises, and a creaking yoke       | The cracked bell, and a boom                     | Cracked bronze              |
| ... scuttle   | Claws tap faster and faster                   | A low rumble along the floor                     | the same                    |
| ... peal      | Six small bells go up                         | A higher clang, and a hiss                       | the same                    |
| ... echo      | A smooth low hum, with nothing struck in it   | The bell again, and again from the walls         | the same                    |
| ... hang      | Three heaves of a rope, its bell knocking     | It rushes up. The rope creaks to and fro         | the same                    |
| ... drop      | One thin creak that trembles and sinks        | The rope tears, and a whistle falls              | the same                    |
| ... fling     | Four rushes of air, round and round, faster   | The bell grinds along the floor, and back        | the same                    |
| ... shrug     | One note, ever louder and denser: get off     | A clear clang, and a ring of air                 | the same                    |
| Buttress      | Three scrapes of a hoof, and a snort          | A gallop                                         | Dull brass                  |
| Omnibus       | Its binding creaks twice, the second higher   | Heavy covers flap                                | Thick paper                 |
| Leaflet       | Three quick pairs of flicks                   | A little skip upwards                            | Thin paper                  |
| Puddlewick    | A moan that sinks, and drops ever faster      | A low splosh                                     | Soft wax                    |
| Dingle        | Tick and tock in two notes, ever faster       | The trill of its ring                            | A small tock                |
| Moonbob       | Clicks ever slower, a spring, and then a hush | Two great rushes of air, with a tock as it turns | Clear metal                 |
| Overdue       | "Tsk tsk", and a ghostly moan that rises      | A sheet rushes past, moaning                     | Cloth, and something hollow |

Only the puddlewick's warning sinks, so it can't be taken for another. `docs/shots/sound/warnings.png` shows the warnings
next to each other: each picture is 1.2 s long, and pitch goes up to 4000 Hz. `docs/shots/sound/boss.png` has the boss's
eight in the same way.

What else is heard of them:

- **Tollcrab:** a blow on its bell while that is pulled down is a dull clank, as it can't ring. When it cracks further, bronze
  splits three times, and then its bell tolls deeper and more out of tune. The second time is worse. What it is stuck by is
  heard as well, as that is when to hit it: a claw that tugs at the wall, dull knocks under the bell in the floor, and two
  wobbly clinks when the flung bell is back on.
- **Buttress:** a blow on its brow is a short, dull clang. After it rams a wall there is a boom, and then its head rocks to and
  fro like a plate that comes to rest on a table: that is when to hit it.
- **Omnibus:** its spine cracks, and nine pages flutter out.
- **Puddlewick:** each new puddle of wax blips and hisses, and fizzes softly when it has burned down.
- **Dingle:** a quick trill of two notes is the sound of wards, and no other bell in the game trills. When a ward breaks,
  a bit of the same trill tumbles down with a pop and shards.
- **Moonbob:** a quiet snore every three seconds while it sleeps. A blow is stifled, as by a hand, until it is dizzy. Then a
  music box runs down, and a blow rings clear.
- **Overdue:** a stamp comes down for the fine, and three coins go down in pitch. While it flees it titters and your gold
  jingles, from its side of the room. Won back, the coins go up again, more of them for more gold.

**Weapons to find.** Each is made of something else, and that is what is heard. `docs/shots/sound/weapons.png` has them all.

| Weapon      | Swing                            | Hit                                        | Taken from the ground             |
| ----------- | -------------------------------- | ------------------------------------------ | --------------------------------- |
| Clapper     | A heavy rush with a hum in it    | Iron on iron, low                          | A knock, and a great bell         |
| Ladle       | A quick scoop of air             | "Bonk", and its pitch drops                | Tin rings, and two gulps of soup  |
| Pretzel     | It whirrs, slower and slower     | Its crust cracks                           | A crackle, and two warm notes     |
| Steeple     | A spring lets go, and wobbles up | A small bell, higher for each hit in a row | The spring, and three small bells |
| Weathercock | A rusty squeak, then a thrust    | A sharp peck                               | It crows, as well as rust lets it |
| Woodpecker  | Hardly a breath                  | A dry knock, higher the angrier it is      | A drum roll on wood               |

The clapper hums when it can't get any stronger, is heard to swing only once it is let go, and tolls when it comes down. The
ladle gulps up to its brim, and slops when it serves. The pretzel is caught with a pat and a glad little chirp. Where a
weapon stands there are three glassy notes. What the hero set out with is taken back with two plain notes.

**The Eiderdowager.** Linen, down and four hundred geese. She warns with a needle: two long stitches for a swoop, five up and
down for a hem, and stitches with a squeak where she will leak. Quills are riffled like cards, she breathes in deeply before she
drops, pats her pillows three times, and rattles in her throat before a honk. A low honk is to be jumped, and one a fifth
higher is not. Her seams rip, the second longer and lower. When she falls, one honk turns into many that fly away.

**Huffkin and Dame Treble.** He is leather, boards and wind, and she one tin pipe. `docs/shots/sound/duet.png` has their eleven
wind-ups.

- He snorts before he runs, breathes in before he coughs, is squeezed ever higher before she goes off like a cork, and climbs
  on ringing tin.
- She slides down before she topples, tries three notes before her scale, rattles in the ceiling ever faster, and tries both of
  her voices before she yodels. The low, warm one is to be jumped, and the thin, cracked one is not.
- Each time that he pumps, their chord is further out of tune. When they quarrel, he grumbles and she nags by turns. If one
  falls, whatever the two were saying stops short. When both are gone the same chord is in tune at last.

**Finds.** Each has a voice of its own. What comes with every hit or dash is soft: the echo in its jar, the teeth of the purse,
the kettle, the shadow, and the metronome's tick, tock and thump. The late clock ticks for each bit of a wound that comes
late, the cushion goes up a note with each bounce, the dragon's burp catches fire only when the blow comes, and a cock crows for the spare
tomorrow. The bundle is cloth with a clink in it, the cards are three panes, and it rains on the seller's umbrella.

**Upgrades.** Every third swing counts to three, a match is struck and flares, a firefly that flies on goes up a note, thorns
scratch, the helm answers as a bell, and an egg hatches with two peeps.

**Furniture.** The great thing of a room is loud, and what goes on for long is soft and stops when the thing does: the cheese and
the spool rumble as fast as they roll, the sand runs out, the trolley has one wheel that squeaks. Books slam lower and
lower, buds go up a scale. The mouse trap's spring is a warning, and lasts until it slams.
`docs/shots/sound/furniture.png` has twelve of them, each 2 s long.

**Leaves** crackle until they tear, or are torn at once by a slam, and then the halves flap down. The longer the leaf, the lower.

**Glass.** The shards are soft, short, in tune, and never the same twice. When panes catch light, there is a sound like a
wet finger on the rim of a glass under the notes. None of their tones is above 3200 Hz.

**Things and rooms**

- Coins: two bright notes, higher for each coin in a row. Honey cake: two bites and three warm notes.
- Jars shatter high, chests knock like wood and splinter.
- A door: a large page turns, and a latch.
- A foe falls and color comes back: three notes upwards, which begin higher the more color there is.

**The pages**

- The title is left with a chord that opens upwards, and a large page that turns.
- The heirs: two notes of light, and each of the three has its own. Anything else that is chosen is only a tick.
- **The keys:** a tone of glass is held for as long as a key is waited for. Then there are two notes and a click, or a dull tap for
  one that can't be set. All as it was: four panes fall back into place.
- **A purchase:** a seal, a run of glass that gets faster, and then it opens into one long note over a warm chord. That is
  the next note of the castle's tune. The next purchase has the one after it, so whoever wants to know how it goes on has to
  buy another. With the last level of an upgrade the chord comes down once more from the top, to a star.
- Too dear: two dull knocks on a pane that stays dark.
- After a run a light flies to the family's window: a tone that rises, trembles, and drops sparks. A bell and a small chord
  say that it is there, a larger one after a win. If it is hurried, so is its sound.
- The way out: three notes and a heavy door.

**The great moments**, each as long as what is seen of it

- **A room is won:** light rushes in, there is a low thump, and the beams sweep over four to seven notes. With more foes it is
  longer, lower and louder. A room that nobody held only gets light: a soft chord, and no rush.
- **The hero falls:** nine panes are blown out like candles, down the scale and nearer each time. Then one deep bell, for the
  hero's own glass.
- **The boss comes:** a door, and a whistle that falls. Then it lands, its bell is struck by the floor, and the window rattles.
- **The castle fills with light** after a win. The boss's music stops, the window bursts, and a drum rolls while the picture
  draws back. Then light runs from door to door, and each door is a step of a tune. The players join in as in a room that
  gets its color back: music box, lute, bass, drum, reeds, horn. Each room that was dark adds a glass of its own, from its
  side. The tune is counted from its end, so it comes home with the last room however large the castle is. Only there the
  family's sad chord turns into a glad one: that note is in no other tune of the game.

**What is broken off** falls silent at once: the warning of a foe that is hit out of it, all that a foe says when it falls, and
everything when the hero leaves the room or the run ends. The moonbob stops snoring before it warns. A dingle that rings for
nobody only manages five notes.

## What is heard thousands of times

It stays behind the music and is never quite the same twice: pitch, length and loudness vary a little, swings go to and fro,
and two feet never land quite together. Coins keep their tune, and only their weight and timing vary.

Measured with the first music, at the first volume, weighted as an ear hears it (A), over an eighth of a second. 0 dB is the middle of the castle's
music in full color:

| What              | Before          | Now             |
| ----------------- | --------------- | --------------- |
| Jump, in the air  | -5.5, +2.4 dB   | -7.8, -5.5 dB   |
| Landing           | -13.3 dB        | -12.4 dB        |
| Dash              | +4.1 dB         | -5.3 dB         |
| Swing, any weapon | +5.1 to +7.3 dB | -6.3 to -5.3 dB |
| Coins             | +1.5 to +4.3 dB | -8.1 to -5.2 dB |
| A blow that hits  | +6.5 dB         | +0.7 dB         |

A blow is meant to be felt, so it is about as loud as the music and not behind it. What went from it is mostly the bright
crack: the low thump is nearly as it was. The warnings of foes are 4 to 13 dB above the music. In charcoal the music is some
8 dB softer, so there a swing is a little louder than it.

## The music

Drum and bass, at 172 to 176 beats a minute. Every beat and every tune is written for this game: no break, sample or tune that
exists. Three clips are in `docs/sounds/dnb/`: `calm-to-drop.mp3`, `boss.mp3` and `won.mp3`.

**How it lives with the game**

- **A lost room is calm:** half time, behind a veil that lifts with its color. Soft hats, the sub, and two bars out of four of the
  hook on a music box.
- **Foes come into sight:** two beats of build-up with a breath at the end, then the drop, right on the beat. With each foe, a
  champion or a later wave there is more: a second drummer with ghost notes, the ride, organ stabs, a second tune.
- **The room is won:** within a beat it opens up into a bright part. Its break is lighter, the hook is on glasses, and the drums
  leave the others alone for four bars out of 24.
- **The boss** waits with a drone and a bell until it has landed. Its riff is on church bells and organ. When the fight turns, at
  a crack or when one is left alone, all stops for two bars of build-up. Then comes another drop with a busier break, another
  bass, and the hook of the castle over it.
- **The hero falls:** the drums fall apart, slower and lower, for some three seconds. Then nothing is left but the night.
- **The pages** have the castle's hook at half its speed, with dust and crackle. **The title** begins with a music box, and
  the drums roll in after some 17 seconds. **Treasure rooms** are calm, and have coins that run down a chord.

**The castle's three pieces.** The shape of a castle says which one is played all through a run.

| Piece        | Mode       | The hook is on    | Its drums and bass                                     |
| ------------ | ---------- | ----------------- | ------------------------------------------------------ |
| `panes`      | D dorian   | a glass harmonica | a rolling break, a bass that drifts and growls between |
| `escapement` | A minor    | a harpsichord     | a dry two-step with a clock in it, and short bites     |
| `undercroft` | E phrygian | church bells      | a stalking break that swings most, and long growls     |

**So that it doesn't loop:** two breaks and two basses take turns every eight bars. Every fourth bar ends in a small fill, every
eighth in a great one, and every sixteenth stops for three steps. The hook is silent for eight bars out of 24, and the bass has
those. Each drop begins eight bars further on than the last, so the next room has another break.

**So that all is heard:** the kick pushes the bass and the hooks aside. For a warning, a strike or a blow the music leaves out
some 8 dB around 1300 Hz, where these are. The snare is at about 210 Hz with bright wires, and the thump of the hero's blows at
about 105 Hz. Measured in a hard fight, every foe's warning is 8 to 28 dB louder than the music where it is loudest itself. The
`candleback` is the faintest of them.

**For small speakers** the sub has tones at two, three and four times its pitch, and the growl begins at 125 Hz, where the sub
ends.

**How to change it:** a piece is one file in `src/sound/music/`, with its lines, breaks and basses written as text. `band.ts` says
who plays when, `kit.ts` how each drum and instrument is made, and `stage.ts` how loud they are.

## What works

- Unit tests cover which cue is heard when, what is broken off, that the music
  drops on the beat and never misses one, and the volume. A browser test checks
  that nothing is heard before the first key, that sound comes out after it, and that M silences it.
- I played this in a browser: the title, a purchase, the boss through all its phases, a win, the light after it, and the six
  weapons. There were no errors. The clapper's full charge I only checked step by step, without the browser.
- In the second round I played the keys being set, a run with nineteen finds at once, and Huffkin and Treble until both fell. There
  were no errors either. That was before `main` was merged once more. The furniture was played in the tests, in its real rooms, and its loudness measured in a browser.
- A test measures the real wind-up of every foe that has a voice, and checks that its warning lasts about as long. A new voice
  is tested without another line.
- Nothing goes above 0.96 of what a speaker can play, however much happens at once. Equal cues of one step are heard once.
- The kit of the music is made once, beside the game, in 1 to 2 s after the page has loaded. It takes 6 MB. In a hard fight the music
  takes some 10 to 13% of one core, 3% of which is the hall, and 2.6 ms of each second of the game's own thread.
- I haven't heard any of this: I went by its loudness, its spectrum and its notes. **Whether it grooves, only you can tell.**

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
can play). "At first" is before the ceiling was put in:

| Moment                                                                                            | At first     | Now  |
| ------------------------------------------------------------------------------------------------- | ------------ | ---- |
| One blow                                                                                          | 0.78         | 0.28 |
| One blow that fells                                                                               | 1.43         | 0.52 |
| The boss falls, and the window bursts                                                             | 1.68         | 0.85 |
| The boss cracks and hits the hero in one step                                                     | not measured | 0.93 |
| The last room of the castle lights up                                                             | not measured | 0.57 |
| Six kinds of foe wind up in one step                                                              | not measured | 0.43 |
| Six kinds are hit in one step                                                                     | not measured | 0.70 |
| Six kinds are hit and fall in one step, room clear                                                | not measured | 0.92 |
| All six warn, strike, are hit and fall in one step, with the ring, a slam, a thud and a hurt hero | not measured | 0.96 |

The second round, at full volume as well: a pump with a blow and a hurt hero 0.70, Treble falling flat 0.82, a seam with a hurt
hero 0.85, ten finds in one step 0.85, and the egg that hatches as the hero is hurt 0.91.

Blows on several kinds of foe in one step now share their loudness: six were five times as loud as one, and are now twice as
loud. Warnings are never turned down.

The first volume is 8 now instead of 7, to make up for the room left above.

## What is weak

- Nobody has listened to it yet: the balance, the flute, the horn and the fiddle are the likeliest to need another go.
- That a weapon is known with closed eyes is what they were made for, and their pictures differ. Only ears can tell. The
  hits of the ladle, the pretzel and the woodpecker are the nearest to each other.
- The bell and the knell that the boss sends out are heard when they leave it, and not as they come nearer.
- A browser is silent until a key or the mouse is pressed, and nearly every press leaves the title. So in a browser hardly
  anybody hears its music. The packaged game may play it at once.
- `homeward.ts` has the times of the light after a win once more, as `src/draw/castle.ts` keeps them to itself. If they change
  there, they have to change here.
- The sounds of a room go on while the game is paused, for two seconds at most.
- There is no warning when health is low.
- The loudest furniture (the pennies, the thunder jar, the visor) and the bosses' chord reach about as high as a warning, for
  less than half a second. A warning lasts longer, but one that begins in that very moment is partly covered.
- In a browser, a gamepad alone may not start the sound until a key or the mouse is pressed. That is the browser's rule. The
  packaged game is told to allow it, but I haven't tried that there.

- The new foes were made to be told apart by how they move in pitch and time, and I checked that only by their pictures. The
  buttress's three scrapes and the omnibus's two creaks are the nearest to each other.
- A foe that waits off to the side is heard as loud as one next to the hero, so the snore may be too much, or too little.

## Outside my job

In the second round only `main.ts`, which hands the keys that are set to the sound. In `champions.ts`, which
came from `main`, only the type of what its shots do has changed.

For the new foes, voices, moments and music nothing was changed outside `src/sound/`, its tests and this report. Before that:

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
