# Depth: rooms one looks into

## What there is

- **Six layers that move apart as the camera goes:** the sky and a far land outside of the windows, the wall, a hall of
  columns, stairs and furniture, the ground, and a few dark shapes at the edges of the front. Weather drifts outside.
- **Built stone:** arches, buttresses, capitals, cornices, cracks, roots, niches and vaulted corners. What one stands on is
  exactly where the rules have it.
- **Every platform is held:** by posts, arches, brackets, chains, shelves or a great thing under it. A test goes through all
  rooms and looks for what holds each one. The 27 rooms of claude/characters-a, -b and -c hold theirs by themselves, which I
  only looked at.
- **Those 27 rooms** keep their walls, stone and pictures, and get my layers around them: their sky or far wall lies on the
  sheet of the wall, and is farther away than what stands before it. Light no longer ends where a screen does, so the skies
  of the Rose Court and the Overdue Fleet throw theirs.
- **The camera** follows softly, is wider in a hall and closer in a nook, and moves in a fight only if somebody would be out
  of sight. A room of one screen is always seen whole.
- **Six moods,** each with its colors, time of day, view, weather and furniture: `night`, `supper` (copper, the sun like an
  egg in its cup), `glasshouse`, `aerie` (slate, above the clouds), `honeydeep` (a cellar of combs) and `tempest`, for the
  boss alone. The mood changes on the way into the castle, about every three rooms, and there are at least three before
  the boss: a test goes through 39 castles.
- **A room is painted as one,** in pieces, on other threads. The seams in the barge of the dry dock are gone.

Pictures and a clip (`walk.mp4`, through the dry dock in a fight) are in `docs/shots/depth/`.

## Ways out and floors

- **Every way out** has pale arrows in its glass that point through it, light of the next room's color that falls out of it, and
  arrows that drift along in that light. It is calmer once the next room was seen and in a fight, and always duller than foes.
  Shut gates hide all of it, and it bursts out when they rise.
- **Nothing lies over a way out:** the dark shapes at the front keep away, and the keys and the storyteller's line move.
- **The keys for the way down** are shown when the hero stands over it, until it has gone down three times.
- **The small map** shows ways to rooms that nobody has seen paler and wider.
- **What one can drop through** has a slim edge of ice with a fringe, open below. **What is solid** has a thick edge of gold, which
  nothing else has. Slopes, `ledges`, `greats` and furniture follow, and it can be told in gray too. A test holds it.
- **The windows of the first castle** show the same two edges. They had one edge for both, so a floor looked open.
- **While down is held,** such an edge glows and bends. On solid ground nothing does, and down with jump gives a dull knock and
  some gravel. The hero jumps then, as it always did.
- **What is behind** is darker and less colorful, with thinner lead and no gold edges.

`exits-before-and-after.jpg` shows six rooms (before on the left), and `way-down.mp4` the way through a floor. Looked at: all
rooms, locked ones with their gates shut and rising, and the six in gray. The exits cost nothing that could be measured: 2.4 ms
in the middle of a fight and 4.9 for 1 in 100, against 2.9 and 6.5 without them, in one run each.

**The graphics card** holds 503 MB at most now, with or without the exits, and newest main 426. That is all of the game, not
the rooms alone, and more than the 452 in the table below, which is older.

## What was measured

In a browser without a graphics card, so only the script of a frame says something, not the time between frames. **Nobody has
measured it on a real graphics card.**

Milliseconds of script in a frame, over 100 seconds that a bot plays. Drawing was switched off on the card, so that the game ran at
60 frames a second and not at 7, as it does here with a graphics card made of software:

| What                     | depth, before | depth, now | main, now |
| ------------------------ | ------------- | ---------- | --------- |
| Fight, middle            | 2.7           | 2.7        | 2.4       |
| Fight, 1 in 100          | 9.1           | 7.5        | 6.9       |
| Fight, frames over 8 ms  | 35 of 2482    | 8 of 1306  | 6 of 1430 |
| Through a door, 1 in 100 | 22.0          | 10.0       | 12.6      |
| A run begins, middle     | 21.7          | 10.4       | 13.5      |
| Draws in a fight         | 63            | 63         | 38        |
| Most on the card, MB     | 424           | 452        | 407       |

"Before" is without the knacks and found spells, which cost something too. One run of each: they differ by some 10 % (another run
gave 3.2 and 10.9 for the fight now).

With the software card at work it was 19 ms for 1 in 100 in a fight, against 13 on main, and is 16 now. What took the time: glows
were drawn on a canvas and read back (now on another thread), many small pictures were sent in one frame (now one), the light
of a large room (now in half the time), and names of pieces that held a whole room as text.

- **Memory of a castle:** some 200 MB on the graphics card, whatever its size, of the 250 that were allowed. Pieces of rooms
  may take 165 MB. What is far away is let go of and painted again. During a run only the pages for the pause and the finds
  stay on the card (33 MB, and not 133). The rest is foes, furniture and small things.
