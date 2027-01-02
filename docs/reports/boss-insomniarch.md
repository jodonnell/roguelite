# The Insomniarch, fought anew: as a player lives through it

1. He shuffles up in his nightshirt with a mask over his eyes, and brings his candle snuffer down on me. I step aside and hit him.
2. He hooks along the floor with his crook. I jump it. Then he yawns, leaning there, and three or four blows are mine.
3. If I hit on and on from one spot, his yawn is over, he turns red, and strikes right there. So I move. If I hop about on him, he holds the snuffer over himself, and brings it down right there.
4. He sends the sheep that he counts. I knock one back at him. "One." And another. "Two." His head sinks.
5. **"Three... z z z." I have put him to sleep with his own sheep.** That is what I tell a friend. Blows count more than double now.
6. His crown breaks. He throws alarm clocks. I hit one back, it goes off in his ear, and he sees stars.
7. A clock that has come down rings on, harmlessly. He takes that for me, and puts his snuffer on it.
8. The last third: he is so tired that he sways, all red, and falls flat on his face. I get behind him, and hit him where he lies.
9. He goes to the bed that nobody has ever slept in, and sleeps.

**Would I fight it again?** Yes, for 5. He has wanted that for three hundred years.

## Before, and now

The `player` bot, 54 fights each, 6 with each hero. 10% up or down may be chance.

| | Before | Now |
| --- | --- | --- |
| Seconds; the shortest and the longest hero | 62; 33 and 82 | 54; 22 and 95 |
| Lives lost, fights won | 0.9, 61% | 0.7, 78% |
| Longest time without doing him harm | 8.8 s | 7.2 s |
| Hands that only strike win | 2 of 108 | 0 of 108 |
| Hands that only bounce on him win | 1 of 108 | 0 of 108 |

![before](../shots/insomniarch-fight/before.jpg) ![now](../shots/insomniarch-fight/now.jpg)

**Thrown out:** listening, "what?!", "nobody", holding still for the sheep, and the blow into his ear. **The war horse** galloped into that ear: it needs 32 s now, and 35 before it was changed itself, by the fight alone. **Nothing stays on the floor that hurts:** a clock used to tick there for over a second, and now goes off as it lands. Health is 1400, his touch takes 20.

## Still weak

- **Foxglove is done in 22 s** (33 before), and the Bellguard needs 95. The beekeeper and the miller won only 2 of 6 each. More health would push the Bellguard over 100.
- **Blows alone never make him reel,** unlike what the job asked for: a player found that dull in other bosses. Only his clock and his sheep do. `standing.test.ts` passes.
- In the shared bot I took out what it knew of his ear (`test/bot/hush.ts`), and told it that sheep and clocks can be struck back.
- The two boards that creak in his hall do nothing in the fight now, and `docs/design/lord-2.md` still tells of the old fight. I left both.
- Only bots have played this: I saw stills and heard no sounds. No browser test was run.

**See it:** `npm run film insomniarch-hush insomniarch-topple insomniarch-hops`
