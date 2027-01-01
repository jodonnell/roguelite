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
   away. What is new comes alone first, and then together with what is known.
7. **Is every attack seen and heard before it hits, and is it clear where it will hit?** Wind-up, strike, rest. If several come at
   once, each has to be the easier to read. _(Enemy Attacks and Telegraphing; the maneuvers of Double Fine)_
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

## What to do about a bad answer

- **A slog** is mended by more chances and not by less health. Look at the longest wait first, and put an answer into it.
- **Too easy** is seldom too weak. Mostly there is one place or one move that answers everything. Take that away, and leave the numbers.
- **Too hard for one hero** is mostly one attack that he can't answer. Find that one, and leave the hero as he is.
- **Dull** means that the boss could do its dance without the hero. Let what it does depend on where the hero stands.
- **Leave a good one alone.** Each change costs what people had learned.
- **Nobody knows what to do?** Somebody's Husband gossips about each lord (`src/sim/folk/husband.ts`). When a lord changes, change what he says.

## Where this comes from

This VM can't open the pages, only a search with short excerpts of some. So I have **not** read any of these whole, and quote only what
an excerpt told:

- Mike Birkhead, "Tips from a combat designer: The art of boss design" (gamedeveloper.com): levels train the player for their boss, and
  nothing new should be asked for late in the fight.
- Itay Keren, "Boss Up: Boss Battle Design Fundamentals and Retrospective" (GDC 2018, the announcement only): a boss is the peak that
  tests what has been learned.
- "Enemy Attacks and Telegraphing" (gamedeveloper.com): a moment before the blow makes it fair, and with many foes each must be easier to read.
- "Using a modular system of maneuvers..." (gamedeveloper.com), on a talk by Rebecca Vessal: attacks as warning, attack and recovery, put together
  anew for each phase.
- "3 Elements That Every Great Boss Fight Needs" (gamedeveloper.com): the place should fit the boss and be of use, and the time of the fight should
  test the player. The excerpt didn't name the third.
- Mike Stout, "Boss Battle Design and Structure" (gamedeveloper.com): a fight is told in eight steps like a story, and the last is a reward.

Not opened and not found: the blog of molbv on phases, the talk on Sackboy, and the chapter in "Level Up!". Questions without a source are our own,
and come from what the user said after fighting the Tollcrab and the pair.
