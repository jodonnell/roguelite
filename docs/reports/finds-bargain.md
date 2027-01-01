# Finds that are a bargain

Branch `claude/finds-bargain`. Four new finds: each gives much, and says plainly what it costs. Two of them play with gold.

![The coins fly as a hit is paid for](../shots/finds-bargain/thumb.jpg)
![The purse comes down, and what a wound costs](../shots/finds-bargain/savings.jpg)
![The parcel bursts, and the hero is in the air](../shots/finds-bargain/parcel.jpg)
![On the cards](../shots/finds-bargain/cards.jpg)

A clip of the purse: [savings.mp4](../shots/finds-bargain/savings.mp4).

| Find                       | It gives                                       | It costs                                                      | Playing around it                                             |
| -------------------------- | ---------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| The Shopkeeper's Thumb     | Every hit is a crit                            | 1 gold and 1% of what is carried, for each swing that hits    | Spend it before the hunter smells it, or go home first        |
| An Uncle's Savings         | Your swings slam your purse on enemies         | A wound spills a third of your gold all over the floor        | The more is in it, the larger and harder. Fetch it in a fight |
| The Leaky Hot-Water Bottle | Every hit heals you (3%, once in 0.8 s)     | 1.3 s without a hit in a fight, and health leaks, down to 30% | Stay on them. A wound tears it open for 1.5 s                 |
| The Parcel Nobody Sent     | Every 5.5 s of a fight a wave hits all near    | It hits you too (14%), unless you are in the air              | It glows red and ticks three times first: jump                |

## How to see them

- `npm run film bargain` films all four in a real room, and `npm run sheets scenes tickingParcel` shows what a card plays.
- In the game: `/?debug&seed=5`, then in the console `game.screen.run.finds.has.push("unclesSavings")` and
  `game.screen.run.gold = 400`. Names: `shopkeepersThumb`, `unclesSavings`, `leakyBottle`, `tickingParcel`.

## What I chose

- **The purse doesn't slow you.** Every room and the hunter are measured by how fast heroes run. It is heavy to lose instead.
- **The price of the thumb grows with the purse,** so a rich heir feels it as well. It asks nothing while the eggshell crown is whole.
- **The parcel never fells you,** and its clock stands still without a fight. The first burst comes after 3 seconds of one.
- The leak and the clock count only with somebody awake near. Three pairs are told on the cards: the parcel with the cushion and with
  the table for one, where one _wants_ to be hit, and the thumb with the crown.

## The five weakest things, and what became of them

1. The coins of the thumb couldn't be seen behind the number. They fly over the head now, and the price is beside it.
2. The wave of the parcel looked like spikes. It curls over now.
3. The leak was hardly seen: larger drops, in a bow away from the hero.
4. Bottle and parcel were hidden behind wide heroes. They are larger and farther out.
5. With all finds at once the bottle made the hero immortal. So a wound stops its healing for a moment.

## What is weak

- **The numbers are not measured** with `npm run balance`, only worked out: the bottle may be too good against a lord who can be hit
  all the time (`GIVES` in `leakyBottle.ts`), and the thumb too dear in the first part (`PART` in `shopkeepersThumb.ts`).
- Behind the grandmother one still sees only half of the bottle, as both are pink.
- I heard none of the sounds: they are made like those of the others, and only tests have played them.

## What to change in AGENTS.md

- A find has no line of its own there: "**A find:** `src/sim/finds/`, `src/draw/finds/`, a scene in `src/draw/finds/scenes.ts` and a voice in
  `src/sound/finds.ts`. What costs something by the clock asks `isFighting` in `fight.ts` first."
