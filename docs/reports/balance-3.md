# The strength of the whole game, after all monsters were animated anew

Only bots have played this: the `player` bot, all nine heroes, with what a family has bought by then. Each row is 270 boss fights or the 270 fullest
halls. "Lives" is how often the hero would have fallen: less is easier. "Old" is commit 39160d2b3. Nothing looks different, so there are no pictures.

**In short:** halls had become a quarter kinder, then over a third as tonight's kinder crowds came in. Now about a third kinder, still without my last number.
Bosses are about a seventh kinder than they were. **Not reached:** two or three wind-ups before a common monster falls (see "Weak").

| Lives lost                     | Area 1     | Area 2     | Area 3     | Area 4     | Area 5     | All  |
| ------------------------------ | ---------- | ---------- | ---------- | ---------- | ---------- | ---- |
| **Before:** a hall, old        | 0.03       | 0.13       | 0.14       | 0.26       | 0.23       | 0.16 |
| A hall, when I began           | 0.02       | 0.07       | 0.05       | 0.27       | 0.19       | 0.12 |
| Its two bosses, old            | 0.79, 0.69 | 0.59, 0.60 | 1.24, 0.80 | 0.80, 0.69 | 0.50, 0.59 | 0.73 |
| Its two bosses, newer `main`   | 0.66, 0.69 | 0.43, 0.28 | 0.38, 0.75 | 0.82, 0.44 | 0.56, 0.72 | 0.57 |
| **After:** a hall              | 0.04       | 0.08       | 0.08       | 0.22       | 0.13       | 0.11 |
| Its two bosses                 | 0.57, 0.76 | 0.38, 0.44 | 0.75, 0.80 | 0.85, 0.52 | 0.57, 0.61 | 0.63 |

| Old → now      | Angler      | Beekeeper   | Bellguard   | Doorward    | Foxglove    | Grandmother | Magpie      | Miller      | War Horse   |
| -------------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- |
| Lives at a boss | 0.43 → 0.35 | 0.59 → 0.57 | 1.10 → 0.93 | 0.69 → 0.58 | 0.68 → 0.68 | 0.85 → 0.60 | 0.72 → 0.48 | 0.75 → 0.71 | 0.76 → 0.72 |
| Seconds there  | 78 → 63     | 61 → 59     | 91 → 82     | 54 → 57     | 38 → 46     | 54 → 59     | 43 → 41     | 50 → 53     | 35 → 41     |

## What I changed, and why
- **23 common monsters have more health:** area 1 a fifth to a third, later ones a seventh to two fifths. That is a blow or two more. They fell before one saw them
  warn. Those that took ten blows already (Moonbob, Buttress, Omnibus) and the tiny ones in heaps are as they were.
- **Monsters of areas 2 to 5 hit 6 to 15% harder** (`mettle.ts`). Area 1 doesn't. The Vespergilt goes by the same number, so it does too, there.
- **Eiderdowager and Insomniarch: a tenth more health.** Once merged, they cost a third and a half of what they did.
- **Bellguard:** the blow he gives back has half of the caught one in it, not a third. In 40 fights he wins 68%, not 55%. A stronger sword let him win by standing there, so his sword is as approved.
- **Grandmother:** a hit takes 4% less. **Angler:** a hit takes a quarter more, as 15 of 15 got to the boss of an area, and others 27 to 80%.

**The pace is kept:** the first boss falls in run 7 and the second in run 11, without my changes in run 8.5 and 10 (six families each).

## Weak
- **Wind-ups:** alone, a common monster now begins 0.98 before it falls (0.78 old, 0.80 when I began), and 23% show two or more (18%). In a full hall it is 0.6. Half more health for all
  gave only 0.74 there, and sponges are turned down. What would help: one that is hit attacks sooner (`IMPATIENCE` in `stepFoes.ts`, 3 to 8, gave 8% more). I left it, as it is a rule that nobody sees.
- **Most changes weren't measured alone,** and 10% up or down may be chance. The boss rows are from before the Grandmother's last number.
- **The crowd jobs are still coming in,** and each made halls kinder. Measure once more when all are merged; the number to turn is `FOES_EACH.harm`.
- The Bellguard is still the slowest at bosses and falls there most. The last area's bosses are won more often than those of areas 3 and 4.
- One test of a quirk (`onStage`) expected an exact health, and now works it out.
