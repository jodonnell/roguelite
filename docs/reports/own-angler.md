# The angler: what is on top of the boat matters

Only bots have played this. **Nobody has felt it, and nobody has heard the new sounds.**
Shots are in `docs/shots/own-angler/`: `looks.jpg` and `whistle.jpg` (before and after), `throws.jpg`, `tap.jpg`, and `fight.mp4`, 15 seconds
with the Tollcrab (wounds are healed for the film). `npm run film boat-` films it against each lord.

**The three weakest things, worst first, and what was done**
1. **There was no choice of a load.** The bot had nothing on the boat 70% of the time, and two things or more in 2%. Now a **tap** of the
   spell key changes what bites next, which leaps out of the water to show itself. With two or more on the boat a tap turns them. Holding still fishes.
   The pike goes through all and eats shots, the boot kicks a broad foe three times, the helmet stops what a mighty blow stops.
2. **What was hit on the boat was just gone.** Now it flies at who did that. A pike on top eats one shot and stays, a helmet takes one blow and stays.
3. **The crew bit softly, and all alike.** Now the pike snaps far, the boot kicks, the helmet butts through guards. All of it takes about 40% more by
   the numbers in the file; I didn't measure fights with the whistle. It has a new emblem. The other two emblems are as they were.

Also: larger eyes, a calmer beard and coat, a lantern that swings, a pose for each throw, and the top thing is largest and has a gold ring in the gauge.
A throw now also aims at a lord whose body one stands in.

**How often a decent bot wins.** "Before" and "bot" are 12 fights with each lord, the others 24. One lord can be off by 20 points or more.
| | Tollcrab | the pair | Eiderdowager | Tallboyar | Hundredwight | Bridegone | Stenotaph | Nobody | all |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before | 33% | 50% | 17% | 83% | 67% | 42% | 92% | 25% | 51% |
| bot learned, old rules | 42% | 92% | 25% | 83% | 83% | 67% | 100% | 58% | 69% |
| after, without the tap | 46% | 75% | 25% | 79% | 63% | 83% | 92% | 46% | 64% |
| after | 54% | 83% | 46% | 75% | 75% | 71% | 92% | 42% | 67% |

- **The gain is the bot's, not that of the new rules.** It learned to fish and to value a load. The rules left the angler about as strong as it was.
- **Whether the choice matters is still not shown:** 67% with the tap and 64% without is chance. The first try at it even lost fights, as a tap
  stopped the angler and the bot misjudged the pike. Now who taps runs on. The bot only guesses what each thing is worth, so a person may do better.
- Numbers of the angler that I changed: the boot takes 2.2 blows a kick instead of 2.4, the pike 3.5 instead of 3.1.

**For a person to judge:** does one find the tap, and use it in a fight? Is it a nuisance that fishing brakes 8 steps later than before? Does one
see what is on top in time? Is it clear why a pike or a helmet stays once? Are the throws told apart?

**Shared files changed.** Commits of their own: `src/sim/hits.ts` (a blow of a knack can say that it `flies`) and `scripts/film/doorward.ts`
(`fightsOf` films any hero). Along with others: `test/bot/` (`mind.ts`, `plan.ts`, `bot.ts`), and the whistle's own sound in `src/sound/finds.ts`.

**Left:** I did not try each attack of each lord one by one, so I can't promise an answer to all. Still hurt most by Nobody's slap (1.3 hits a fight) and the
crab's pounces (1.0). The bot still seldom stacks two things. Whole runs (`npm run balance`) and the three finds were not measured again.
**For AGENTS.md,** under "A knack": "Count in a few fights how often a bot uses each part of it, before you judge by wins."
