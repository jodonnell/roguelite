# Backgrounds

Each room is now stained glass, made from its own template and a seed, and lit as it plays. The pictures are in
`docs/shots/backgrounds/`. In `things` I laid out one of each thing and each shot by hand.

## The moments

I filmed each one step by step in the browser. The pictures go from left to right, then down.

- **Going through a door** (`door`). There is no dark veil any more. Ledges, spikes, foes and shots are there from the first
  step, and light runs through the rest of the room from the door in a third of a second. The veil is left for the start of a run.
- **The last foe falls** (`won`). The window catches light from its middle, and the sun swings aside and back in just under two
  seconds, so that the beams sweep through the room. A room with more foes gets a bigger one, and the side differs by room. A room
  that had no foes only fills with light.
- **The hero dies** (`dead`). The panes go out one by one, those far from the hero first, and foes and things darken along. The
  hero's own glass goes out after that, as it did. It takes no longer than before.
- **The boss comes in** (`boss`). It falls from the ceiling. The thud makes the whole bell window flash and shakes the lamps.
  The window is dark again before the first wind-up, and only the crack glimmers through the fight: the middle of the picture has
  a mean brightness of 21 to 31 of 255 then, and 87 in the flash. The hero can move all the while, and nothing hurts or holds the
  boss until it has landed.
- **The boss falls** (`castle`). The window bursts. Health, gold and map fade out, and then the picture draws back until the whole
  castle is seen, while light runs from room to room through all of it. It fits into the time that the ending already took, and
  then the page with the family's window comes over it.
- **Still rooms** (`still`). Dust hangs in the beams, the light breathes, and lamps and chains swing when something goes by. While
  there are foes, dust and breathing go down to a fifth.

## The ten weakest rooms

I looked at all 36, dark and lit. `rooms` has the first nine as they are now.

| Room           | What was wrong                                              | Now                                             |
| -------------- | ----------------------------------------------------------- | ----------------------------------------------- |
| Ribbon shelves | Two of three floors were blank wall                         | Each floor has its own shelves or arches        |
| Giant table    | Nothing under the table                                     | A low row of arches stands there                |
| Low gallery    | The upper half was black stone                              | A row of blind windows is let into it           |
| Toothy passage | The same                                                    | The same                                        |
| Flue climb     | Black blocks at all four corners                            | Blind windows, bigger and smaller ones          |
| Thimble well   | Black blocks at both sides                                  | A blind window in each                          |
| Crooked climb  | A black mass under the stairs                               | Four blind windows of different sizes           |
| Egg timer      | Black stone, and empty ends                                 | Blind windows, and arches at both ends          |
| Split pantry   | One row of tall arches, cut through by the slab             | A row over the slab and one under it            |
| Great spine    | Bare corners beside the shaft, and the slab over the window | The corners are filled. The slab is still there |

Every room gains from it: windows now keep away from slabs where they can, which moved those of the attic beams, the fine desk
and the paper vault. The tops of columns are no longer gold, as they looked like ledges.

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
- **A room that was alight stays so.** The start and treasure rooms are lit at once when the hero comes back, also if they
  weren't painted yet when it first went through.
- **A worker that fails** is dropped, and a new one tries the room once more. A room that fails twice keeps its plain shapes,
  and holds up no other.
- **Without WebGL** a page says that the game needs it, and how to turn it on.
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

The moments, against `main` from before them, in a whole fight in the same room at 1920x1080. Two runs of each, also in the VM:

| One frame       | Before        | Now           | Of that, script: before | Now             |
| --------------- | ------------- | ------------- | ----------------------- | --------------- |
| In a fight      | 242 to 255 ms | 265 to 278 ms | 7.1 to 7.3 ms           | 7.7 to 7.9 ms   |
| While it bursts | 212 to 216 ms | 231 to 240 ms | 10.7 to 13.0 ms         | 11.3 to 11.8 ms |
| In a still room | 251 to 255 ms | 268 to 277 ms | 5.7 to 7.6 ms           | 7.4 to 11.3 ms  |

So a frame takes 5 to 11% longer here. Each of these frames has about five steps of the game in it, as the VM is so slow. I haven't
measured it on a computer with a graphics card.

- Painting a room: 0.9 to 1.2 s, in a worker.
- Sending a map to the graphics card: 5.4 to 5.8 ms here, and there are two for each room.
- Painting each thing: 2 to 25 ms, in pieces of 4 ms a frame, about 0.2 s for all of them.
- The way back at the end: the tiles of the castle are now made ahead, one every few steps. The script of the frame at step 84 took
  6 to 7 ms before and 2 to 7 ms now, like the frames around it. This VM has no graphics card, so the stumble of 35 ms that the
  review saw couldn't be seen here, and has to be looked at again on a Mac.
- Working out which panes are alight: 0.4 ms in a step while light spreads (0.8 at most), nothing otherwise.
- Memory: about 17 MB for each painted room, and as much on the graphics card for this room and its neighbors.

## What is weak

- The first room of a run shows plain shapes for about a second, until it is painted. So does any room that the hero reaches
  before its paint is ready.
- In that case both maps are sent in one frame, which can be felt on a slow computer.
- Low rooms, as the low gallery, have a window of about 60%. Platforms hide a part of most windows.
- If auto has gone to simple, and the screen is capped only after that, it stays simple until G is pressed.
- A shot in the first second of the game would be only a glow, as its glass isn't painted yet. No foe is that near.
- The boss's window can't be seen well while the boss is in front of it, and the hero can run into the boss as it lands.
- If the boss falls before all rooms are painted, those that are missing come into the castle late, or stay gaps. The painting begins as the hero
  comes into the boss room at the latest, and took less than 30 s in the VM.
- In the jar pantry and the great spine slabs still cross the window, as there is no wall without them that is big enough.
- What flies off a broken jar is still square bits, from `effects.ts`.
- The simple light is drawn with fewer pixels, so it is a little soft, and it has no glints.
- The windows are seldom seen at their best: a room is only fully lit when its fight is over.

## Outside my job

- `src/sim/foes/tollcrab.ts`, `foe.ts` and `stepFoes.ts`: the boss falls in, and nothing hurts it until it has
  landed, each with a test first. Three tests of others now wait until then. Its first attack comes about two
  seconds after the hero, and it did so after half a second before.
- `src/draw/view.ts`, a shared file: the veil only at the start, what darkens when the hero falls, the camera of the ending, and
  shots painted first.
- `src/draw/foes/figure.ts`: a foe is squashed a little less when it lands, as the boss came out wider than where it can be hit.
- `src/draw/pages/surface.ts` and `paintPlate.ts`: they use the glass as it is now, and don't look for a missing WebGL.
- `main.ts`, `style.css` and `src/draw/stage.ts`, shared files: the page for browsers without WebGL.
- I took over the commit "Take the air's light and the panes' values out of the room" from `claude/pages`, as both of us change
  that code.
- `src/draw/room.ts` was the placeholder, and is rewritten.
- `src/draw/things.ts` and `src/draw/leaves.ts` are rewritten, with their glass in `src/draw/things/`. The
  registries are unchanged.
- `src/draw/screens.ts`: "Light: G" in the text with the keys. It is a shared file.
- `docs/art/README.md`: says where the game's own painter is.

## Tests

`npm run check` passes, and so do the eight browser tests. In the VM they ran with the headless shell that is installed there, as
the version that the project asks for isn't. `e2e/glass.spec.ts` counts the colors of the far wall, which has 3 when it is plain
and about 900 when it is glass, and checks the page that is shown without WebGL, also in a small window. Quality and painters have unit tests.
