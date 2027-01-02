# The Angler: load the boat, then throw
**How it is played, in one sentence:** the fuller its boat, the harder it throws. Only bots have played this; nobody has felt or heard it.

![A throw from a full boat: before, and now](../shots/hero-angler/throw.jpg)
![Now: the whole boat tipped over, and a throw upwards](../shots/hero-angler/down-and-up.jpg)

The camera came nearer in between, so "now" is also drawn larger.
**Joy and drag, from films of boss fights in all five areas, and bots at all bosses**
1. Joy: it dives under a boss and comes up with something on its head. No other hero does that.
2. Joy: what is on the boat is the weapon and the shield, and one sees it.
3. Drag: one thing, thrown at once, did as much as a planned load. So mashing was best: it won nearly as often, in half the time.
4. Drag: a throw left the boat without a wind-up, and all throws looked and sounded alike.
5. Drag: throws missed: 20% of those with down, and 60% with everybody behind. A tap changed what bites next, which nobody could see.

**What is new**
- One thing thrown by itself does 0.5 of a throw, the top of two 0.8, the top of three 1.2. The boot hops once for each thing under it.
  An enemy that is thrown does 5.2 blows instead of 3.6, so that ordinary rooms don't get harder.
- It leans back for 4 to 6 steps with its load, then throws. The thing, its trail, the crash, the shove, the shake and the sound grow with the load.
- Up and down aim as well. With everybody behind and no key held, it turns round. After a dive it looks at whom it came up under.
- What flies hits as far as it is drawn. Throws up, throws down and the plunge have poses of their own.
- The tap that changed the next bite is gone. A tap still scoops up an enemy, or turns the load.

**Measured**
| | before | now |
| --- | --- | --- |
| `player` bot, boss fights won (66, as strong as the Debug page says) | 61% in 66 s | 77% in 76 s |
| The same with less gold, and not yet the last rules (55) | 22% | 40% |
| Hands that only strike, won (88 before, 66 now) | 56% in 31 s | 29% in 56 s |
| Halls cleared by `player` (75 before, 90 now), and lives lost in each | 68% in 30 s, 0.20 | 63% in 31 s, 0.13 |
| Throws with down that miss | 20% | 1% |

- **The bot wins more, which wasn't asked for.** I also taught it what a full boat is worth, so it loads up, and a load takes hits. Each
  throw by itself isn't stronger, and fights last longer. If it is too much, lower `HEFTS` in `knacks/angler.ts`.
- **Whoever only strikes still wins too often at three bosses:** the pair of the Organ Loft, the Bridegone and the Stenotaph. With less gold
  it is the Organ Loft alone (7 of 12), where each blow meets both. That is for whoever has those bosses. `oneThing.test.ts` passes, with little to spare.

**Not done:** its finds and weapons only got what the new rule gives them. Of its own upgrade I changed the words. I measured no whole runs, and the
boss fights that came into `main` after these numbers weren't measured again.
**Shared files:** one line in `src/draw/heroes/figure.ts`: a throw that lands far off no longer stretches the angler. Also `test/bot/mind.ts`.
