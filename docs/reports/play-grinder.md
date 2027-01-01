# Twenty heirs of a player who loves to buy

**How it was played:** 12 families of up to 20 heirs, 217 heirs, at 9fa0597b. Bots of middling skill fought, and bought by three tastes: tricks first, numbers first, or anything. Nine families got to heir 20; I cut three short. I looked at the hen's pages in the built game, with saves of these families. **Nobody has felt any of this:** what "isn't felt" below is measured in fights, by time and health lost.

**1. The hunter empties the page just when one starts to buy.** For heirs 3 to 6, 15 of 48 visits to the hen had no feather that could be paid, in 9 of 12 families. Before 10 of those 15 the hunter had felled the heir, and then nothing gets home, of 184 to 706 gold carried. It felled 11 of 60 heirs from 2 to 6, and 2 of 83 after the 12th. Seed 210358: heirs 3, 4 and 5 stand there with 21, 38 and 54 gold, and the cheapest feather costs 74. This is where I would stop first: a run without a purchase is a run for nothing. **Mend:** let a quarter get home from the hunter too, as from any other fall (`heapsOf` in `src/sim/heaps.ts`).
![Heirs 3, 4 and 5 of one family, with nothing they can buy](../shots/play-grinder/nothing.jpg)

**2. Buying is punished.** Each kind of upgrade owned makes all others 5% dearer. The 12 families paid 454,744 gold for what costs about 273,000 without that: 40% of all gold went there. Who buys a bit of everything loses most (47%), who buys few kinds loses least (33%). Heroes are hit too: the Angler costs 3300, and the one family that hatched them paid 7920. Seed 210358, heir 20: Second Helpings at "2.0 times the price, as you own 20". **Mend:** `DEARER` to 0 in `src/sim/legacy.ts`, and raise the bare price of what comes late instead. By how much is a guess: 1.3 to 1.7 times.
![Twice the price for owning 20](../shots/play-grinder/twice-the-price.jpg)

**3. Nimble Wrists do nothing for the Beekeeper.** With 0, 1, 2 and 3 steps her bees do the same 36.6 harm a second, and 24 rooms took 9.5 seconds each time. She never swings, and the feather only quickens swings. Three steps cost 1651 gold, and she is the cheapest hero to hatch (7 of 12 families did). To see it: hatch her, let her wait, and choose the feather. It says "Swing faster, and knock shots back" and shows a Bellguard. **Mend:** let it shorten the rest between her bees, or say on her page that it does nothing for her.
![Her page, with a Bellguard in the show](../shots/play-grinder/bee-wrists.jpg)

**4. The far feathers are never met.** A Pair of Wings, The Long Second and The Packed Trunk never opened in 217 heirs, as each waits for more steps of the one before. The Youngest and The Long Goodbye opened in 2 of 12 families, from heir 17 on, and nobody bought them. Yet one step of The Long Goodbye made rooms 3.5 seconds shorter (of 19.3), more than three steps of Nimble Wrists. Meanwhile more than a third of what heirs from the 15th on bought was plain numbers (81 of 218). **Mend:** open each after one step of the one before (`needs` in their files).
![Gold for it, but still in the dark](../shots/play-grinder/far-feathers.jpg)

**5. Three purchases aren't felt.** In 72 rooms each, the third River Whetstone and the first steps of The Heavier Handle and Nimble Wrists made no fight clearly shorter; the Whetstone saved no health either, the other two at most a little. The Whetstone is the worst: 525 gold or more for damage 9.8 to 10.8, when the Handle beside it is cheaper and gives twice that. Seed 105629, heir 7. **Mend:** the third Whetstone at a bare price of about 150 instead of 375.
![Third Whetstone and first Handle, same family](../shots/play-grinder/third-whetstone.jpg)

**Your questions.** *Nothing to buy:* after runs 2 to 5; from heir 7 on it is rare. *Never bought:* the five in 4, Thunder Hooves, One More Spoonful and One More Stroke; once or twice: Falling Piano, Helping Hand, Second Wind, Firm Handshake. *When I would stop:* at heirs 3 to 6 because of 1, or (a guess) at about heir 15, when a run takes 17 minutes and buys 3 or 4 small steps.

**The best moment:** in the family of seed 900, heir 18 came home with 11,520 gold, and heir 19 lit ten feathers in one visit. The three heirs before had bought two feathers between them, so that one page was what the whole grind had promised.

**Left out:** Dog's Ear, One More Button, Petticoat, Penny and the purses, as `claude/grind-tree` already changes them. It leaves all five points above alone, as far as I read it.
**For AGENTS.md:** under "An upgrade", add: "Try it with every hero: not all of them swing." `docs/reports/tree.md` says 3% where the code has 5%.
