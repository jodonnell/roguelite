# The strength of the whole game, after all monsters were animated anew

Only bots have played this: the `player` bot, all nine heroes, with what a family has bought by then. "Lives" is how often the hero would have
fallen: less is easier. "Old" is commit 39160d2b3 (270 halls, 270 boss fights), "now" has all crowds, the new Butlerfly and Tollcrab (513 halls, 495 boss
fights). Nothing looks different, so there are no pictures.

**In short:** nothing is harder than on `main`. Halls cost 0.08 lives (0.16 old), nearly all of that from the crowd jobs, and bosses 0.53 (0.73 old, 0.58 without my changes).
That is more than "a little kinder". If it feels too easy, `FOES_EACH` and `LORDS_EACH` in `mettle.ts` are the numbers to turn.

| Lives lost                 | Area 1     | Area 2     | Area 3     | Area 4     | Area 5     | All  |
| -------------------------- | ---------- | ---------- | ---------- | ---------- | ---------- | ---- |
| **Before:** a hall, old    | 0.03       | 0.13       | 0.14       | 0.26       | 0.23       | 0.16 |
| Its two bosses, old        | 0.79, 0.69 | 0.59, 0.60 | 1.24, 0.80 | 0.80, 0.69 | 0.50, 0.59 | 0.73 |
| Bosses without my changes  | 0.63, 0.58 | 0.46, 0.31 | 0.53, 0.70 | 0.80, 0.49 | 0.64, 0.67 | 0.58 |
| **After:** a hall          | 0.02       | 0.08       | 0.05       | 0.15       | 0.12       | 0.08 |
| Its two bosses             | 0.63, 0.58 | 0.46, 0.31 | 0.49, 0.57 | 0.63, 0.49 | 0.64, 0.50 | 0.53 |

The bosses, in that order: Tollcrab, Butlerfly; Huffkin and Treble, Insomniarch; Eiderdowager, Tallboyar; Hundredwight, Bridegone; Stenotaph, Notarantula.
Nobody, who has no area, costs 0.52.

| Old → now       | Angler      | Beekeeper   | Bellguard   | Doorward    | Foxglove    | Grandmother | Magpie      | Miller      | War Horse   |
| --------------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- |
| Lives at a boss | 0.43 → 0.39 | 0.59 → 0.37 | 1.10 → 0.78 | 0.69 → 0.53 | 0.68 → 0.53 | 0.85 → 0.57 | 0.72 → 0.42 | 0.75 → 0.58 | 0.76 → 0.59 |

## What I changed, and why
- **Four bosses hit softer**, where single heroes lost over 0.9 lives: Hundredwight a fifth to over a quarter, Notarantula over a quarter, Tallboyar a sixth, Eiderdowager a tenth.
- **Bellguard:** the blow he gives back has half of the caught one in it, not a third. **Grandmother:** a hit takes 4% less.
- **Angler: left alone.** With the new boat, this hero is no longer ahead: the Beekeeper loses fewer lives at bosses, and the Magpie about as few.
- **Tried and taken out:** more health for 23 common monsters and two bosses, and more harm in later areas. It felt too much like sponges.

## Weak
- **Still over 0.9 lives** (5 to 11 fights each, so 0.15 up or down is chance): War Horse at the Hundredwight 1.2 (1.8 before), Bellguard at the Eiderdowager and the Tollcrab about 1,
  Beekeeper at the Tollcrab about 1. Going further breaks tests: sturdier heroes, or a softer Eiderdowager, and somebody wins by only standing there; a softer Hundredwight, and mashing wins.
- **Two or three wind-ups before a common monster falls: not reached.** In a full hall it is 0.54 (0.64 old). `claude/first-move` is on that.
- **Runs until the first boss falls** weren't measured with these last numbers. Earlier tonight it was run 8.5 without my changes (six families). I touched no prices and no gold.
