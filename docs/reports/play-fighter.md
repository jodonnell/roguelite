# Play-fighter

Bots played 9fa0597b, and I looked at films of it. **Nobody has felt any of this.** "Decent" is the bot that dodges. The most worth it is first.

## 1. Three lords fall to one trick: bounce on them

Hands that only jump on a lord and plunge, never dodge, and see a quarter second late, won with one life, of 108 fights each: 68 against the
Tollcrab, 92 against Huffkin and Dame Treble (34 unhurt), and 98 against Nobody (86 unhurt, in 20 s). Hands that only strike won 0, 0 and 24.
Against the other five lords bouncing won 13 of 540. Every hero can do it but the foxglove.

- **See it:** organ loft, bellguard, family of 3500, seed 8919, one life: [Huffkin falls after 50 s, and the health still says 86 of 86](../shots/play-fighter/bouncing.jpg).
- **Why it matters:** the best answer is the dullest, and is found by accident. Whoever has it never learns the fight.
- **Smallest mend:** what the Eiderdowager has: after three bounces a lord can't be bounced on until the hero has stood. Tried in a copy, 54 fights each: Tollcrab 35 wins to 1, the pair 47 to 1, Nobody 49 to 35, who needs more. It costs honest play nothing that I could see: the decent bot wins 9 of 18 and 3 of 18 with it, and 9 of 18 and 2 of 18 now (not tried at Nobody).

## 2. The Helping Hand hides the fight that it helps in

- **See it:** two stairs, doorward, family of 14000, seed 8919, step 408: [now, and with the arm behind](../shots/play-fighter/helping-hand.jpg). It was in 3 of 10 films of halls, and at the Stenotaph.
- **How often:** with all three levels it was out 40% of the time in 51 halls. For 102 of 1080 s it lay over the hero, and 25 warnings began under it (measured roughly).
- **Why it matters:** the fight is what this player loves most, and a thing they saved up for covers it.
- **Smallest mend:** draw it behind foes and heroes, as on the right: two small changes, in `view.ts` and `helpingHand.ts`.

## 3. Half of the foes fall without having struck once

- **How often:** decent bot, 174 halls of real castles, all five parts: 53% of 1912 foes never struck, 28% never even began, and 43% of the halls cost no hit. Of the common kinds the worst are crumbailiff (87%), puddlewick (80%) and buttress (73%, though it is seen for 5 s); the leaflet is best (34%).
- **See it:** ironing day, beekeeper, family of 7000, seed 8919: [empty after four seconds](../shots/play-fighter/hall.jpg).
- **Why it matters:** here one fight is like the next. Foes differ by their attacks, and those aren't seen.
- **Smallest mend: I don't know it.** Four tries in a copy, on 26 to 61 halls each, changed almost nothing: a blow no longer cuts off a wind-up, or no longer starts the waiting anew; no more taking turns; a first wait half as long. I'd begin with the three worst, one by one.

## 4. In halls the beekeeper is the best answer

- **How often:** in 23 of those halls she lost 0.08 of a life each, the others 0.35 (the doorward 0.66), and took 17 s, the others 25. 80% of her foes never struck. The picture of 3 is hers.
- **Why it matters:** heroes should feel different, but here hers is the fight with the least in it. `balance.md` has her even over whole runs, so only the halls are meant.
- **Smallest mend (a guess, not tried):** let her bees, which strike from afar, stun a foe less, so that it still gets to her. Hands of people may be worse at her than the bot.

**The best moment:** the Eiderdowager, when the window behind her lights up and her next flight is drawn across it as one big red wave ([warhorse, seed 8919](../shots/play-fighter/best.jpg)). One sees at a glance where to be, and it is beautiful.

**For AGENTS.md:** under "A foe", say that a lord has to be tried with hands that do one thing only, bouncing too: the test with random keys doesn't find it.
**Left:** no pictures of Nobody (the film hangs there). At Hundredwight, Bridegone and Tallboyar one hit took half to two thirds of the health; seen once each, not counted.
