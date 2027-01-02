# The fight against the Bridegone

## As a player lives through it

1. He sees you, and remembers that the only way out is behind you.
2. So he runs at you, bent low, dragging his wedding kettles on a string.
3. You jump over him and strike the kettles that come after him. He falls flat on his face.
4. From then on he carries them under his arm, for two rows of attacks.
5. He throws old boots, and last his good white slipper. Strike that back, and it fells him.
6. Out of breath, he pants right beside you, and you hit him as you like.
7. If you stay at his feet, he bows: hat and tails sweep both sides of him. Step back or jump.
8. He flees to the next house, you after him. The kettles slip out from under his arm: strike them.
9. There he climbs washing lines and chimneys, and leaps at you. Strike the post or the chimney, and he drops.
10. On the last house there is no more roof. He whirls the kettles about him; strike them, and he ties himself up.

**What one tells a friend:** "I tripped the groom over his own wedding kettles."

## Before and now

Before: ![before](../shots/boss-bridegone/before.jpg)
Now: ![now](../shots/boss-bridegone/now.jpg)
Tripped; on a chimney; the leap. Struck off it; the whirl; tied up. The bow, and its sweep.

| `player` bot, 27 fights                             | before                    | now                     |
| --------------------------------------------------- | ------------------------- | ----------------------- |
| seconds / lives lost / won                          | 65 / 1.0 / 44%            | 69 / 0.9 / 70%          |
| longest time in which blows do nothing              | 1.1 s                     | none                    |
| longest time without a blow                         | 10.1 s                    | 7.8 s                   |
| quickest and slowest hero                           | warhorse 54, bellguard 93 | magpie 38, bellguard 97 |
| wins of hands that only strike / bounce / stay away | 44 / 15 / 4%              | 15 / 4 / 0%             |

- **Thrown out:** hiding in chimneys, reeling on one boot, hopping down, the startled flight and the fourth part.
- **Many blows in a row don't fell him.** The job asked for it, but later word was that standing and swinging beat the
  rebuilt bosses, so he only falls for an answer to an attack. `standing.test.ts` and `oneThing.test.ts` pass unloosened.
- Every wind-up is 0.7 s or more. His health is 1280, and was 1250.

## Not as good as it should be

- Three fights for each hero are few: doorward, grandmother and warhorse won only one of three, and lose most lives.
- Hands that only strike still win with the angler and the beekeeper (two of three each), and with nobody else.
- Only bots have played it, and nobody has heard its new sounds. No browser test was run here.
