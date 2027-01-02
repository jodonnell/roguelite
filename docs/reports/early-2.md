# Runs 5 to 25 stay fresh

## 1. A visitor in each castle, from the 7th run on
**The rule: from the 7th run on, somebody from the next area is on a visit in each castle.** The last area has none.
- It is alone in a small hall, with its trunk beside it: cream and teal, a pink hat box on top, labels from its travels. No local has one, and the visitor's own colors are those of another area. The trunk has gold in it.
- Who comes changes from run to run: four take turns in the first area, five in each of the next three.
- It is as tough as those who live there. One alone in the same place, in seconds until it fell: visitors 4.1, 7.0, 8.4 and 16.8 in the four areas, locals 3.7, 7.2, 8.3 and 13.4. They took about as much health, and nobody fell to either.
- It takes the place of the foes of that hall. It leaves champions, sleepers and foes that are new alone, and takes the place of a second group or guards a way only if there is no other hall.
- [Two halls, above before and below now](../shots/early-2/visitors.jpg): a Hushpuppet in the first area, a Hatboa in the second.

## 2. The Butlerfly and the Tollcrab take turns
**The rule: the first two times it is the Tollcrab, then whoever you haven't met for the longest.** Whoever beats it sooner meets the other sooner, as before. It was: the Tollcrab until it is beaten. Fights won by the bot, 54 each:

| | poor | usual |
| --- | --- | --- |
| Tollcrab | 30% in 51 s | 80% in 34 s |
| Butlerfly before, 2300 health | 11% in 92 s | 80% in 54 s (an older report) |
| Butlerfly now, 1500 health | 24% in 58 s | 91% in 41 s |
| **With all of main** (Tollcrab at 1800, not by me): Tollcrab | 17% in 61 s | 85% in 40 s |
| **With all of main:** Butlerfly | 17% in 61 s | 93% in 37 s |

The rule holds for the lords of all areas, or it would be an exception. Second lords against first ones, usual hero: 98% against 81%, 76% against 85%, 91% against 70%, and in the last area 69% against 85%: there the second one may be a little harder, or it is chance, and I left it. The castle of the day keeps its first lord, as all share it.

## 3. The hunter notices first
**The rule: for a full second after you first see it in a room, the Vespergilt only stares.** It hangs still, turned to you, with its wings up and its mouth open. [Above before, below now](../shots/early-2/notices.jpg), the same moments. In the rules it couldn't change its shape in its first second before either, but nobody could see why: it flew about, and the second also ran while it was out of sight.

## Ten families, before and now
Each of up to 25 runs, played by the `player` bot with the same seeds. Visitors were met in 131 runs, and felled nobody. 206 runs before, 192 now, as a family ends once it has won.

| Runs | no new monster or lord | area reached, of 5 | new ones per run |
| --- | --- | --- | --- |
| 1 to 6 | 15% → 13% of the runs | 1.1 → 1.2 | 1.9 → 2.5 |
| 7 to 12 | **67% → 22%** | 1.7 → 2.2 | 1.6 → 2.2 |
| 13 to 18 | **63% → 33%** | 3.1 → 3.8 | 2.2 → 2.3 |
| 19 to 25 | 68% → 63% | 3.4 → 4.5 | 1.1 → 0.9 |

- Late runs have less that is new, because by then a family has met nearly everybody. **Runs 19 to 25 aren't fresh yet.**
- Felled by, in all runs: the Vespergilt 40 → 26, the Tollcrab 22 → 17, the Butlerfly 2 → 8, as poorer heroes meet it now.
- It got no harder: 8 of 10 families won within 25 runs, before it was 5. Part of that is the lighter Butlerfly and a hall with one foe in place of several. Ten families are few, so read the areas as a direction. This was measured without what came to main meanwhile. The fights with both lords I measured again with it.
- **Seen on the way:** the bots never told a castle which lords their family had met, so they always met the first one. `measure.ts` tells it now.
