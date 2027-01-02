# Area 4, Over the Roofs, gets a green night

Area 2 is a library at night, deep blue, and stays so. **Out on the roofs it is green now:** a moonlit sky from bottle green to
lime, a larger moon, roofs of old copper, and lamps in amber. Blue bricks and roofs turn to copper by one line in `rooftops.ts`.
No player has seen it yet: all of this is from bots, pictures and my own eyes.

Before above, now below: a quiet room, a busy fight, the hall of the scales.
![Before and now](../shots/night-4/now.jpg)

## Three nights, in real rooms: green, silver, dusk
![Three ways](../shots/night-4/ways.jpg)

- **Moonlit green.** Picked. No other area has this color in a fight, and the violet edge of each monster is its opposite.
- **Silver with a huge moon.** Fine once won. In a fight it is only dark and gray, as if the color were missing.
- **Violet dusk with an orange strip.** The prettiest when won. In a fight it is a dark plum, close to the red of area 3, and as
  violet as the edges of the monsters.

All five areas, each quiet, in a fight, and with its boss. Area 4 is the fourth row. ![Areas](../shots/night-4/areas.jpg)

Small and blurred, in color and gray. Above: areas 1 to 5. Below: area 4 before, the first green, silver, dusk, and now.
![Small](../shots/night-4/small.jpg)

**In gray, a fight here is as dark as one in the library.** Color tells them apart, not light. A green half as bright again was as
clear in four fights (2.54 to 2.55, on fixed places). I kept the darker one, as monsters are further above it: it is `fight` in
`tiles.ts` and `OUTSIDE` in `haze.ts`.

## What changed
Sky, far roofs, ground, house corners, clouds, the map and its frame, the haze of fights, the light of a won room, both boss halls.
The iron of the great scales is green too, so Hundredwight, who is blue, stands out from it.

## Numbers, before → now, on the same steps

| Measure | Before | Now |
| --- | --- | --- |
| `npm run clear`, ten fights: clear, and looks at monsters that are lost | 2.22, 39% | **1.90, 48%** |
| The same looks, on fixed places around each monster | 2.48, 18% | 2.54, 16% |
| `npm run solid`, 17 rooms: false floors, dim floors, unclear sides of walls | 327, 306, 5053 | 50, 244, 4387 |
| `npm run clear -- --cost`, one fight: a frame, and its draws | 70 ms, 53 | 69 ms, 53 |

- **`npm run clear` got worse, and I don't believe it.** It leaves out of a monster what looks like the room behind it. On the old,
  nearly gray dark that was the black lead of the monster itself, which then counted as a very dark room around it. On green the
  lead is told apart. So I measured the same looks with fixed places too: the box of the monster, and all around it without anybody.
  That was in a copy, and is not in the script. Whoever looks after `clear` should mend this, as it favors gray rooms.
- The ten fights were measured just before the house corners got brighter. Four of them, measured after that, came out the same.

## What I saw and left
- The blue brick chimney with a picture in it, in some rooms here, hides a secret and is the same in all areas.
- `atticBeams` in area 3 is teal once it is won: the one room elsewhere that comes near this green.
- The hall of the Bridegone is still very dark, as it was. It is green, but only just.
