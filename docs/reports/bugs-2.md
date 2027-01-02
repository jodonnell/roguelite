# Bugs, the second hunt

Hunted where no player has been: parts two to five, all ten lords in a row, runs of an hour, finds, spells, candles and quirks
by the handful. Only bots have played this.

## Mended

| What was wrong                                                    | How it comes about                                                                         | Held by                                        |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| The game stopped with an error.                                   | Daze the Eiderdowager while she wakes, or as a seam of hers bursts                         | `foes/eiderdowager.test.ts`                    |
| A hero fell, was mourned, and began the next part without health. | Be struck by the candle "The Backtalker" in the very step in which you leave a lord's hall | `descent.test.ts`                              |
| Foes stuck in stone that is one cell thick.                       | Pull them up to you with the Homesick String                                               | `body.test.ts`                                 |
| The doorward came out of his cellar half in a wall.               | Lay the hatch of his cellar where a step or a wall is close beside it                      | `knacks/doorwardFinds.test.ts`                 |
| A hero flew out of the picture.                                   | Fly up over the roof with the stars, the one room without a ceiling                        | `hidden/starRoof.test.ts`                      |
| A cake lay in the ceiling, where nobody gets it.                  | Turn the page with the Notarantula's tea while you are high up in the air                  | `foes/notarantula.test.ts`                     |
| A galloping War Horse died of what fells nobody.                  | Have the Great Blot of ink catch it with its last health                                   | `knacks/warhorse.test.ts`                      |
| Time stayed slow for somebody who had got up again.               | Fall, and be helped up, in the middle of the Long Second                                   | `tricks/bought/far.test.ts`                    |
| The soup in the ladle was gone, and the dachshund thin again.     | Go on to the next part with either                                                         | `descent.test.ts`                              |
| The mirror of Take It Back stayed cracked.                        | Crack it in the last room of a part, and go on                                             | `descent.test.ts`                              |
| The late guests of the Late Guests' Book stayed behind.           | Go on to the next part with them                                                           | `descent.test.ts`                              |
| A foe in the next room flew off as if it had been hit.            | Hit one with Skittle Alley, and leave at once                                              | `gear/skittleAlley.test.ts`, `descent.test.ts` |

The tests are in `test/sim/`. Each failed before its mend. Main mended the War Horse at the same time, and I kept that mend.
The tester itself was wrong about four things, such as what it pays to find one's own thing. That is put right in `watch.ts`.

## Searched, and nothing found

- **All ten lords in a row**, with every idea, each hero and random finds; and each lord dazed or stunned at every moment.
- **Several thousand runs** with handfuls of finds, spells, candles and quirks at once, and half an hour in one castle:
  nothing slows down or grows.
- **Going on:** a saved game plays on just like the one that wasn't saved. Two windows, a full storage and keys pressed at
  random end no run.
- **Rewards:** no castle can be farmed, and none pays twice.
- **The real drawing,** sped up, for about an hour: no errors, no picture that stays, no sound that goes on, and memory
  levels off. This computer has no sound card, so nobody has listened.

## Left for you to decide

- If a part has no room for the hunter, it is gone from there on without a word.
- The lucky one's hair may touch a low ceiling by two pixels while it gives up. I left that.
