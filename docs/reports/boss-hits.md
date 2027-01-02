# Seven bosses whom each blow hurts

**The one rule now:** each blow that touches a boss counts in full, and for more while the boss lies open. Gone are the iron, the shut lids, the covered ear
and the half blows from afar. `test/sim/foes/everyBlow.test.ts` holds that fast for all seven. Red is shown only as a boss winds up and strikes.

54 fights a boss by the `player` bot, as strong as the Debug page has one there. 10% up or down may be chance. "Counts" is for how much of the fight a
blow did at least 40% of itself, "no harm" the longest time without 2% of its health lost, "lives" how many health bars the bot lost.

| Before → now | Seconds | Counts    | No harm, s | Lives     | Won      | Same attack in a row |
| ------------ | ------- | --------- | ---------- | --------- | -------- | -------------------- |
| Insomniarch  | 49 → 62 | 67 → 100% | 7.2 → 8.5  | 0.9 → 0.9 | 63 → 57% | 12 → 2               |
| Eiderdowager | 64 → 63 | 96 → 96%  | 9.1 → 8.4  | 1.8 → 1.5 | 24 → 22% | 2 → 2                |
| Tallboyar    | 34 → 59 | 57 → 97%  | 5.2 → 4.6  | 1.1 → 1.1 | 57 → 44% | 3 → 2                |
| Hundredwight | 57 → 64 | 51 → 97%  | 7.1 → 6.8  | 1.5 → 1.3 | 31 → 35% | 7 → 1                |
| Bridegone    | 55 → 63 | 99 → 96%  | 13.0 → 8.3 | 1.1 → 1.0 | 43 → 52% | 11 → 2               |
| Stenotaph    | 62 → 64 | 41 → 92%  | 11.0 → 7.1 | 0.8 → 0.7 | 76 → 83% | 7 → 2                |
| Notarantula  | 45 → 62 | 23 → 100% | 7.6 → 7.4  | 1.1 → 1.0 | 46 → 56% | 3 → 2                |

More health pays for the blows that count now. No attack is much more than a third of all that a boss does.

- **Insomniarch:** snuffer and crook take turns, and at first one alarm clock comes at a time. His ear, held out, takes double.
- **Eiderdowager:** she had no guard, but hung too high. She drops pillows, down and herself from lower, where a jump gets to her, and hits less hard.
- **Tallboyar:** all locks of a storey are open, and what is more than one holds goes on to the next. He leans over from the first storey on, and takes double then.
- **Hundredwight:** no iron. He uses the ring in every part, and gets up with any attack, not always the same. On his back he takes 1.7 times as much.
- **Bridegone:** his worst wait was a mistake in the code: he could leap to and fro over one gap for 20 seconds. Mended, with a test. He runs less far,
  whirls his kettles from the second house on, and dives into chimneys from the first.
- **Stenotaph:** each blow counts, whether he has written it down or not. Caught by his own words, he takes double.
- **Notarantula:** she changes desks whenever one gets near. Touched by her own page, she takes 1.9 times as much, and what she was reading comes to nothing.

![Before on the left, now on the right: the Tallboyar's shut lock, and a blow at a red Stenotaph](../shots/boss-hits/before-now.jpg)

**Still weak:** the Eiderdowager is the hardest. Any softer, a keeper who only sends bees from the far wall would win, and a test forbids that.
A player is about 2.4 times slower than the bot, so a minute here may be over two at the keys: I stayed near 60 seconds for that. The Tallboyar is won a
little less often, as he lasts longer. The gray "dull" hit is left for the Vespergilt as a bat, and for the Tollcrab until `crab-fight` is in: none of these
seven shows it. Only bots have played this, and I heard none of it.

**See it:** `npm run film meets-tallboyar-miller`. `npm run judge player heroes attacks plain topDrawer` measures it.
