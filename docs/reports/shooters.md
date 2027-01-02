# Enemies that shoot

**Two new ones, each in one sentence**

- **Mortarboard** (areas 1 and 2, from the fifth heir on): a kitchen mortar that has been to university, and lobs a nutmeg onto where you stand. Right beside it, it can't throw at you. Its cap flies up as at a graduation, and lands askew.
- **Blunderbust** (areas 3 to 5): a bust that has lost its marbles, and spits one straight at your chest.

![Mortarboard: at rest, grinding, hauling, last sign, shot, hit](../shots/shooters/mortarboard.jpg)
![Blunderbust: at rest, filling up, last sign, shot, empty, hit](../shots/shooters/blunderbust.jpg)

Both wind up for 0.9 s with the whole body, then are empty for 1.1 s. They are of stone: no blow stops or moves them, but each blow hurts in full (30 health, as the Puddlewick). They only leave their place when nobody else is left. At most one comes along to a room, or in a wave. Each has its own voice, flinch and way to fall apart. Neither has a champion.

![In real fights, played by a bot](../shots/shooters/fights.jpg)

**Four older ones begin sooner, with wind-ups as long as before.** Sloshpot and Eavesdropper wind up on the way to their place. Dandelord puffs from 10.5 cells, not 7; Battledore serves from 12, not 10. The same moment, before and now:

![Dandelord before and now](../shots/shooters/dandelord.jpg)

**Measured** with the `player` bot and a strong family; before: 148 halls, now: 298. "Struck" is how many strike before they fall.

|                  | Mortarboard | Blunderbust | Sloshpot | Eavesdropper | Dandelord | Battledore |
| ---------------- | ----------- | ----------- | -------- | ------------ | --------- | ---------- |
| struck, before   | new         | new         | 29%      | 8%           | 10%       | 44%        |
| struck, now      | 43%         | 72%         | 34%      | 24%          | 16%       | 35%        |
| halls it hits in | 8%          | 29%         | 4%       | 17%          | 10%       | 7%         |

- Strong: halls without a hit 76% → 69%, lives lost in a hall 0.06 → 0.08. Young: 0.066 → 0.052, so no harder, and there 43% of the Sloshpots strike, not 30%. They don't meet the Mortarboard yet.
- **Not reached: two thirds strike** holds only for the Blunderbust. The others fall about a second after they come into sight. **Hit in every second hall** holds for none (16% for all six together): the bot dodges slow shots well. Battledore's fall is from fewer than 110 of them, and may be chance. Hovering farther off and larger shots didn't help.

**Also changed:** a wave has no more of one kind than are `enough` (Crumbailiff 1, Sloshpot 2), and a visitor's strength is compared only with others who visit. The last wave is led by a kind that has a champion. The Biter reaches an inkpot that still rises. Two old faults came to light and are mended: parts of an Omnibus got the numbers of a coming wave, and a Circumspect with no room had an endless roof. **To know:** nobody has heard the new sounds; their loudness was only measured.
