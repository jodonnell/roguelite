# Backgrounds

Each room is now stained glass, made from its own template and a seed, and lit as it plays. See `docs/shots/backgrounds/`.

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
- **Light: G** chooses auto, full or simple. Auto goes to simple when 30 of 90 frames are late.

## Numbers

All were measured in a cloud VM **without a graphics card**, where the processor draws everything. So the times of a frame
only say how the two compare, and **60 fps on a real computer is not measured**.

| One frame at 1920x1080   | Here              |
| ------------------------ | ----------------- |
| `docs/art/light.js`      | 2,240 to 2,430 ms |
| The game's light, full   | 104 to 108 ms     |
| The game's light, simple | 59 to 68 ms       |

The full light is about 20 times cheaper than the one in `docs/art/`, which took about 11 ms on a Mac. That would make it
about 0.5 ms there, well below the 4 ms to aim for. It is an estimate: please look at it on the Mac.

- Painting a room: 0.9 to 1.2 s, in a worker.
- Sending a map to the graphics card: 5.4 to 5.8 ms here, and there are two for each room.
- Working out which panes are alight: 0.4 ms in a step while light spreads (0.8 at most), nothing otherwise.
- Memory: about 17 MB for each painted room, and as much on the graphics card for this room and its neighbors.

## What is weak

- The first room of a run shows plain shapes for about a second, until it is painted. So does any room that the hero reaches
  before its paint is ready.
- In that case both maps are sent in one frame, which can be felt on a slow computer.
- Some rooms have little free wall, so their window is small. Platforms hide a part of most windows.
- The simple light is drawn with fewer pixels, so it is a little soft, and it has no glints.
- The windows are seldom seen at their best: a room is only fully lit when its fight is over.

## Outside my job

- `src/draw/room.ts` was the placeholder, and is rewritten. `view.ts` and the registries are unchanged.
- `src/draw/screens.ts`: "Light: G" in the text with the keys. It is a shared file.
- `docs/art/README.md`: says where the game's own painter is.

For merging: I tried it with `claude/rooms` as it was at the time. The drawing tests and the types passed with all 32 templates.
Leaves are left out of the glass, as `leaves.ts` draws them.

## Tests

`npm run check` passes. So do the three browser tests, with the headless shell that is installed in the VM (the version that
the project asks for isn't there): `e2e/glass.spec.ts` is new, and checks that a worker paints the room in the built game.
