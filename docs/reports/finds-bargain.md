# Finds that are a bargain

Branch `claude/finds-bargain`. Four new finds: each gives much, and says plainly what it costs. Two of them play with gold.

![The coins fly as a hit is paid for](../shots/finds-bargain/thumb.jpg)
![What a wound costs, and the purse comes down](../shots/finds-bargain/savings.jpg)
![The parcel bursts, and the hero is in the air](../shots/finds-bargain/parcel.jpg)
![On the cards](../shots/finds-bargain/cards.jpg)

| Find ([clip of the purse](../shots/finds-bargain/savings.mp4)) | It gives                                    | It costs                                                 | Playing around it                              |
| -------------------------- | ------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------- |
| The Shopkeeper's Thumb     | Every hit is a crit                         | 1 gold and 1% of what is carried, per swing that hits    | Spend it before the hunter smells it, or go home |
| An Uncle's Savings         | Swings slam your purse on enemies           | A wound spills a third of your gold over the floor       | More gold, more force. Fetch it in the fight   |
| The Leaky Hot-Water Bottle | Hits heal you: 3%, once in 0.8 s            | 1.3 s of a fight without a hit, and health leaks to 30%  | Stay on them. A wound stops the healing for 1.5 s |
| The Parcel Nobody Sent     | Every 5.5 s of a fight a wave hits all near | It hits you too (14%), unless you are in the air         | It glows red and ticks three times: jump       |

**To see them:** `npm run film bargain`, or `/?debug&seed=5` with any hero, and in the console `game.screen.run.gold = 400` and
`game.screen.run.finds.has.push("unclesSavings")`. The others are `shopkeepersThumb`, `leakyBottle` and `tickingParcel`.

**What I chose**

- The purse doesn't slow you: rooms and the hunter are measured by how fast heroes run. It is heavy to lose instead.
- The parcel never fells you. Its clock and the leak count only with somebody awake near. Its first burst comes after 3 seconds.
- Three pairs are told on the cards. With the cushion or the table for one, one _wants_ to be hit by the parcel.

**The five weakest things, all mended:** the coins of the thumb were hidden by the number; the wave looked like spikes; the leak was
hardly seen; bottle and parcel were behind wide heroes; and with all finds at once the bottle made the hero immortal.

**What is weak**

- The numbers are worked out, not measured with `npm run balance`. The bottle may be too good against a lord (`GIVES` in
  `leakyBottle.ts`), and the thumb too dear in the first part (`PART` in `shopkeepersThumb.ts`).
- Behind the grandmother one sees only half of the bottle, as both are pink.
- `stenotaphBot.test.ts` is near its limit of 60 s of a processor: it took 65 once, beside other tests, and passes alone.
- Nobody has listened to the sounds yet: only tests have played them.

`test/tester/watch.ts` now counts health that a find takes: it is told as a negative `value` of the "find" event.

**For AGENTS.md:** "**A find:** `src/sim/finds/`, `src/draw/finds/`, a scene in `src/draw/finds/scenes.ts` and a voice in
`src/sound/finds.ts`. What costs something by the clock asks `isFighting` in `fight.ts` first."
