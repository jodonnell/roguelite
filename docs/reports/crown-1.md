# Six champions, as stars of their own

Before over now, the greeting, the trick's wind-up, its blow and its rest: [Nanny Drip](../shots/crown-1/puddlewick.jpg),
[Count Bottomless](../shots/crown-1/sloshpot.jpg), [Many Returns](../shots/crown-1/candleback.jpg),
[Chancellor Shortcrust](../shots/crown-1/crumbailiff.jpg), [Duke Butterhands](../shots/crown-1/slipsmith.jpg),
[Old Cornerstone](../shots/crown-1/buttress.jpg). And [how three of them end](../shots/crown-1/ends.jpg).
Films: `npm run film champion-puddlewick`, and so on.

**What each does now**

1. **Nanny Drip** bends down to pinch a cheek as she greets. For her drops she swells storey by storey with her arms up, until her three flames are thin as needles. Each drop shoots up through her crown, and then she is out, and smokes.
2. **Count Bottomless** bows with one wing. For his ball he fills his cheeks, hangs low with huge ears, leans right back, and spits with a splash. Then he flops down with his tongue out.
3. **Many Returns** lights its candles one by one as it greets. Its cake rises in three breaths, the flames become needles, and it blows out one candle for each spark: a spark leaves from its own candle. Then the cake is flat, until it is lit again.
4. **Chancellor Shortcrust** pats his pin. He peers after it while it rolls, opens his arms when it comes home, and shakes his fists if it was hit. Rolled flat, he is a pancake with a crown that fills with air again.
5. **Duke Butterhands** slides in and nearly falls over. For his slide he runs on the spot, faster and faster, ducks like a skater, and is off with a streak of butter. At the wall he lies on his back and kicks.
6. **Old Cornerstone** buckles under his tower as he greets, and heaves it up. For his stones he rears and calls to the roof with his head thrown back. His tower is thrown off his back at each landing.

- Each has the same last sign every time, and each crown lags behind and settles.
- At the end its own crown flies up, grows, turns in the light and lands on the floor: a tower, a chef's hat, a burning candlestick.
- Gone: the red strip before the Chancellor's pin, the words "not now!", and the rings around a pin, a pancake and a falling crown.

| `player` bot, one champion alone | won, before | won, now   | health lost | seconds     |
| -------------------------------- | ----------- | ---------- | ----------- | ----------- |
| Nanny Drip                       | 144 of 145  | 143 of 145 | 9.8 → 10.9  | 7.4 → 7.7   |
| Count Bottomless                 | 177 of 180  | 176 of 180 | 14.5 → 13.7 | 12.4 → 12.9 |
| Many Returns                     | 59 of 60    | 60 of 60   | 21.0 → 18.0 | 9.2 → 8.9   |
| Chancellor Shortcrust            | 135 of 143  | 130 of 143 | 30.3 → 31.4 | 9.7 → 9.4   |
| Duke Butterhands                 | 59 of 60    | 58 of 60   | 23.5 → 21.5 | 14.0 → 13.8 |
| Old Cornerstone                  | 43 of 44    | 43 of 44   | 18.4 → 18.4 | 12.7 → 12.7 |

- About as hard as before: the differences are within chance. The Chancellor's rules are the same as before, but for harmless boxes at his arms; without those the bot wins no more often. Wind-ups are longer: Nanny Drip 62 steps (was 54), Many Returns 60 (was 50), the Duke 62 (was 50). Nanny Drip's drops do 8 harm, not 12. After the fights were counted, the far sparks of Many Returns became a little slower.
- Two jobs beside this one, crown-2 and crown-3, have moved the greeting off the face, and taken out "Enough!" and the red under loose stones. I left those to them, and each joins with mine without a clash today (they clash with each other in `greeting.ts`). Until they are in, the greeting still covers the Count's face.
- Shared lines: `dress.ts` (`own` and `prize`, at its end), `figure.ts` (`crown`), `falls.ts`, `crowns.ts`, `feats.ts`, sounds in `lords.ts` and `tricks.ts`, and exports in the files of four kinds.
- Seen elsewhere, and left: red rings on the floor under falling shots, and red edges on them (shots-2). As Nanny Drip melts, an arm sinks through the floor (`comeApart.ts`). A hit whitens all of a monster, which hides its wind-up from whoever hits fast.
- The Duke's slide uphill is a close thing: at 60 or 64 steps of wind-up the test bot can't jump it, at 62 it can.
- This branch has the work of anim-slipsmith and anim-buttress in it.
- Nobody has played them by hand or heard their sounds.
