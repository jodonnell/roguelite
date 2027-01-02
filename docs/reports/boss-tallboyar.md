# The Tallboyar, fought anew

## The fight, as a player lives through it

1. A chest of drawers as high as the hall opens its eyes, one pair of knobs after the other. I climb: two drawers up there is a lock.
2. A mitten on a far too long sleeve feels its way to me, turns red, and grabs. I jump it, and then I have a sleeve to walk on.
3. Next time I strike the mitten. He pulls it back in with a start, and me with it: hup, and I am at the lock.
4. The drawer under me frowns and rattles. I get off, or plunge through its bottom, and he gasps.
5. After two of these he is worn out anyway, and I hit him as I like. Two locks are gone, and all his drawers fling me up a storey.
6. Now he comes with both hands. I jump at the last moment, and **they catch each other. He has shaken hands with himself, and can't let go.**
7. He leans over with all of his hall to shake me off. I hit him until his drawers turn red, and am in the air as he snaps back.
8. I stand on his lip, between his eyes. He raises a mitten as if I were a fly. I step aside, and **he slaps himself in the face.**
9. Enough blows in a row, and he tips over, whatever he was about to do.
10. His last eye shuts, every drawer opens, and the lost socks find each other.

**What I tell a friend:** I never had to hit him that hard. He does it himself, if you are gone in time.
**Would I fight it again?** Yes, to have him slap himself once more, and to get to him by his own sleeve.

## Before, and now

By the `player` bot, 54 fights each, 6 with each hero, as strong as the Debug page has one there. A tenth up or down may be chance.

|                                              | Before                          | Now                             |
| -------------------------------------------- | ------------------------------- | ------------------------------- |
| Seconds; lives lost; fights won              | 59; 1.1; 44%                    | 59; 1.1; 50%                    |
| Shortest and longest hero                    | 47 (war horse), 86 (bellguard)¹ | 43 (foxglove), 82 (bellguard)   |
| A blow counts in full; longest without       | 97%; 0.8 s                      | 97%; 0.8 s                      |
| Longest time in which the bot did no harm    | 4.6 s                           | 4.2 s                           |
| He undoes himself, in a fight                | never                           | 6 times: 4 knots and 2 slaps    |
| He is out of breath by an answer or a row    | only by an answer               | 2 to 3 times, and once by a row |
| Attacks                                      | the same 4 in every storey      | 5, and each storey has its own  |

¹ From 27 fights. ![before](../shots/tallboyar-fight/before.jpg) ![now](../shots/tallboyar-fight/now.jpg)

**Thrown out:** the hail of mothballs (11 s of each fight, and it hardly ever hit), and all arrows, rings and red lines over the picture.
What is about to hit is red itself, for half a second, after a wind-up of 1.0 to 1.4 s. A hand comes to within 8 cells of the hero first, so it is
seen with the nearer camera too: the films are from `--near=2`. His health is 2300, from 2120.

## Weak

- **Enough blows in a row make him reel only once in four fights.** He undoes himself first. Any easier, and the strong heroes would never see his hands.
- **The war horse, the magpie, the beekeeper and the foxglove are done in 43 to 48 s.** More health would take the bellguard (82 s) over 90.
- **Foxglove won none of her 6 fights,** grandmother and magpie one each. They did no better before (0, 1 and 1 of 3).
- The second storey goes clap, lean, clap, drawer. A bot knots his hands nearly each time. A player may find that easy by the third storey.
- Only bots have played it, I saw it in stills, and nobody has heard the new sounds of the clap and the slap. No browser test was run.

Nothing he does leaves ground behind that hurts: a hand or a drawer harms only while it strikes, and a sleeve that stays is a bridge.
Hands that only strike, bounce or stay away won 0 of 108 fights. **See it:** `npm run film tallboyar-claps tallboyar-slaps tallboyar-knot -- --near=2`.
