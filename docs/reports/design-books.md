# What the books on game design say about this game

The thinking is in [`docs/design/books.md`](../design/books.md): ten questions, six proposals, and the sources. This branch holds only docs and four pictures. Nothing in the game was changed.

**The shortest version:** the fights and the color that comes back are what the books ask for. Weakest is the time after a fight, and that a fall doesn't say what to do next time.
Three of the six proposals take something away: picking up jars in won rooms, the clock for being quick, and the far end of the toughness for sale.

**To decide, and only you can:**

- Proposal 6 (less toughness for sale) goes against the many steps that you like, and against a part of `claude/grind-tree`, which has just made One More Spoonful larger.
- Proposal 3 (half the gold for who falls to a lord) gives up some of what was decided for the ways home.

## How sure it is

- **Nobody has felt any of this.** All numbers are from bots, most from few runs in the first part. Bots search for jars more stubbornly than people, so the long time in won rooms may be half as long for you. Your replays can tell: `npm run replay`.
- **I read no book and no article whole.** The network of this VM refuses their pages, so I had excerpts that a search tool hands over. The list says for each what I had, and where I lean on memory.
- My scripts aren't in the branch. They counted steps in which the room had foes, and steps in the same room after the last one, with the bots of `test/bot/` and 1000 gold spent.

## Left over

- Read the free articles themselves, above all Juul's "Fear of Failing?" and Hecker's page, once a VM may open them: `jesperjuul.net`, `chrishecker.com`, `gamedeveloper.com`, `raphkoster.com`.
- Measure the time in won rooms in parts two to five.
- See a strong family in the fifth part, where it belongs. I only saw one in the first.

## For AGENTS.md

- Under "Adding to the game": "Before adding, ask what it takes the place of. The game is about this: a family wins its castle back room by room, and whoever falls leaves the next one a little better off."
- Under "Tests" or "Code": "`docs/design/books.md` has ten questions to ask of anything new, as `bosses.md` has for lords."
