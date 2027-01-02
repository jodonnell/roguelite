# Area 4: out of doors, over the roofs

Nothing is over one's head here and nothing behind one's back: a bright night from lilac to teal, a moon larger than a
house, clouds that go by, and a town below for miles. Houses are dark against it, with a few warm windows. All other areas
have walls, so that one picture tells. No room, rule, foe or number of a fight has changed.

## One room, three ways
![Ridge: in a fight above, won below](../shots/area-4/ways.jpg)

- **Over a town, under a huge moon.** Picked. The small roofs and lights far down tell how high one is.
- **Over a sea of clouds.** As light, but one could be anywhere.
- **A darker night.** Out of focus it was the library of area 2, as dark and as blue.
- The night was brighter in a fight then than it is now: see the end.

## Before on the left, now on the right

![All rooms, part 1](../shots/area-4/rooms.jpg)
![All rooms, part 2](../shots/area-4/rooms-2.jpg)
These sheets are put together from several screens: in the game there is one moon. Hidden rooms stay as they were.

## In numbers
| | before | now |
| --- | --- | --- |
| Brightness of a room in a fight, out of 255 | 20 to 32 | 22 to 37 |
| Brightness once it is won, all but the weighhouse | 41 to 71 | 87 to 106 |
| `clear`, the same ten fights on the same steps: all foes | 2.64, 16% lost | 2.61, 17% lost |
| `speed laptop`: how often the picture is painted over | 4.3 times | 4.2 times |
| `solid`, its rooms: false floors, dim floors, unclear sides | 418, 343, 801 | 1167, 256, 1303 |

- `solid` took the night outside for one flat dark color. It paints the real one now, and both columns were measured like that.

## What is not as good as it should be

- **In a fight it is still dark.** With a sky twice as bright one knows the place at once, but foes fell to 2.51. So the night
  steps back while there is a fight, and comes alight as it is won. It is one number, `outsideLight.fight` in `moods/tiles.ts`.
- **Foes are about as clear as before, and not clearer:** 1% less. The sockdolager is lost in 44% of the looks, before in 41%.
- **`solid` is worse at two things.** False floors are the lead in the sky and the eaves of the town, and some of it is only the
  seam between two screens in its pictures. Sides are less clear where a low hole shows the dark town.
- Wardrobes and shelves hang in the air in the small rooms. It is funny, but not calm.
