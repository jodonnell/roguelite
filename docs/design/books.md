# What the books on game design would ask of this game

**In a hurry?** The books mostly agree: fun is learning something, where a mistake costs little. Asked that way, this game says:

1. **The best it has is what they ask for:** win a fight, and a dark room gets its color back. Keep that above all.
2. **Then comes a chore.** Bots spend as long in rooms they have won as in fights, for a fifth of the gold. Let the last blow empty the room.
3. **A fall tells a joke, but not what to do next time.** The windows that teach so well stop after the first castle. Let them go on.
4. **One goes home best just before the best fight.** Whoever falls to a lord should bring home more than whoever falls to a candle.
5. **What you love second eats what you love first:** the more toughness a family buys, the less a fight asks. Sell less of it.
6. **Take away** the clock for being quick. And add nothing.

If only one: the second. **Nobody has felt any of this;** only bots played. I know the books only from excerpts and from what others tell of them (see the end).

## Ten questions, and what I saw

![The windows that teach, and a hall that gets its color back](../shots/design-books/windows-and-color.jpg)

**1. What does one learn from run to run, and when is nothing left?** _(Koster: a game is fun until one knows its pattern.)_
The first castle teaches splendidly: a window shows a move, and turns gold once one has done it. Then each heir can meet one new foe, until heir 10 knows all twelve of the first part. A decent
family first beats its lord with heir 8, so both end together. That is good. But a beginner who is stuck there longer gets nothing new to learn.

**2. Does one get better, or only richer?** _(Juul: one may win by skill, by luck or by work, and each makes losing feel different.)_
Both, and skill counts for more. In the first part, with no gold spent at all, a bot that plays like a beginner got to the lord in 3 of 27 runs, a decent one in 9 of 27, and an expert in 14 of 18. With 10,000 gold spent, the beginner got there
in 13 of 27. So gold can stand in for skill, but only halfway. That is a healthy answer, and worth keeping when prices change.

**3. What does one do every ten seconds, and is it good by itself?** _(Griesemer: half a minute of fun, each time with other foes in another place.)_
Strike, get out of the way, use the knack. In ten seconds near a foe, the bot of the beekeeper strikes 26 times and dashes 3 times. The grandmother steps back 17 times. The angler uses the knack 28 times,
the miller 6. So they are different games for the hands. Whether each is good by itself, only hands can say.

**4. And in between?** _(Flow, being lost in what one does, needs a goal at every moment.)_
The weakest answer. In 24 runs of bots, 40% of the time had foes in the room, and **43% went by in rooms already won: 20 to 24 seconds each time**, for 18% of the gold. Below, 19 seconds brought 15 coins.
Bots search more stubbornly than you and get lost, so halve it if you like. A rest after a fight is good, but this is work.

![The last foe falls; five and ten seconds later the hero still looks for jars; and at last the next fight](../shots/design-books/after-the-last-foe.jpg)

**5. Does a fall teach anything?** _(Juul: players like a game better if a loss is their own fault.)_
Oda, the second heir of seed 5, came into a hall with seven foes and 36 health, and was gone within seconds. The page says "A Puddlewick dripped on Oda, who was not waxproof." I smiled. But what should she have done? Of lords,
somebody in the castle tells that. Of the foes who fell nearly everybody, nobody does.

![Oda in her last seconds, and what the page says of it](../shots/design-books/what-felled-oda.jpg)

**6. What does one care about when one falls?** _(Rigby and Ryan: we want to be good at something, to choose, and to belong.)_
Gold: the page has three sums of it. The foe who runs off with the dead heir's hat is the best answer, as it turns a loss into a person. What one also loses is one's hero: once all nine are at home, the one
just played is on offer again only half of the time (3000 draws), just as the hands have learned it.

**7. Where is a choice no choice?** _(Meier: where all take the same; Schell: offer a small safe prize and a large risky one.)_
The basket. Home keeps everything. A fall keeps a quarter, be it in the second room or before a lord at his last breath. So the clever thing is to leave before the best fight, and bots do: of heirs 4 to 6, 41%
went home first, and 27% stood before the lord (`balance.md`). The three heirs and the hen are real choices.

**8. Is anything paid that should be its own reward?** _(Hecker: paying for what is fun anyway may spoil it.)_
The clock: a flower beside the health loses its petals during a fight, and who is quick gets "Swift". It hurries the calm miller, so he and three others got more time. Bots had all of it in 75% of rooms, so it decides little.
And `play-beginner.md` (on `claude/play-beginner`) found no word on what the flower is.

**9. Does it get harder as one gets better?** _(Flow again: too easy is as bad as too hard.)_
It goes backwards. Families who have just got there beat the five lords in 18, 14, 25, 50 and 62% of fights (`balance.md`). By my sums a bellguard falls after 7 hits of a common foe at first, after 15 with
10,000 gold spent, and after 28 with 70,000, while his blows for a Candleback only go from 5 to 3. So **toughness** takes the danger away, more than strength. A magpie with 35,000 spent, though only in the first part, had
full health in 39 of 40 pictures.

![The hunter and eleven others, and nothing at stake](../shots/design-books/never-in-danger.jpg)

**10. What is it about, in one sentence, and what doesn't serve that?** _(Schell: everything should serve one idea.)_
**A family wins its castle back room by room, and whoever falls leaves the next one a little better off.** The color, the windows, the hen, the hats and the lords serve that. The clock, the search for jars and armor without end don't.

## Six proposals, the most worth it first

**1. The last blow empties the room.** _Takes away a chore. (Question 4)_

