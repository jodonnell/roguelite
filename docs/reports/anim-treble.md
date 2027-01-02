# Dame Treble, animated

![Before](../shots/anim-treble/before.jpg)
![Now](../shots/anim-treble/now.jpg)

## What she does now

1. She is a fifth bigger, and three tubes of tin that slide out of each other: half as tall, or half as tall again.
2. She walks from hip to hip with her head upright, turns round as a pillar does, pats her tiara, hums, and looks down at people.
3. Whatever she begins, she first gives a start, with a gasp and wide eyes.
4. **Swoon:** the back of her hand at her brow, she leans far back and teeters. Then she topples forwards, with a smear of her own tin.
5. **Falling notes:** she pushes herself together, climbs out ring by ring, and points at the ceiling. Her finger follows the notes.
6. **Chord:** he pumps her up in three strokes until she is as round as a barrel. **Rocket:** she folds into a spring, hands over her head.
7. **Dive:** she pulls herself up at the ceiling, then lets go with one hand. **Yodel:** low notes at the floor, high ones on her toes.
8. The last sign is always the same: the stone in her tiara flashes and rings, 14 steps before the blow. Huffkin hiccups 14 steps before his.
9. Worn out she hangs over and fans herself; after a swoon she lies there with spirals in her eyes; after a dive she is stuck by her point.
10. Each wind-up is heard as it is seen: rings that slide, breaths drawn, his three strokes, the creak at the ceiling.

## Numbers

- Motion sheet, before and now: swoon 19 and 50 %, notes 5 and 46, chord 13 and 31, yodel 10 and 52, rope 7 and 47, umbrella 10 and 49.
  The rocket and the dive had 100 and have 85, as she leaves her place there anyway.
- Wind-ups: swoon 68 to 76 steps, notes 46 to 62, dive 56 to 62, yodel 56 to 66. Nothing hits harder or wider than her new size.
- The `player` bot against the pair: 72 % won before and 69 % now, in 44 s both, which is the same within the spread. Only striking won 11 and 15 %, one fight apart.
- The script of a frame in her hall: 6.0 ms before, 5.8 now. **Five of her on an empty wall take 25 ms instead of 20 without a graphics
  card,** which is over the 5 %. Most of it is her larger area; there is never more than one. Not measured on a real card.

## Shared things that I touched

- `duet.ts`: they stand 136 apart instead of 122 as they play together. Huffkin's branch has the same number.
- `src/draw/duet.ts`: her shadow on the floor, instead of a red strip and a red column.
- `shots/organ.ts`: a hanging note throws a shaft of her light instead of a red line.
- **When both branches are in:** `DANGER` in `src/draw/duet.ts` is used by nobody any more, and lint asks to delete that line.
  Otherwise they joined without a clash and their tests passed. Together they are kinder: the `player` bot won 89 % in a smaller measurement.

## Left as it is

- The red rings on the floor and the arrows at the edge, where her notes come down, are the warnings for all shots (`danger/`).
  In the musical rain there are so many that they fill the floor.
