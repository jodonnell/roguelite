# Foxglove Witch: seen among her flowers, and slapping lords

Only bots have played this. Nobody has felt it, and nobody has heard the new sound.

**The three weakest things, worst first, and what was done:**

1. **She was lost among her own things.** Flowers, petals and lights were as bright as the foes, and nearly the violet of their edge.
   While there is a fight, her garden now stands in the dusk, her fireflies are smaller and her petals are magenta. A flower
   lights up only when it does something. [garden.jpg](../shots/own-foxglove/garden.jpg): the same steps, before on the left.
2. **Her best trick did nothing to a lord.** To change places with a flower leaves an open hand where she stood. It holds a foe,
   but lords are too heavy. Now it slaps whoever is too heavy, if they attack through it, and a slap stops the attacks that a
   mighty blow stops. [slap.jpg](../shots/own-foxglove/slap.jpg)
3. **She was stiffer than the bellguard.** The hook of her hat never moved. Now it bobs after her.

[fight.mp4](../shots/own-foxglove/fight.mp4): 15 seconds with the Tollcrab, by the best bot. Her wounds are healed for the film.

**Lost or not**, by `npm run clear`, old and new drawing on the same 359 looks at two fights of the first part: foes lost as they wind
up 17% → 13% (60 looks), as they strike 29% → 14% (only 14 looks), of all 14% → 13%. She herself was lost in 3% both times:
what she gains is less around her that catches the eye, and a number shows that only faintly (4.3% → 3.9% of the picture).

**How often she beats each lord**, `npm run judge`, decent bot, 9 to 12 fights each. One of these can be off by 30 points.

| lord | won | seconds | what the slap catches |
| --- | --- | --- | --- |
| Tollcrab | 44% → 58% | 24 → 21 | all but the drop |
| Huffkin and Treble | 11% → 42% | 55 → 35 | all |
| Eiderdowager | 22% → 42% | 41 → 32 | tuck, honk, hem, pillows, leak; not seen: swoop, quills, moult |
| Tallboyar | 33% → 33% | 57 → 51 | **nothing, in two fights** |
| Hundredwight | 11% → 22% | 121 → 67 | ounces, whirl, heave, leap |
| Bridegone | 56% → 56% | 41 → 35 | feet, boots |
| Stenotaph | 0% → 33% | 68 → 81 | stamp, cross, blots, rule; not seen: clapper, bellows, quilt |
| Nobody | 56% → 67% | 60 → 48 | not counted |

Part of it is a better bot: it now leaves a flower on purpose. With the slap switched off it won 33% at the Tollcrab and the Eiderdowager.
What hurts her most still: the stamp (1.7 hits a fight), Nobody's slap (1.3), the sleeve of the Tallboyar (1.2; the bellguard 0.8).

**Shared files changed:** `src/draw/heroes/figure.ts` (a hat can have a `tip`; a commit of its own). Not in commits of their own:
her rows in `src/draw/glass/lights.ts`, and her tricks in `test/bot/bot.ts`, `knacks.ts` and `plan.ts`.

**For a person to judge:** is a resting flower still pretty, and found at a glance? Is the slap felt as hers, and strong enough (half a
large light)? Does its sound fit? Does one find out about it, as nothing in the game tells of it?

**Proposed, not done:** her flower should answer the sleeve of the Tallboyar; `isAnswered` in `tallboyar.ts` asks only where the hero is.
Her push moves no lord: it could push herself away instead, but that changes movement. **Left:** the slap against Nobody; runs as a whole
(`npm run balance`), not measured again.

**For AGENTS.md:** to compare two drawings, put the old `src/draw/` on today's rules; else the bots play another fight.
