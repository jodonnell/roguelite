# The map, small and large

One rule for both: **bright is where you are and what is new, deep is where you have been, an empty frame is a room you
haven't been in.** Bright and deep are the area's own two colors. Only the boss is red.

![The corner before (above) and now, in areas 1, 3 and 5](../shots/map-2/corner.jpg)
![The large map before (left) and now](../shots/map-2/large.jpg)
![The whole picture at a quarter of its size, about as from the sofa: before and now](../shots/map-2/sofa.jpg)

## What it answers
- **Where am I?** The one bright room, with a white dot in it.
- **Where haven't I been?** The empty frames. Before, these were dark blue rooms on a dark blue ground.
- **Where is the boss, and the way home?** A skull on red, and a house. Both are on the large map from the start, and in the
  corner once they are within two rooms across or one up or down.
- **Which doors lead on?** Only the room you are in has arrows, one at each exit: bright to a new room, deep to a known one. Before,
  every way not taken had one. After a boss, the way to the next area has one too; it had none.

## What changed
- **The fence was two crossed swords.** From afar they became a lattice. Now it is one sword.
- **That sign was wrong for 1 room in 4.** It said "the doors lock", and also stood on halls where a second wave comes and no door locks:
  0.7 of 2.8 per area, in 60 castles. Now it stands only where doors lock.
- **Signs on rooms: 4, before 7.** Boss, way home, waves, and the key of the Turnkey's candle. Gone: jaws for traps, speech bubbles and
  the front door, which looked like a way home. The hunter and the hungry room still show while they are about.
- **The legend** names only what is on the map now. It was cut off at the foot of a tall map, and lay under the storyteller's lines.
- **Larger:** a room in the corner is 62 by 42 pixels, before 48 by 33. The corner's map is at most 14% wider and 12% higher.
- **Calmer:** no diagonal cuts in the glass. It takes one painted picture, before four.

## What I chose
- **The boss and the ways home are always shown.** It is easier to plan, and no harder. To undo it, take two lines out of `roomsOnMap`.
- **Whether a room is won is no longer shown.** It was a third color for rooms, and nobody had asked for it.

## What is weak
- Seen in pictures only, on no real TV.
- The hunter's head and the hungry room's mouth are seen well on the new colors, but the legend doesn't name them.
- The map in the pause page has the new look too, but it is as tiny as before: it can't be read from a sofa.
- No bots were run: no rule of the game changed, and bots don't look at the map.

## Where
`src/draw/hud/`: `mapRooms.ts` (what is known), `mapSigns.ts`, `mapColors.ts`, `mapShape.ts`, and less in `map.ts`, `mapGlass.ts`,
`waysLeft.ts` and `wholeMap.ts`. In `hud.ts` only the scale and the frame, and one path in `scripts/words.mjs`.
