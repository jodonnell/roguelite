# Upgrades that are felt

Is each step noticed in the next room, within ten seconds? Ten weren't. They are mended without a new upgrade: small steps are joined at the price of both, the rest is now seen and heard. All of them together cost 154,721 gold instead of 155,164. Only bots have played this: **nobody has felt it.**

![Above without, below with the plain upgrades: a broader weapon with a star at its tip, a bigger number, a hit of 11 instead of 20 with iron sparks, a ribbon behind the dash](../shots/upgrades-felt/in-the-room.jpg)
![Buying: a flash, "It is yours!", the number grows, and the hero strikes with it at once; then it shows the step after it](../shots/upgrades-felt/buying.jpg)

**How it was measured.** *Pairs*: of 36 (nine heroes, four common enemies), for how many a step saves a blow, or lets one stand one more hit, on paper. *Fights*: the bot `player`, 27 fights a step in rooms of part 1 or 2, in seconds to clear one. Much of that is walking, and a difference below 3 seconds can be chance.
**From felt most to least,** as it is now. Bold: mended.

| # | Upgrade | What one notices | Measured, step by step |
| --- | --- | --- | --- |
| 1 | Cloud Boots, Wings, Second Wind | one's own hands: another jump, flight, another dash | boots 24 → 19 s. The bot can't use wings (38 s) |
| 2 | Jar With a Loose Lid | fireflies at every swing | 24 → 17 → 12 s (first, third) |
| 3 | Somebody's Piano, Heavy Heels, Careless Match | a plunge does far more | a plunge is worth 0.2 swings; piano 7, 10, 14; heels 1.5, 2.7, 5.5; match 0.9, 1.7, 2.5. The bot hardly plunges |
| 4 | Helping Hand, The Youngest, Long Goodbye | somebody helps; the dead fly into others | 23 → 21, 20, 19 s |
| 5 | **River Whetstone** | fewer blows; now a star on the edge, more often each step | 21, 13, 13 pairs; 24 → 21 → 18 s (second, third) |
| 6 | Parting Word, Nimble Wrists | blades fly; faster swings | 23 → 21 s with all steps. Wrists: Bellguard 1.8 → 2.0, 2.2, 2.5 swings a second; the first two do little for the Angler |
| 7 | Second Breakfast, **Thick Porridge** | more hits; the bar now grows with every step, before not for the first two with frail heroes | breakfast 29 to 36 pairs, porridge 10 to 24 |
| 8 | **Honey Thimble** (3 → 2 steps) | 2, then 4 health a kill (was 1.5, 2.3, 3); the number rises in green | 18, then 34 health healed in a room |
| 9 | **Heavier Handle** (6 → 3) | +0.4 each (was +0.2); the weapon gets broader | 30, 21, 20 pairs (was 27, 13, 16, 9, 12, 11); in fights no more than chance |
| 10 | **Iron Petticoat** | now iron sparks fly and clink at each hit | 23, 28, 30 pairs |
| 11 | **Quilted Vest** (5 → 3) | −14, −11, −9% harm (was −10 to −5); down flies at each hit | 18, 12, 20 pairs with one porridge (was 4 to 14) |
| 12 | **Lucky Penny** (5 → 3) | 13, 25, 33% do double damage (was up to 30), now for all heroes: for three it did nothing at their usual attack | 24 → 20 s, each step about the same |
| 13 | **Swallow Ribbon** (3 → 2) | safe in a dash, then 40% less rest; the ribbon flies behind | 24 → 20 s with the second |
| 14 | **Purse with Feet** (5 → 3) | coins come from 2, 4, 8 times as far | 54 → 69 → 95 gold in a room (first, third) |
| 15 | Bramble Garters, Moths, Handshake, Long Second | a dash that hurts; hits that don't count; enemies reel or stop | garters: a dash is worth 1.8 → 3.1, 3.9, 4.4 swings; moths 3.0 → 2.4 → 1.5 hits in a room (first, third) |
| 16 | **Warm Pie** (3 → 2) | 10, then 18% of all health for a cleared room (was 8, 12, 15) | as it says |
| 17 | **One More Stroke**, One More Spoonful (endless) | stroke: +0.25 (was +0.12) at the price of both | stroke about 20 pairs for each of the first two (was 1 to 15); spoonful 21 to 34 |
| 18 | Dog's Ear, Packed Trunk, Spare Egg, heroes' eggs | something new to choose, a second life, a new hero | not measured |
| – | The nine heroes' own | each only in its hero's own move | Second Helpings 25 → 20 s; Sack 15.9 → 11.8 harm a hit; Helm 30 → 28 s; Bees 16 → 15 s; Hooves 18 → 16 s. Pocket, Knock, Wave and Long Look: nothing that the bot shows |

**Changed for it:** more feathers open after one step of the one before, so that joining makes none wait longer. The bot `player` has its steps anew, those nearest to what the player had paid. The tester took the Butlerfly's china for endless, as it flies longer since `bosses-fair` (612 steps, limit 600): its limit is 660 now. Films: `npm run film buy-porridge far-plain-bellguard`.
**The grind goes on as before:** six families of twelve beginners bought something at 65 of 66 visits to the hen (before: 62), and the twelfth owned 23 steps (before: 21.5), though each is larger now.
**Left:** the Long Look, as whoever fights rarely stands still; the first two Nimble Wrists for the Angler; later heirs than the twelfth, and better players.
