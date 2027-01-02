# Under the Roof, a place of its own

It is an attic at sunset. Cloth hangs in swags over the whole far wall, with the evening sun behind it: rose at the ridge, amber at
the floor. What holds is a dark teal quilt with stitches along its seams. Neither walls nor ground are of stone any more.
![Every room, before and now](../shots/area-3/rooms.jpg)
![Every room, small and out of focus, before and now](../shots/area-3/blurred.jpg)

## What changed in every room
- **Light and dark have changed places.** The wall was as dark as the stone. Now it is the light thing, and the ground is dark before it.
- **Two colors.** Rose to amber, and teal against them. All that a room has is turned toward one of these, its windows too.
- **Slanted.** Patches lie on their corners, great timbers come down from the ridge, and corners have a straight brace, not a vault.
- **The sun** stands low in round windows with slanted bars. Its rays are longer and lower.
- **The Dumbwaiter**, where one comes in, had a wall from a list. Now it has a great round window full of evening, drapes and hampers.

## Three ways, tried in Ironing Day
![Before, timber, patchwork, cloth](../shots/area-3/ways.jpg)
- **Boards:** warm and slanted, but orange. That is the kitchens.
- **Patchwork on the wall:** known at once, but as busy as what fights before it. So the patches went into the ground.
- **Cloth with light behind it:** few large shapes, and no other area goes from rose to amber. I took this one, and made its rose dustier later.

## In a fight
![The same moment, before and now](../shots/area-3/fights.jpg)

| | before | now |
|---|---|---|
| Edges that are hard to tell or look like ground and aren't (`npm run solid`, 19 rooms) | 1675 | 875 |
| Looks at a monster in which it is lost (`npm run clear fight-3`, 2269 looks) | 12.3% | 12.0% |
| The same while it strikes | 9.0% | 9.0% |
| **The same while it winds up** | **6.5%** | **8.3%** |
| Panes to draw in seven rooms | 13,419 | 10,735 |

**A wind-up is a little less clear than before:** 6 more looks of 337 fall just under the line, most in Three Lofts, which was
nearly black. Smoother cloth and a still darker wall didn't mend it.

## What to know
- The look is in `src/draw/glass/attic.ts`. `room.ts` and `stone.ts` ask it only in this area, and in the halls of its two lords.
- The Dance Floor, the Spike Well, the Thimble Well and the Coat are in other areas too. There they look as they did.
- Secret rooms keep their own look, as they did before. Furniture and traps are as they were: that wasn't mine.
- `npm run sheets rooms` was broken on `main`, and works again. `npm run solid -- --part=2` shows rooms as they are in any part.
