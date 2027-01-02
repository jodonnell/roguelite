# The Hundredwight, fought anew

## The fight, as a player lives through it

1. He sits in one pan of the great scales, and holds on to the chains. I hit him at once, and it counts. Every blow does.
2. He hops, and two waves run along the floor. I jump them. He throws his little ones. I hit one back, and he hugs it.
3. **I jump into the empty pan, and up he goes!** He comes down on his back, and I run over and hit him.
4. I try it again: he had his hands at the chains, and only goes up and down with his pan. So I wait for him to let go.
5. After two or three attacks he pants, bent over, and I get my blows in. The more I hit in a row, the more he rocks, until he tips over.
6. He has had enough of being thrown: now he comes over to my pan. I get out from under him.
7. A third is gone, and he leaps from pan to pan after me. **We leap past each other, I am down first, and his own pan hits him in the air.**
8. Two thirds are gone. He takes the old hook of the moon, rolls along under the roof until he is over me, and says "oh".
9. Over a pan, he shakes the hall. But once I stood at the wall, and **he went through the floor up to his belly**. Now I lead him there.

**What I tell a friend:** I weigh nothing, he weighs a hundred, and I threw him to the ceiling by jumping on his scales.

## Before, and now

The `player` bot, 54 fights each, 6 with each hero. "Lives" is how many health bars it lost. 10% up or down may be chance.

| In one fight                                 | Before                   | Now                       |
| -------------------------------------------- | ------------------------ | ------------------------- |
| Seconds (shortest hero, longest)             | 62 (35, 87)              | 70 (44, 98)               |
| Lives lost; fights won                       | 1.1; 46%                 | 0.9; 65%                  |
| Time in which a blow counts in full          | 97%                      | 97%                       |
| Longest without harm to him                  | 6.9 s                    | 7.8 s                     |
| The empty pan throws him                     | only by a plunge         | by any jump               |
| With the ring; with Plumb (27 fights): won   | 30%; the game stopped    | 52%; 33%                  |

![Before: he sits there, and a player comes and goes](../shots/boss-hundredwight/before.jpg)
![Now: thrown, he leaps, past each other; the hook, the floor, stuck](../shots/boss-hundredwight/now.jpg)

**Thrown out:** the hop after the first third, the wobble after each jump, small throws that did nothing, and the waves as he falls on his back:
they hit whoever had just thrown him. He never does the same thing twice by himself. Nothing he does leaves anything on the floor that hurts: his waves run on, and are gone.

**Mended:** the game could stop ("Can't draw a whole number below 0") when his ring was out or Plumb wasn't back. A test goes through all of that.

**See it:** `npm run film meets-hundredwight-miller`, `hundredwight-falls`, `hundredwight-tips`, `hundredwight-over`.

## Weak

- **The bellguard needs 98 s,** just under the limit, and the grandmother won 1 of 6. The foxglove is done in 44 s.
- He was thrown or met about 7 times in a fight (18 fights). It may be too good a trick, but he always comes over after it, and hands that do one thing hardly ever win.
- That his hands matter is told by his pose alone. Whether a player sees that, no bot can tell.
- His waves cross the hall in about a second and a half. They move on, so I left them.
- Only bots have fought him, and nobody has heard his panting or the boards yet. No browser test was run.
