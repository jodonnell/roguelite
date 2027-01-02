# The Bellguard, made better

**How he is played:** stand your ground, take the blow in your bell, and hand it back.
![A catch and its answer, before above and now below](../shots/hero-bellguard/catch.jpg)
![The plunge, before above and now below](../shots/hero-bellguard/plunge.jpg)

**Joy and drag,** from films of his moves and of eight bosses, and from fights of the `player` bot. No person has played this.
1. Joy: a caught blow that goes back is the best moment of his. It took 51 from the Tollcrab at once.
2. Joy: three blows in a row, each with a shape of its own, the last with all his weight.
3. Drag: after a catch he stood there as if nothing had happened. That he was loaded could be told only by a glow.
4. Drag: his bell sat on him like a hat. In a jump, a plunge and a hit he had the poses that all heroes share.
5. Drag: five small bells flew round the head of whoever he had paid back, and his upgrade wrote "dong!" over his face.
**What is new**

- **The catch:** the bell flies up off his shoulders, rocks, and drops back. Then he holds the sword far back with both hands until he
  strikes. It also flies up whenever he comes out of it: [picture](../shots/hero-bellguard/up.jpg).
- **Its sound** begins with a knock on bronze and a low bell, and then rings as before. I could not listen to it.
- **Jump, plunge, hit:** the bell lifts as he falls, and a hit knocks it askew. In a plunge he is a bell, and the blade is its clapper.
- **Whoever he has paid back** glows warmly for as long as blows on it count double. The bells round its head are gone.
- **The Helm That Answers** now sounds in the shape of his bell, in orange, as far as it hurts. "Dong!" is gone for him. Its first step says:
  "Duck in time. If you get hurt, it is half as strong."

**How strong he is: exactly as before.** In the rules only that sentence has changed, so moving, hitting and timing are the same. These
are the numbers of the `player` bot, measured before my changes, 12 fights for each boss, and 60 full rooms:

| | Tollcrab | Pair | Eiderdowager | Tallboyar | Bridegone | Stenotaph | Hundredwight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| seconds | 88 | 78 | 91 | 87 | 93 | 81 | 77 |
| won with one life | 25% | 33% | 8% | 25% | 17% | 83% | 17% |

Rooms: 77% cleared in 45 seconds, 29 seconds each, 0.23 lives lost.

**Proposed, not done: bosses.** At the Tallboyar the bot ducked 30 times in three fights, and only 5 of them caught a blow. So reward the catch, and
leave the sword alone: let whoever was paid back stay open for 110 steps instead of 72 (`REELS_STEPS`). I did not measure that.
**Seen, and left alone**

- `npm run judge player heroes bellguard 2` crashes after the Hundredwight's idea "bowls": "Can't draw a whole number below 0", in a `chooseAttack`.
- Stars, sparks and light round a stunned boss are bright enough that a gold hero is hard to find in front of it.
- To look for yourself: `npm run film -- bell-moves bell-pays bell-helm bell-plunge`.
