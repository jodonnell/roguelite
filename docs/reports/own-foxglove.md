# Foxglove Witch: seen among her flowers, and slapping lords
Only bots have played this. Nobody has felt it, and nobody has heard the new sound.

**The three weakest things, worst first, and what was done:**
1. **She was lost among her own things.** Flowers, petals and lights were as bright as the foes, and nearly the violet of their edge.
   While there is a fight, her garden now stands in the dusk, her fireflies are smaller and her petals are magenta. A flower
   lights up only when it does something. [garden.jpg](../shots/own-foxglove/garden.jpg): the same steps, before on the left (without the darker rooms of today).
2. **Her best trick did nothing to a lord.** To change places with a flower leaves an open hand where she stood. It holds a foe,
   but lords are too heavy. Now it slaps whoever is too heavy, once in each attack through it, and stops what a mighty blow
   stops. Nor did her lights answer the sleeve and the drawers of the Tallboyar. Now they do. [slap.jpg](../shots/own-foxglove/slap.jpg)
3. **She was stiffer than the bellguard.** The hook of her hat never moved. Now it bobs after her. To my eye the bellguard still moves more richly.

[fight.mp4](../shots/own-foxglove/fight.mp4): 15 seconds with the Tollcrab, by the best bot. Her wounds are healed for the film.
**Lost or not**, by `npm run clear`, old and new drawing on the same steps of two fights: foes lost as they wind up 17% → 13%, as they
strike 29% → 14% (only 14 looks), of all 14% → 13%. She herself was lost in 3% both times, so that gain is for the eye to judge.
**How often she beats each lord**, `npm run judge`, decent bot, 9 to 12 fights each. Each can be off by 30 points. The slap: 2 or 3 fights.
Only the Tollcrab and the Tallboyar were judged again after the last change, by which the hand stays open after a slap.

| lord | won | seconds | strikes that the slap was seen to catch |
| --- | --- | --- | --- |
| Tollcrab | 44% → 58% | 24 → 22 | all but the drop |
| Huffkin and Treble | 11% → 42% | 55 → 35 | barge, chord, timber, scale, dive, skylark, yodel, puffs |
| Eiderdowager | 22% → 42% | 41 → 32 | tuck, honk, hem, pillows, leak; not seen: swoop, quills, moult |
| Tallboyar | 33% → 33% | 57 → 48 | none in two fights; a test shows that it answers his sleeve |
| Hundredwight | 11% → 22% | 121 → 67 | whirl, ounces, leap, heave |
| Bridegone | 56% → 56% | 41 → 35 | feet, boots |
| Stenotaph | 0% → 33% | 68 → 81 | stamp, cross, blots, rule; not seen: clapper, bellows, quilt |
| Nobody | 56% → 67% | 60 → 48 | not counted |

The bot is better too, as it leaves flowers on purpose. Without the slap it won 33% at the Tollcrab and at the Eiderdowager.
What hurts her most still: the stamp (1.7 hits a fight), Nobody's slap (1.3), a nip of the crab (0.7). The Tallboyar's sleeve: 1.2 → 0.8, as for the bellguard.
**Shared files changed:** `src/draw/heroes/figure.ts` (a hat can have a `tip`), and a blow that flies says where it landed
(`hurt.ts`, `hits.ts`, `foe.ts`, `knack.ts`, `tallboyar.ts`). Only her lights and flowers say so yet: that commit names the bees as well, which is wrong.
Not in commits of their own: her rows in `src/draw/glass/lights.ts`, and her tricks in `test/bot/bot.ts`, `knacks.ts` and `plan.ts`.
**For a person to judge:** is a resting flower still pretty, and found at a glance? Is the slap strong enough (half a large light)? Does
its sound fit? Does one find out about it, as nothing in the game tells of it?
**Proposed, not done:** her push moves no lord: it could push herself away, but that changes movement.
**Left:** to count the slap against Nobody, and to measure whole runs again (`npm run balance`).
**For AGENTS.md:** to compare two drawings, put the old `src/draw/` on today's rules; else the bots play another fight.
