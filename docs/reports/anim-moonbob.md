# Moonbob, as the star of a film

Strips, at the same scale: [before](../shots/anim-moonbob/before.jpg) and [now](../shots/anim-moonbob/now.jpg). To film it:
`npm run film moonbob-swings` (also `moonbob-crowned` and `moonbob-sleeps`).

**What it does now**

1. Alone, it is a crescent asleep on its rod: it breathes, sways, mumbles, and its puffs lift its own bobble.
2. Now and then it peeps with one tired eye.
3. It notices you with a start: eye wide, cap in the air, a snort and a small ring.
4. It is drawn back and up by its rod, away from the blow, and yawns as only a moon can, with all the night in its mouth.
5. It shuts its mouth on that and is full: the dark part of it waxes, its cheek is round, and it looks down at who woke it.
6. It hangs still up there, and trembles, all but bursting.
7. The last sign is always 12 steps before it lets go: it rears and swells, its cap points the way, and it rings twice.
8. It swings down stretched, with thinner moons behind it, and its cap is whipped over its head.
9. It swings back, wide-eyed, as if by the scruff of its neck. Only the full moon hurts.
10. It wanes to a dull, dizzy crescent, tongue out, and pants while its rod comes to rest.

**Numbers**

- A third larger (232, was 176), and the body that can be hit with it. The wind-up takes 80 steps, not 60. It swings a
  little less far (0.76, was 0.85), or so large a thing would reach further. Health, damage and gold are the same.
- The `player` bot, 90 fights alone against one: hit 1.20 times a fight (was 1.23), loses 28.6 health (was 28.9), wins 92%
  (was 89%). As hard as before. Champion, `beginner` bot, 45 fights: hit 0.42 times (was 0.56), loses 10.6 (was 12.6).
- Motion sheet: alive 21% (was 6%), told 30% (was 13%).
- **Frame time is over the limit of 5%.** Five in a room, painted without a graphics card: 131 ms, was 111 (+18%). Without its
  light or its mouth it is only a few ms less, so most of it is the larger area. Not measured on a real card.
- Looked at in about 13 films and 6 motion sheets, also gray and small, asleep, and as a champion.

**Also changed**

- `pendulums.ts`: the red way on the wall is gone, and only the rod is drawn.
- `champions/moonbob.ts`: its colors, rays and pearls fit the new glass.
- A line or so each: `comeApart.ts` (its cap sails off), `levels.ts` (level 0.8) and `film/scenes.ts` (its clips).

**Seen outside of this job, and left**

- The motion sheet is painted 3200 wide and kept 2400 wide, so the last two of its eight pictures in a row are cut off.
- `fairSeconds.ts` still has the old times for it (5 alone, 5.5 as a champion). I didn't measure them again.
