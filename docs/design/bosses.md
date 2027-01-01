# What makes a boss of this game a good one

A boss is an exam that is fun to sit. The castle has taught jumping, plunging, hitting things back and reading a wind-up. The boss asks for
that, in a way that only it can. Hard is good, if one knows why one fell. Long is never good by itself.

`npm run judge` has bots fight, and answers what is marked **J**. The rest is answered by playing. The aims are ours, and can be argued with.

## The questions

1. **What does it test that the castle has taught?** Name the one skill. If it is "dodging", it isn't a boss yet. If nobody could have
   learned it before the door, the first half minute has to teach it, where a mistake costs little. _(Birkhead; Keren)_
2. **Can its idea be said in one short sentence, with a verb for the hero?** "Come down hard in the free pan." "Get one to hit the other."
   It has to show by itself in the first 20 seconds, without a word.
3. **Is there something to do in each second, or only something to wait for?** **J: longest shut** is the longest time in which no blow
   would have counted. Aim: under 2 seconds. Walking to a place counts as doing, if it is the hero who chooses the place.
4. **Can one hit back within a few seconds, always?** **J: longest dry** is the longest time in which the lord lost less than a fiftieth
   of its health. Aim: under 5 seconds for a decent player. This is what a slog feels like from inside.
5. **How many of its attacks have an answer that hurts it?** Aim: more than half. An attack that can only be dodged is a pause with danger in it.
6. **What does the hero do differently in the second half?** Not "the same, but faster". Each phase needs a new verb, or takes an old one
   away. What is new comes alone first, and then together with what is known. The hardest moment lies at about two thirds: after that, one
   should feel that one is winning. _(Keren)_
7. **Is every attack seen and heard before it hits, and is it clear where it will hit?** Wind-up, strike, rest. If several come at
   once, each has to be the easier to read. If the lord is out of sight, the place that will be hit has to warn. _(Enemy Attacks and Telegraphing; the maneuvers of Double Fine)_
8. **Does standing far away win?** **J: far.** A bot that keeps five cells away and does what it can from there. Aim: at most a third as
   many wins as somebody who dares, for every hero. Far away has to be a place to breathe, and not one to live in.
9. **Can each of the nine heroes answer each attack?** **J: heroes.** The slowest has to get away, the one with the shortest arm has to
   get at it, and nobody has an answer that is good against everything.
10. **How long is it for somebody who plays well?** **J: seconds.** Aim: 35 to 60, and up to 80 for the last. A good player should be done
    sooner than a careful one: daring has to pay.
11. **Does hammering on the keys win?** `npm run balance bosses` plays "mashing" too. Aim: hardly ever.
12. **Does the room take part?** Take the lord out of its hall and put it into a box: if the fight is the same, the hall is wallpaper. _("3 Elements")_
13. **Does one know why one fell?** Ask after a lost fight: "what hit you, and what will you do next time?" No answer means that it is unfair,
    however weak the blow was.
14. **What is it like the tenth time?** The entrance can be skipped or used, the order isn't always the same, and there is still something to do better.
15. **Does one see how far one has come, without the bar?** Something of the lord breaks, falls off or stays open with each phase. And the last blow
    has a moment of its own. _(Stout; Birkhead)_

## What to do about a bad answer

- **A slog** is mended by more chances and not by less health. Look at the longest wait first, and put an answer into it.
- **The right answer is followed by a wait?** Then the reward comes where the hero can't get at it. Bring one of them to the other.
- **Nearly right did nothing?** That teaches nobody. Let half an answer do half as much, and be seen.
- **Too easy** is seldom too weak. Mostly there is one place or one move that answers everything. Take that away, and leave the numbers.
- **Too hard for one hero** is mostly one attack that he can't answer. Find that one, and leave the hero as he is.
- **Dull** means that the boss could do its dance without the hero. Let what it does depend on where the hero stands.
- **Won by luck?** What can't be foreseen can't be learned. Draw lots for the order, and not for what an attack does.
- **Leave a good one alone.** Each change costs what people had learned.
- **Nobody knows what to do?** Somebody's Husband gossips about each lord (`src/sim/folk/husband.ts`). When a lord changes, change what he says.

## A lord that runs away

- He keeps a **distance, and not a speed**: so many seconds of this hero's own running ahead. It shrinks for a stretch in which one hits, and grows for one in which
  one dodges. Never take back at once what somebody has just caught up.
- He slows down **for a reason that is seen**: he trips, turns round, climbs. Being let catch up is what people notice, and resent.
- He **fights back** as he runs, or one feels sorry for him.
- Run, stand, run. The stands are for the slow heroes, and for those who have others fight for them.
- A risky way that gets a blow in, and a safe one that only keeps up. Nothing on the way that makes one stop and search.
- A missed jump costs distance, and not the fight. At the end there is nowhere left to run, and he is caught.

## A lord that one climbs

- Say first **what a fall costs**: seconds, and never the whole climb. Others have given up such a fight because they couldn't say it.
- **Getting on is where most fail.** Make the first step the clearest thing of the hall, and put it where people jump by themselves.
- One look for all that can be stood on, and nothing else has it. What is seen holds.
- He **moves while one stands, and keeps still while one jumps**. But he must go on fighting, or he is only a wall.
- The footing warns, as his face is out of sight. Each shake has more than one answer, and waiting isn't the best.
- Show one part of him at a time, and all of him twice: as he wakes, and as he falls.

Under a minute there is room for **one trick and one twist**.

## Where this comes from

This VM can't open the pages. Another session read them, and its notes are in `docs/design/reading.md` on `claude/boss-reading`, with the addresses and
with what couldn't be opened. I have read those notes, and not the articles. What is used here, in our own words:

- Mike Birkhead, "The art of boss design": one trick that can be said in a sentence, no new keys, and hits that are seen on the body.
- Itay Keren, "Boss Up" (a shortened translation): foresight is mastery, mark the place that will be hit, teach and then test, and let it ease at the end.
- Mike Stout, "Boss Battle Design and Structure" and "Enemy Attacks and Telegraphing": a boss tests what is known, and the kill has its moment.
- Danielle Riendeau on a talk by Rebecca Vessal: warning, attack and recovery, put together anew for each phase.
- Josh Bycer, "3 Elements That Every Great Boss Fight Needs": the place belongs to the boss, and can be turned against it.
- Joel Couture's interview on a boss that was no longer climbed, and Guillem Álava Burgueño's thesis on giants as places: falls, and getting on.
- Michael Molinari on chases, Eduardo Jimenez and Dave Mark on rivals that keep their distance, Connor Cleary on momentum.

Where they disagree, we chose: Stout wants the peak just before the end, Keren and others earlier. No good article was found on a lord that flees in a game with
jumps, nor on warnings from one whose face isn't seen. Those points are guesses, and the first two such lords will show what they are worth. Questions without a
source are our own, and come from what the user said after fighting the Tollcrab and the pair.
