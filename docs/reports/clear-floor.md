# A floor that is free again once an attack is over

**The rule:** an attack strikes and is gone. Nothing that an enemy does leaves ground behind that hurts.
`test/sim/foes/clearFloor.test.ts` plays every monster (plain, crowned and alight) and every lord at three healths, and
fails if anything that hurts lies still on the floor for more than half a second. Before, it failed for five of them.

## Enemies

| Who | Before | Now | `player` bot before → now |
| --- | --- | --- | --- |
| Puddlewick | 7 burning puddles | one wave of wax: jump it | 4.4 → 3.2 health lost, two of them 4.6 → 2.7 |
| Leaflet, alight | a fire where it lands | leaps once more, goes up in one flare | 4.1 → 3.1 health lost (5 and a Puddlewick) |
| Butlerfly | soup and pudding burn on | soup splashes up, pudding sends a flame each way | 33 → 44 % won |
| Tollcrab | splinters lie about | they break, and one can be struck back | 70 → 67 % won, 54 → 52 s |
| Duet | | left alone: what is planted there hurts nobody | 78 % won |
| Nanny Drip | drips burn 2.5 s | 0.4 s | not measured |

Health is per fight, over 216 fights. Lords had 27 fights each, so a few per cent there are luck.
Top before, below now: the wave on its way, the floor right after it, and a page that lands.

![Enemies, before and now](../shots/clear-floor/foes.jpg)

## The hero's own fire and spills

All of its fire is one now: large flames of gold in two panes, and never a red edge, which is danger alone.
Whoever burns stands in one fire that leaps with each bite, instead of among green drops. Steam is one cloud of three
panes instead of eleven grey ones. Honey is thicker, and quivers. The green fire is thrown out.

![Burning, breath and steam, before and now](../shots/clear-floor/hero-1.jpg)
![Honey, stolen fire and hooves, before and now](../shots/clear-floor/hero-2.jpg)

They are over sooner and bite harder: burning 3 → 2 s (22 % of a blow per bite, was 16 %), honey 5.5 → 3.5 s (slows
twice as much), stolen fire 3.5 → 2 s (5 a bite, was 3), Careless Match 2.8 → 1.7 s. I worked these out, and didn't play them.

## Weak, or for others

- The crowned Dandelord's weeds still hurt for 1.4 s. The test lets that one off in `LATER`: with 150 for 205 in their
  `lasts` it can go from there. That is the champions' job, as is an old comment on burning floors in `champions/puddlewick.ts`.
- The test doesn't play the lords' ideas, only their fights.
- Without its splinters, the `player` bot takes off 98 % of a Tollcrab that it doesn't know. `stand-crab` has that fight now.
- `npm run film floor-` shows all of this in motion.
