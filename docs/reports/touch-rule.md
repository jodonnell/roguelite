# Who hurts by touch

**One rule for all foes but lords: who strikes hurts by touch, and nobody else does.** It is red from its wind-up to the end of its
strike, and never otherwise. It is `hurtsByTouch` and `isRed` in `src/sim/stepFoes.ts`; `touch.test.ts` holds every kind to both.

![At rest, winding up, striking](../shots/touch-rule/red-hurts.jpg)
- **What you felt:** biter, cousin and overdue shot on for 90 to 130 pixels after their strike, harmless at full speed. They now stop
  short. A buttress still bounces off a wall. All other runs outside a strike are harmless jogs, and never red.
- **After a hit** the hero is [as clear as a ghost](../shots/touch-rule/safe.jpg), from getting up until it can be hurt again.
- Strikes were orange and are red now. Glimmer, lumbago and tureen are never red: only what they send out harms. Their "!" stays.
  Circumspect, hatboa and rodomontade now hurt by their body in a strike, as all do.
- The bellguard still rings and bowls over by meeting a foe that does nothing (`meets` in `knack.ts`). Tests hold the others.

**As hard as before? No: still easier, by about a fifth to a third for a young family.** `balance deep`, 18 runs each with nine heroes:

| before, now    | healths lost, part 1 | part 2     | part 3     | get to the lord, 1, 2, 3    |
| -------------- | -------------------- | ---------- | ---------- | --------------------------- |
| a young family | 0.78, 0.63           | 1.02, 0.66 | 0.94, 0.70 | 44, 67%; 11, 67%; 39, 61%   |
| a strong one   | 0.42, 0.17           | 0.56, 0.41 | 0.43, 0.33 | 100, 100%; 89, 78%; 78, 94% |

So few runs are rough. Foes wait less, more attack at once (`turns.ts`, `HURRY` in `stepFoes.ts`), and **one that was hit or run into
loses its patience:** it waits a quarter as long, and warns as long as ever. No health or damage has changed, and lords are as they were.
Still quicker foes brought little more: the rest needs more harm in a strike or more foes in a room, for `claude/balance` or you to decide.

**The pairs of finds** never ended as the test used a foe that only stood in the hero. No find makes anybody safe: each is now played
against a live biter too. But whoever only mashes, with no find at all, keeps one omnibus or sloshpot from ever striking, as each blow
breaks off its wind-up. Their touch hid that. It only shows if they can't be felled, so I left it: it is yours to decide.

**What waits for a wound** does more: the cushion's needles 3 blows (2), the table 10 seconds (8), the cloud 3.5 (2.5), a purse 20 (14).

**For the boss designer:** nobody of these hurts outside a strike, but these are red as they strike and do no harm by touch (from
letting each fight for 150 seconds, and from the code): tollcrab (clapper, peal, hang, pull), treble and huffkin (scale, yodel, rope, tangle, umbrella), hundredwight (ounces; heave, leap and
hang but for his fall), stenotaph (blots; stamp on his way up; cross and rule by the line alone), tallboyar (drops; grabs and shuts by
the sleeve or drawer alone), bridegone (boots), nobody (fetch; else only his lamp, not he). Eiderdowager and vespergilt keep to it.

**For AGENTS.md**, under "A foe": "Its touch hurts while its mood is "strike", and only then: no rule of its own. `touch: 0` if it is never
to. Once its strike is over it stops short (`stopShort`). `isHarmless` is for lords." Under "Tests": "`struckBy(run, foe)` in `play.ts` has
a foe hurt the hero, `wound(run)` in `finds/field.ts` anybody." Under "Looks": "`npm run film touch -- --every=30` shows each kind in each mood."

**Clashes:** `part-1` in crumbailiff.ts, `part-2` in hushpuppet.ts, `part-4` in battledore.ts and lonesole.ts: leave out their `isHarmless`.
