# Fight mends: what a player who lives for fights found

Only bots have played this: nobody has felt any of it. Pictures and a clip: `docs/shots/fight-mends/`.

## What is different

- **Nobody bounces a lord to death any more.** After three bounces it has had enough ("enough!", and a crossed-out boot beside it).
  It shakes off who comes down then, which hurts neither, until the hero has stood. Hands that only bounce won 67% at the Tollcrab,
  85% at Huffkin and Dame Treble and 48% at the last lord. Now 0% at all eight, and a bot that fights well wins as often as before.
- **Champions have the same rule.** 12 of 15 fell to bouncing alone in 5 to 15 seconds. Now that does about as well as only
  striking, but the Slipsmith, Leaflet and Buttress still mostly fall to it: they have little health. The hunter never did.
- **The Helping Hand** passes behind foes and heroes, and hides no warning.
- **A guard gives way.** A Hatboa held off who only strikes for ever, a Pewter too where it has no room to tumble. Now a third blow
  on a guard breaks it: "open!", and the foe lies stunned for two seconds, where each blow counts three times. The first blows say
  "from behind!" or "from above!". Each hero gets through each guard in under 10 seconds by only striking, most in 2 to 4. Only the
  grandmother in a tiny room needs 10.7 at a Buttress, as she hits it from behind with the weak edge of her blade.
- **More foes do their own thing before they fall.** In 135 halls, those that never struck went from 48% to 45%. One by one:
  Crumbailiff 78 to 11% (only 9 met), Puddlewick 80 to 25%, Buttress 57 to 44%, Overdue 79 to 53%, Candleback 60 to 57%.
  So the first two and the Overdue are mended, the Buttress half, and the Candleback hardly.

## What was done for that, and whom else it would fit

- *It falls in a way that is its attack:* Puddlewick spatters, Crumbailiff drops its pin. Works best. Would fit Lumbago, Skylurk, Rubric.
- *Its first attack is not stopped by a blow, and the first blow brings it on:* Buttress and Overdue. I had it for
  the Candleback too (45%), but that a blow breaks off a charge is what most heroes live by, and 9 tests said so. It now only
  whirls round at who hits it from behind. So this is for few.
- *It hardly waits for its first:* tried with the Gavelkind and the Slipsmith. No better, so both are as they were.

## Changes to what others share

`foe.ts`, `stepFoes.ts`, `hurt.ts` (`lastAct`, `isEager`, `strikes`, `clangs`), `strike.ts`, `hits.ts`, `stepShots.ts`, `events.ts`,
`src/draw/view.ts` (a layer for the hand), `signs.ts`, the worker of the bots, and `npm run halls`, which measures the above.

## What is weak, and what is left

- A pin or wax can hit after "Cleared", if the last foe lets go of it. Try whether that is a joke or a nuisance.
- The bot lost 0.51 lives per hall instead of 0.49, and wasn't hit in 29% of halls instead of 31%: about as hard as before.
  `main` changed in between too, so small differences mean nothing.
- Not done: a third of the next three. Candleback, Dandelord, Gavelkind, Fortywink, Skylurk and Lumbago still mostly fall before they strike.
- By only striking, Skylurk holds off the foxglove and the grandmother for over 20 seconds: it has no guard, but hangs out of reach.

## For AGENTS.md

- **A foe:** `lastAct` is what it lets go of if it falls before it struck, `isEager` keeps blows from stopping its first attack.
  A guard gives way by itself (`giveWay.ts`). `npm run halls` tells how many fall without having struck.
- **A lord** gets the rule about bounces by itself, and `oneThing.test.ts` tries each with hands that do only one thing.
