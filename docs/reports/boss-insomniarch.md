# The Insomniarch, fought anew

## The fight, as a player lives through it

1. He shuffles up in his nightshirt with a mask over his eyes, and brings his candle snuffer down on me. I step aside and hit him.
2. He hooks along the floor with his crook. I jump it. Then he yawns, leaning there, and three or four blows are mine.
3. If I hit on and on from one spot, his yawn is over and he strikes there. So I move.
4. He sends the sheep that he counts. I knock one back at him. "One." And another. "Two." His head sinks.
5. **"Three... z z z." I have put him to sleep with his own sheep.** That is what I tell a friend. Blows count more than double now.
6. His crown breaks. He throws alarm clocks. I hit one back, it goes off in his ear, and he sees stars. So he does after blows enough.
7. A clock that has come down rings on, harmlessly. He takes that for me, and puts his snuffer on it.
8. The last third: he is so tired that he sways, all red, and falls flat on his face. I get behind him, and hit him where he lies.
9. He goes to the bed that nobody has ever slept in, and sleeps.

**Would I fight it again?** Yes, for 5. He has wanted that for three hundred years.

## Before, and now

The `player` bot, 54 fights each, 6 with each hero. 10% up or down may be chance.

| | Before | Now |
| --- | --- | --- |
| Seconds; the shortest and the longest hero | 62; 33 and 82 | 54; 24 and 98 (92 in 15 fights more) |
| Lives lost, fights won | 0.9, 61% | 0.6, 83% |
| Longest time without doing him harm | 8.8 s | 7.4 s |
| Hands that only strike win | 2 of 108 | 8 of 108 |

![before](../shots/insomniarch-fight/before.jpg) ![now](../shots/insomniarch-fight/now.jpg)

**Thrown out:** listening, "what?!", "nobody", holding still for the sheep, and the blow into his ear. **The war horse** galloped into that ear: it needs 38 s now,
by the fight alone. **Nothing stays on the floor that hurts:** a clock used to tick there for over a second, and now goes off as it lands. Health is 1400, his touch takes 20.

## Still weak

- **Foxglove is done in 24 s** (33 before), and the Bellguard needs over 90. More health would push the Bellguard over 100.
- **Hands that only strike win more than they did,** all as the angler (5 of 12) and the doorward (3 of 12). The shared test passes.
- It is a little easier than before. The bot is run down by a sheep about twice a fight.
- In the shared bot I took out what it knew of his ear (`test/bot/hush.ts`), and told it that sheep and clocks can be struck back.
- The two boards that creak in his hall do nothing in the fight now, and `docs/design/lord-2.md` still tells of the old fight. I left both.
- Only bots have played this: I saw stills and heard no sounds. No browser test was run.

**See it:** `npm run film insomniarch-hush insomniarch-topple`