- **One would feel:** blow, color, and a rain of gold from every shelf, in one breath. Then: where next?
- **In two hours:** as the last foe falls, the plain jars of the room break by themselves, outward from the hero, and the gold flies over. Chests and secrets stay.
- **It works if** bots spend under 10 seconds in a won room, for the same gold, and you don't miss the jars.
- **Against it:** breaking jars is a small joy, and who looks for jars finds secrets. During a fight one still can.

**2. The castle goes on teaching.** _(Question 5, and Hayashida: show it, let one try it, then turn it around)_

- **One would feel:** "So _that_ is how!", right after the worst moment.
- **In two hours:** in the next heir's first room hangs one of the windows that there are. In it a hero answers the foe that felled the last heir. Begin with three foes and the bellguard. A `Lesson` in `src/draw/lessons/` can already wait for its moment (`comes`).
- **It works if** you can say after a fall what you will do next time, and your replays show that the same foe fells you less often. Bots can't tell: they know it all from the start.
- **Against it:** nine heroes times all foes is much work, so only the commonest get one. And some like to find out alone.

**3. Falling to a lord is worth it.** _(Question 7)_

- **One would feel:** "I might as well try him", and not "I had better go home".
- **In two hours:** who falls in a lord's hall brings home half, and his door says so: "If you fall here, half of it gets home." `heapsOf` in `src/sim/heaps.ts`.
- **It works if** clearly more than 27% of heirs 4 to 6 stand before the lord, and he still first falls to heir 6 to 12. The bots must learn of it first.
- **Against it:** families get richer, and the basket loses some of its pull. That is the point, but it may be too much.

**4. Stay with the hero that you are learning.** _(Questions 1 and 6)_

- **One would feel:** better with _her_, and not only richer.
- **In two hours:** the first of the three heirs is always of the last one's hero, with a new name and quirk. So it is already until two heirs have met a lord: `LEARNING` in `src/sim/heirs.ts`.
- **It works if** your replays show that you sometimes stay and sometimes change. If you always stay, it has failed.
- **Against it:** one may miss eight heroes. I would do it still: how different they are only shows once one of them is in the hands.

**5. Take the clock away.** _Takes something away. (Question 8)_

- **One would feel:** a calmer corner of the screen, and a fight that is about the foe.
- **In two hours:** no flower, no "Swift", no "In good time". Their gold goes into "Cleared".
- **It works if** you don't ask where it went, and `npm run balance gold` stays about the same.
- **Against it:** it may make a good player bolder, which is a real use. If you look at it in a fight and like it, keep it.

**6. Stop selling toughness so far out.** _Takes something away, and here I gently disagree with you. (Questions 2 and 9)_

- **One would feel:** that a hit still matters to heir 20.
- **In two hours:** Thick Porridge and The Quilted Vest stay, as they help whoever struggles. The Iron Petticoat, One More Button and One More Spoonful go, and The Second Breakfast has three steps, not six.
- **It works if** strong families in `npm run balance deep` still win, but come to the lord with less health, and no fight gets longer.
- **Against it:** you love the grind and its many steps, and a growing number is a joy. But you also want fights that are hard by what happens in them, and armor without end can't give you both. Let the steps be gold, luck or reach.
  `claude/grind-tree` has just dropped the Button, and made the Spoonful larger. That last step goes the other way, so choose one.

**What I wouldn't do:** add anything. Twelve new things open for the second heir alone.

## Where this comes from

**I read no book here, and no article whole:** this computer's network refuses the pages. I had what a search tool tells of them, with short excerpts. "Memory" means that I also lean on my training, unchecked. Nothing above quotes them.

- Raph Koster, _A Theory of Fun_: excerpts of [a report on his talk](https://www.gamedeveloper.com/design/postcard-from-gdc-2005-serious-games-summit-keynote---raph-koster---a-theory-of-fun) and [ten years later](https://www.raphkoster.com/?p=4287); memory.
- Jesper Juul, _The Art of Failure_: excerpts of his essay [Fear of Failing?](https://jesperjuul.net/text/fearoffailing/) and of [a review](https://digitalcommons.odu.edu/reconstruction/vol14/iss1/11).
- Jesse Schell, _The Art of Game Design_: excerpts on [one lens](https://gamefroot-developer.gitbooks.io/jesse-schell-the-art-of-game-design-lenses-1-to-1/content/032.html) and readers' notes; memory.
- Sid Meier, _Interesting Decisions_: excerpts of [a report on the talk](https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions); memory.
- Jaime Griesemer: excerpts of [an interview](https://www.engadget.com/2011-07-14-half-minute-halo-an-interview-with-jaime-griesemer.html).
- Mihaly Csikszentmihalyi, _Flow_: excerpts of [a paper that applies it to games](https://ntnu.no/wiki/download/attachments/112986425/GameFlow.pdf?api=v2); memory.
- Chris Hecker, [Achievements Considered Harmful?](https://www.chrishecker.com/Achievements_Considered_Harmful%3F): excerpts. He asks for more study, and so is less sure than I sound.
- Rigby and Ryan on [why we play](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf): excerpts; memory. Koichi Hayashida: excerpts of [a report](https://www.mcvuk.com/development/video-nintendos-level-design-secrets-in-four-steps).
- Looked up and not used: Swink on [feel](https://www.gamedeveloper.com/design/principles-of-virtual-sensation), Salen and Zimmerman, [MDA](https://users.cs.northwestern.edu/%7Ehunicke/MDA.pdf), [Sirlin](https://www.sirlin.net/ptw), Chen, Cook, Yu, Costikyan, Birkhead.

**How I played:** seed 5 in the real page, from the title on: Barnaby came home, Oda fell, Zebedee came home. Then a rich family from seed 7, made up for this. I looked at about 70 pictures. Without pictures, 24 runs for question 4, two for each hero for
question 3 (so those are rough), and 153 for question 2. No run of mine got beyond the first part.
