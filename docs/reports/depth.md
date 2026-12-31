# Depth: rooms one looks into

## What there is

- **Six layers that move apart as the camera goes:** the sky and a far land outside of the windows, the wall, a hall of
  columns, stairs and furniture, the ground, and a few dark shapes at the edges of the front. Weather drifts outside.
- **Built stone:** arches, buttresses, capitals, cornices, cracks, roots, niches and vaulted corners. What one stands on is
  exactly where the rules have it.
- **Every platform is held:** by posts, arches, brackets, chains, shelves or a great thing under it. A test goes through all
  rooms and looks for what holds each one.
- **The camera** follows softly, is wider in a hall and closer in a nook, and moves in a fight only if somebody would be out
  of sight. A room of one screen is always seen whole.
- **Six moods,** each with its colors, time of day, view, weather and furniture: `night`, `supper` (copper, the sun like an
  egg in its cup), `glasshouse`, `aerie` (slate, above the clouds), `honeydeep` (a cellar of combs) and `tempest`, for the
  boss alone. A part of the castle has about three rooms, and a run goes through 3 to 5 moods (399 castles were counted).
- **Doors** glow in a pale color of the room behind them, with two lanterns. In a fight they are darker than foes.
- **A room is painted as one,** in pieces, on other threads. The seams in the barge of the dry dock are gone.

Pictures and a clip (`walk.mp4`, through the dry dock in a fight) are in `docs/shots/depth/`.

## What was measured

In a browser without a graphics card, so only the script of a frame says something, not the time between frames. **Nobody has
measured it on a real graphics card.**

| What | Now | Before |
| --- | --- | --- |
| Script of a frame in a fight, middle | 3.9 to 5.9 ms | 3.2 ms |
| 1 in 100 in a fight | 18 to 20 ms | 8 ms |
| Draws in a fight, middle | 47 | 23 |
| Most on the graphics card, with all pages | 415 MB | 281 MB |

"Before" is claude/backgrounds at 0da95df, without the finds, sparks and options that came since: a part of the difference is
theirs.

- **Memory of a castle:** some 200 MB on the graphics card, whatever its size, of the 250 that were allowed. Pieces of rooms
  may take 165 MB. What is far away is let go of and painted again. The pages hold another 208 MB.
- **Large rooms:** walking to and fro in one, a frame takes 2 ms in the middle and 14 to 15 ms at most, as in a small one.
- **There are slow frames:** in a fight, up to 22 ms of script here. One map of a room is sent in a frame at most.
- **First room:** it is painted while the pages before it are shown. Who hurries through them in 3 seconds waits for 2 or 3
  more here, and never longer than 6.

## What is weak

- Slow frames, as above: look here first if it stutters.
- In a won room, the great window is far brighter than all else, and the layers behind the hero are hard to tell apart.
- Blind niches under a floor look alike: circles and arches with a lump of glass in them.
- In the drying loft a lamp hangs in front of the washing.
- Right after a fast run through a door, the far wall may be missing for a moment. It fades in, and the ground is always there.
- The pages keep their 141 MB of pixels in memory after the graphics card has them. Rooms don't.

## What a person should judge

- Whether the camera makes anybody ill, above all in `twoStairs` and `cellarBend`, and whether its scale should change at all.
- Whether each mood is known at once, and whether supper and honeydeep are far enough apart.
- Whether foes stand out in each mood, and whether anything at the front is ever in the way.
- Whether the wait before a hurried first run is felt on a real computer.

## Chosen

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

- claude/space's camera is replaced, and its slopes, ledges and great things are cut in my layers.
- claude/backgrounds: its painting ahead works with pieces of rooms. All of its branch up to ea658a8 is merged here.
- The map, the ending, the numbers, the purse and new finds go by how close the camera is.
- `main.ts`: nothing is drawn in the frame in which the graphics card is lost, and rooms are painted again when it is back.
- Browser tests: two wait for the first room. `hero.ts` and the five heroes' stats are untouched.

## Sounds

Nothing new happens in the rules, so there are no new events. Wanted, quietly and only in calm rooms, by mood: an owl and wind
at night, chimneys and a far bell at supper, drips on glass in the glasshouse, gusts and flags in the aerie, a low hum in the
honeydeep, and thunder far off in the tempest.
