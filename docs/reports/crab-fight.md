# The Tollcrab, fought anew

## The fight, as a player lives through it
1. A crab in a cracked bell drops from the ceiling. I hit the bell: it rings and swings, and it hurts. It always does.
2. I hit again at once: a note higher. And higher still. I want to hear the top of that scale.
3. It heaves the bell up and slams it down, a wave each way. I jump that, and am at the bell again.
4. It gallops at me. I jump or roll through. With a wall at my back, it gets stuck in that.
5. It throws its clapper. I hit that back: BONG, right into its own bell.
6. It throws splinters that stay in the floor. I have less room, and so has a crab that trips over them.
7. After a row of these it pants next to me, and I get four, five blows in. **If I strike on and on from one spot, it claps its claws over me:** I step back.
8. The scale is at its top: it reels, all gold, and blows count half as much again.
9. A third is gone, the bell cracks, and **it swings through the whole hall on its rope, bell and all.** I jump it or run under.
10. Enough blows knock it off its rope. It also hangs over me and drops, and a gallop now ends in a slam.
11. Two thirds are gone: the bell hangs empty in the hall, and the crab is bare, cross and fast. It pinches and leaps.
12. It lets its own bell swing at me. I hit that back: **I beat the crab with its own house.** That is what I tell a friend.

**Would I want to fight it again?** Yes: for the scale, which I nearly had, and for the bell, which I only understood at the end.

## Before and now: the `player` bot, all nine heroes, 27 fights and 54
![Before: splinters, a clank at the bell, a shout](../shots/crab-fight/before.jpg)
![Now: the swing, a full blow, stars after a wall, its own bell, the end](../shots/crab-fight/now.jpg)
![The clap: it opens its claws wide, and claps](../shots/crab-fight/clap.jpg)

| | before | now |
| --- | --- | --- |
| a blow counts in full / longest without that | 69% of the time / 1.7 s | always / never |
| longest time in which the bot hit nothing | 6.5 s | 7.7 s |
| length of a fight, the middle one | 66 s | 73 s, from 45 s (Foxglove) to 107 s (Bellguard) |
| lives that it costs / fights won | 3.8 / 4% | 1.5 / 31%: at the third or fourth meeting |

Gone are the guard, the clank, the shout, the bounces and two of seven splinters. Red only means that it hits, or is about to. It has 2100 health, its touch costs 10, a wave 7 and the clap 22. That it pants after a row is an idea from `claude/kinder`.

## What is weak
- Only bots have fought it, and nobody has heard it yet: the rising scale needs your ear.
- Bellguard needs 107 s, and hit nothing for 9.2 s. Beekeeper, Bellguard, Doorward won none of their 6 fights.
- I had set a limit in `me.test.ts` from a fight with the old crab. It now only asks that the bot sometimes falls.
- Hands that only strike win 2 of 36 fights, and 2 of 36 with other seeds: 6 and 5 without the clap, and 2 and 2 with `claude/cast-5`.
- For a skilled bot, standing far off is as good as being near, but no better. The swing lands the most hits: 2.5 a fight.
