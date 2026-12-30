# Backgrounds

Each room is now stained glass, made from its own template and a seed, and lit as it plays. See `docs/shots/backgrounds/`:
`fight`, `egg-timer`, `lit`, and `things`, in which I laid out one of each thing and each shot by hand.

## What works

- **Any room.** The far wall, the stone, the platforms, the doors, lamps and spikes are cut into panes in dark lead. There are
  four sets of colors and four kinds of wall. A room has about 720 to 1,285 panes.
- **Seven great windows, all our own:** a tree that grows bells, a snail with a staircase for a shell, a hare that wheels the
  moon in a barrow, a sun that is being knitted, a kettle that pours a river, a heron with a key, and a cracked bell for the
  boss. A window goes where the room has the most space for it. A new one is one file and one line in `windows/`.
- **Light.** Panes catch light from where a foe fell, and the whole room once it is won. Then the window throws colored beams,
  and its colors lie on the floor and the stone. The hero, blows, shots, lamps and wind-ups glint on glass and lead.
- **A fight stays clear.** The wall is dark while there are foes, and there is a soft shadow behind the hero and each foe.
  I looked at fights with up to four foes, during wind-ups, in dark and half-lit rooms: all of them stood out.
- **No stalls.** Two workers paint the rooms behind the next doors ahead of time, and their maps go to the graphics card one
  in a frame. I walked through a door in the browser, and the next room was there at once.
- **Light: G** chooses auto, full or simple. Auto goes to simple when more than 30 of 90 frames are late, and stays there only
  if that made frames shorter. If not, the screen or its power mode sets the pace (30 or 40 frames in a second, say), and all of
  the light comes back. After about a minute of frames in time it tries full again, and it goes to simple four times at most.
- **A room that was alight stays so.** The start and treasure rooms are lit at once when the hero comes back.
- **A worker that fails** is dropped, and a new one tries the room once more. A room that fails twice keeps its plain shapes,
  and holds up no other.
- **Without WebGL** the plain floor and platforms are seen.
- **The egg timer** has a window as high as the room, which goes on behind the stone. So does any room where a window would be
  less than half its size.
- **Things are glass too:** jars in three glazes, chests, coins, honey cakes and all shots, made with the painter that came with
  the bellguard. Shots have a pale rim and a glow, and are painted first. Leaves are pale pages stitched in red, and they bend
  before they tear.

## Numbers

The review measured the glass **on a Mac: about 0.7 ms a frame at 1920x1080 and 2.3 ms at 4K** over the placeholder, and play
held 60 fps. That was before things and leaves were glass, which I haven't measured there.

The rest is from a cloud VM without a graphics card, where the processor draws everything. So the times of a frame only say how
they compare.

| One frame at 1920x1080   | Here              |
| ------------------------ | ----------------- |
| `docs/art/light.js`      | 2,240 to 2,430 ms |
| The game's light, full   | 104 to 108 ms     |
| The game's light, simple | 59 to 68 ms       |

- Painting a room: 0.9 to 1.2 s, in a worker.
- Sending a map to the graphics card: 5.4 to 5.8 ms here, and there are two for each room.
- Painting each thing: 2 to 25 ms, in pieces of 4 ms a frame, about 0.2 s for all of them.
- Working out which panes are alight: 0.4 ms in a step while light spreads (0.8 at most), nothing otherwise.
- Memory: about 17 MB for each painted room, and as much on the graphics card for this room and its neighbors.

## What is weak

- The first room of a run shows plain shapes for about a second, until it is painted. So does any room that the hero reaches
  before its paint is ready.
- In that case both maps are sent in one frame, which can be felt on a slow computer.
- Low rooms, as the low gallery, have a window of about 60%. Platforms hide a part of most windows.
- If auto has gone to simple, and the screen is capped only after that, it stays simple until G is pressed.
- A shot in the first second of the game would be only a glow, as its glass isn't painted yet. No foe is that near.
- What flies off a broken jar is still square bits, from `effects.ts`.
- The simple light is drawn with fewer pixels, so it is a little soft, and it has no glints.
- The windows are seldom seen at their best: a room is only fully lit when its fight is over.

## Outside my job

- `src/draw/room.ts` was the placeholder, and is rewritten.
- `src/draw/things.ts` and `src/draw/leaves.ts` are rewritten, with their glass in `src/draw/things/`. `view.ts` and the
  registries are unchanged.
- `src/draw/screens.ts`: "Light: G" in the text with the keys. It is a shared file.
- `docs/art/README.md`: says where the game's own painter is.

## Tests

`npm run check` passes, and so do the seven browser tests. In the VM they ran with the headless shell that is installed there, as
the version that the project asks for isn't. `e2e/glass.spec.ts` counts the colors of the far wall, which has 3 when it is plain
and about 900 when it is glass, and checks that the floor is seen without WebGL. Quality and painters have unit tests.