- **Out of the picture:** pieces of rooms that aren't seen are no longer drawn.
- **Large rooms:** walking to and fro in one, a frame takes 2 ms in the middle and 14 to 15 ms at most, as in a small one.
- **Slowest frames in a fight:** 17 ms, mostly when a wave of new foes gets its glass.
- **First room:** it is painted while the pages before it are shown. Who hurries through them in 3 seconds waits for 2 or 3
  more here, and never longer than 6.

## What is weak

- The stone of the honeydeep is goldish, so solid edges stand out least there. The fringe still tells what is open.
- Where two ways down are side by side, as in the spike well, their arrows nearly touch.
- The name of a room lies over the light of a way up for its first seconds, though not over the way itself.

- In rooms with waves, the banner can lie over a ring at the top of a small room.
- Large furniture (the dog on the porch, the bath in the scullery) is seen in flat colors until it is painted. That takes some
  0.2 s of work in small pieces: about 8 s here, with 7 frames a second, and far less with a graphics card. It is painted
  while the pages are shown, if there is time.
- The 27 rooms have no view of the land outside, and no furniture of their mood: their pictures leave no place for them.
- In a won room, the great window is far brighter than all else, and the layers behind the hero are hard to tell apart.
- Blind niches under a floor look alike: circles and arches with a lump of glass in them.
- In the drying loft a lamp hangs in front of the washing.
- Right after a fast run through a door, the far wall may be missing for a moment. It fades in, and the ground is always there.
- The pages keep their 141 MB of pixels in memory after the graphics card has them. Rooms don't.

## What a person should judge

- Whether every way out is found within a second in a real fight. I judged it by pictures, and nobody has played it.
- Whether the fringe is seen at the size and distance one plays at, and whether three times is enough for the keys.

- Whether the camera makes anybody ill, above all in `twoStairs` and `cellarBend`, and whether its scale should change at all.
- Whether each mood is known at once, and whether supper and honeydeep are far enough apart.
- Whether foes stand out in each mood, and whether anything at the front is ever in the way.
- Whether the wait before a hurried first run is felt on a real computer.

## Chosen

- **Locked rooms:** the camera keeps still between two waves, and frames where the next will arrive. Whoever counts as in sight in
  `sight.ts` is in the picture: a test holds the two together. Nothing in front ever hides a gate that is shut. Gates, rings,
  banner and the champion's name were looked at in all five moods, in small and large rooms.
- The heap of sand in "Three Minutes, Soft" is darker, as it outshone the foes.

- The colors of supper and the storm keep away from red, as red is danger.
- A run waits for its first room rather than showing it bare, as claude/backgrounds had it, but for 6 seconds at most.
- The bot that beats the pair of bosses without a hit plays seed 2: castles are laid out differently now, and on seed 1 the
  miller is hit once. On seeds 2 to 10 it never is.

## What others need to know

- **A mood** is one file and one line in `src/draw/moods/`.
- **Rooms** need nothing for this: a platform without a word gets something that holds it. Words for `ledges` and `greats` work
  as `AGENTS.md` says.
- Things drawn at a fixed place of the picture go by `Corner` (`hud/clear.ts`), which has a `scale` too.

## Changed outside of my job

- For ways out and floors: `lessons/ghost.ts`, `hud/coach.ts`, `hud/map.ts`, `story.ts`, `quirks/onStage.ts` (its curtain opens for a way up),
  `glass/sketch.ts`, `effects/moves.ts`, `sound/cues.ts` and `play.ts`. In the rules, `canDrop` was taken out of `dropThrough` in
  `body.ts`, which does what it did, and `refusal.ts` is new. How the hero moves is untouched.

- The 27 rooms: `character.ts` takes its colors from a mood, and the sky of `spikeWell.ts` is darker, as it shines now.
- `pages/`: each page can `rest`. `e2e/paintNothing.ts` tells a run that no room can be painted, or it would wait for one.
- claude/space's camera is replaced, and its slopes, ledges and great things are cut in my layers.
- claude/backgrounds: its painting ahead works with pieces of rooms. All of its branch up to ea658a8 is merged here.
- The map, the ending, the numbers, the purse and new finds go by how close the camera is.
- `main.ts`: nothing is drawn in the frame in which the graphics card is lost, and rooms are painted again when it is back.
- Browser tests: two wait for the first room. `hero.ts` and the five heroes' stats are untouched.

## Sounds

New is the cue "noWayDown", with a plain sound: a small dull knock, like a knuckle on a thick stone, shorter and lower than
a landing. It must never sound like a hit. The rules push no new events. Wanted, quietly and only in calm rooms, by mood: an owl and wind
at night, chimneys and a far bell at supper, drips on glass in the glasshouse, gusts and flags in the aerie, a low hum in the
honeydeep, and thunder far off in the tempest.
