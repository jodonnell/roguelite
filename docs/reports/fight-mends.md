# Fight mends 2: no more chasing, and no trap hurts twice

Only bots have played this: nobody has felt it. See `docs/shots/fight-mends/5-phew.jpg` and `clip-phew.mp4`.

- **Whoever keeps away runs out of breath.** Foes that hover, hang or run from a hero who goes after them say "phew!" after two
  seconds of it in all, and flop to the floor for two and a half, where blows count twice. Each time it comes sooner. Who only waits
  tires nobody. It is one rule for all foes and champions (`src/sim/foes/outOfBreath.ts`), with a test that has each hero go after
  each of them. Seconds out of reach, of the hero who had it worst, by hands that only run there, jump and strike:

  | foe | before | now | | champion | before | now |
  | --- | --- | --- | --- | --- | --- | --- |
  | Skylurk | 14 | 2 | | Dandelord | 58 | 6 |
  | Sockdolager | 7 | 2.5 | | Dingle | 58 | 9 |
  | Dingle | 5 | 2.5 | | Slipsmith | 22 | 3.5 |

  Now no common foe is out of reach for 3 seconds on end or 6 in all. The Moonbob has no breath to lose: its swing is its attack, and
  it always comes back low and dizzy to where it hangs. Who runs after its crowned one is out of reach for 17 seconds of 60.
- **Duke Butterhands**, the crowned Slipsmith, slid over a screen and lay dazed at the far wall until one got there. Now a slide that
  misses ends on its back near the hero.
- **Caught once is hurt once.** Once a trap, a piece of furniture or spikes have hurt a hero, nothing of the kind does for 2.7 seconds,
  and no trap hurts twice in one strike. That is time to get out. Foes don't wait for it. Before, the lens, the yawn, the
  snore and the blot hit again on the way out, and so did the spikes of Spike Well, Toadstools and Two Minds. `caughtOnce.test.ts`
  goes through all traps and all spikes, and has furniture hit twice. The Hot Oven fills its room: the way out there is a shade, with nearly 4 seconds to get to one.
- **Shared:** `stepFoes.ts`, `foe.ts`, `hurt.ts`, `hero.ts`, `stepTraps.ts`, `trap.ts`, `events.ts`.
- **Weak:** in 135 halls a bot lost 0.48 lives in each instead of 0.51, and wasn't hit in 27% instead of 29%: as hard as before.
  Champions take the foxglove and the grandmother up to a minute by plain striking: that is their weak blow, not the chase. Four (Moonbob,
  Dingle, Dandelord, Omnibus) are still out of reach for over 6 seconds of that, but for less than a third of it. One can now run through a trap or over spikes
  right after a hit: see whether that feels like a trick.
- **For AGENTS.md:** a foe that hovers or runs gets tired by itself. One that swings on something and comes back says `hangs: true`.

# Fight mends: what a player who lives for fights found

Only bots have played this: nobody has felt any of it. Pictures and a clip: `docs/shots/fight-mends/`.

## What is different
- **Nobody bounces a lord to death any more.** After three bounces it has had enough ("enough!", and a crossed-out boot beside it).
  It shakes off who comes down then, which hurts neither, until the hero has stood. Hands that only bounce won 67% at the Tollcrab,
  85% at Huffkin and Dame Treble and 48% at the last lord. Now 0% at all eight, and a bot that fights well wins as often as before.
- **Champions have the same rule.** 11 of 15 mostly fell to bouncing alone, in 5 to 11 seconds. Now that does about as well as only
  striking, but the Slipsmith, Leaflet and Buttress still mostly fall to it: they have little health. The hunter never did.
- **The Helping Hand** passes behind foes and heroes, and hides no warning.
- **A guard gives way.** A Hatboa held off who only strikes for ever, a Pewter too where it has no room to tumble. Now a third blow
  on a guard breaks it: "open!", and the foe lies stunned for two seconds, where each blow counts three times. The first blows say
  "from behind!" or "from above!". Each hero gets through each guard in under 10 seconds by only striking, most in 2 to 4. Only the
  grandmother in a tiny room needs 10.7 at a Buttress, as she hits it from behind with the weak edge of her blade.
- **More foes do their own thing before they fall.** In 135 halls, those that never struck went from 48% to 45%. One by one:
  Crumbailiff 78 to 11% (only 9 met), Puddlewick 80 to 25%, Buttress 57 to 44%, Overdue 79 to 53%, Candleback 60 to 57%.
  So the first two are mended, the Buttress and the Overdue are only better, and the Candleback is hardly that.

## What was done for that, and whom else it would fit
- *It falls in a way that is its attack:* Puddlewick spatters, Crumbailiff drops its pin. Works best. Would fit Lumbago, Skylurk, Rubric.
- *Its first attack is not stopped by a blow, and the first blow brings it on:* Buttress and Overdue. The Candleback had it
  too (45%), but most heroes live by breaking off a charge, as 9 tests said. It now only whirls round at who hits it from behind.
- *It hardly waits for its first:* tried with the Gavelkind and the Slipsmith. No better, so both are as they were.

## Changes to what others share
`foe.ts`, `stepFoes.ts`, `hurt.ts` (`lastAct`, `isEager`, `strikes`, `clangs`), `strike.ts`, `hits.ts`, `stepShots.ts`, `events.ts`,
`src/draw/view.ts` (a layer for the hand), `signs.ts`, the worker of the bots, and `npm run halls`, which measures the above.

## What is weak, and what is left
- A pin or wax can hit after "Cleared", if the last foe lets go of it. Try whether that is a joke or a nuisance.
- The bot lost 0.51 lives per hall instead of 0.49: about as hard. `main` changed in between, so small differences mean nothing.
- Of the next three only the Overdue got better. Dandelord, Gavelkind, Fortywink, Skylurk and Lumbago still mostly fall first.
- By only striking, Skylurk holds off the foxglove and the grandmother for over 20 seconds: it has no guard, but hangs out of reach.

## For AGENTS.md
- **A foe:** `lastAct` is what it lets go of if it falls before it struck, `isEager` keeps blows from stopping its first attack.
  A guard gives way by itself (`giveWay.ts`). `npm run halls` tells how many fall without having struck.
- **A lord** gets the rule about bounces by itself, and `oneThing.test.ts` tries each with hands that do only one thing.
