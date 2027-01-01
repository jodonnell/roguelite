# Who hurts by touch

**One rule for all foes but lords: who strikes hurts by touch, and nobody else does.** It is red from its wind-up to the end of its
strike, and never otherwise. It is `hurtsByTouch` and `isRed` in `src/sim/stepFoes.ts`; `touch.test.ts` holds every kind to both.

![At rest, winding up, striking](../shots/touch-rule/red-hurts.jpg)

- **What you felt:** biter, cousin and overdue shot on for 90 to 130 pixels after their strike, harmless at full speed. They now stop
  short. A buttress still bounces off a wall. All other runs outside a strike are harmless jogs, and never red.
- **After a hit** the hero is as clear as a ghost for exactly as long as nothing can hurt it, and whole again in the last 6 steps.
  Before, it only faded by a little.
- Strikes were orange and are red now. Glimmer, lumbago and tureen are never red: only what they send out harms. Their "!" stays.
- Circumspect, hatboa and rodomontade now hurt by their body in a strike, as all do.
- The bellguard still rings and bowls over by meeting a foe that does nothing (`meets` in `knack.ts`). Tests hold the others.

**As hard as before?** DIFFICULTY

- Foes wait less for each other, and more attack at once: `turns.ts`, and `HURRY` in `stepFoes.ts`.
- **A foe that was hit or run into loses its patience:** it waits a third as long for its next attack. It warns as long as ever.
  Nobody's health or damage has changed, and lords are as they were.

**The pairs of finds** never ended as the test used a foe that only stood in the hero. No find makes anybody safe: each is now played
against a live biter too. But whoever only mashes, with no find at all, keeps one omnibus or sloshpot from ever striking, as each blow
breaks off its wind-up. Their touch hid that. It only shows if they can't be felled, so I left it: it is yours to decide.

**What waits for a wound** does more: the cushion's needles 3 blows (2), the table 10 seconds (8), the cloud 3.5 (2.5), a purse 20 (14).
The late clock and "take it back" go by how large a wound is, so I left them.

**For the boss designer:** nobody of these hurts outside a strike, but these are red as they strike and do no harm by touch:
tollcrab (clapper, peal, hang, pull), treble and huffkin (scale, yodel, rope, tangle, umbrella), hundredwight (ounces; heave, leap and
hang but for his fall), stenotaph (blots; stamp on his way up; cross and rule by the line alone), tallboyar (drops; grabs and shuts by
the sleeve or drawer alone), bridegone (boots), nobody (fetch; else only his lamp, not he). Eiderdowager and vespergilt keep to it.

**For AGENTS.md**, under "A foe": "Its touch hurts while its mood is "strike", and only then: no rule of its own. `touch: 0` if it is never
to. Once its strike is over it stops short (`stopShort`). `isHarmless` is for lords." Under "Tests": "`struckBy(run, foe)` in `play.ts` has
a foe hurt the hero, `wound(run)` in `finds/field.ts` anybody." Under "Looks": "`npm run film touch -- --every=30` shows each kind in each mood."

**Clashes:** `part-1` in crumbailiff.ts, `part-2` in hushpuppet.ts, `part-4` in battledore.ts and lonesole.ts: leave out their `isHarmless`.
`balance` and `part-5` don't clash.
