# Runs 5 to 25 stay fresh

Ten families of up to 25 runs each, played by the `player` bot, before and now, with the same seeds.

## 1. A visitor in each castle, from the 7th run on
**The rule: from the 7th run on, somebody from the next area is on a visit in each castle.** The last area has none.
- It is alone in a small hall, with its trunk beside it: cream and teal, a pink hat box on top, labels from its travels. No local has
  one, and the visitor's own colors are those of another area. The trunk has gold in it.
- Who comes changes from run to run: four take turns in the first area, five in each of the next three.
- It is as tough as those who live there. One alone in the same place, in seconds until it fell: visitors 4.1, 7.0, 8.4 and 16.8 in
  the four areas, locals 3.7, 7.2, 8.3 and 13.4. They took about as much health, and nobody fell to either.
- It takes the place of the foes of that hall. It leaves champions, sleepers and foes that are new alone, and takes the place of a
  second group or guards a way only if there is no other hall.

[Two halls, above before and below now](../shots/early-2/visitors.jpg): a Hushpuppet in the first area, a Hatboa in the second.

## 2. The Butlerfly and the Tollcrab take turns
**The rule: the first two times it is the Tollcrab, then whoever you haven't met for the longest.** Whoever beats it sooner meets the
other sooner, as before. It was: the Tollcrab until it is beaten. Fights won by the bot, 54 each:

| | poor | usual |
| --- | --- | --- |
| Tollcrab | 30% in 51 s | 80% in 34 s |
| Butlerfly before, 2300 health | 11% in 92 s | 80% in 54 s (an older report) |
| Butlerfly now, 1500 health | 24% in 58 s | 91% in 41 s |

The rule holds for the lords of all areas, or it would be an exception. Second lords against first ones, usual hero: 98% against 81%,
76% against 85%, 91% against 70%, and in the last area 69% against 85%. The castle of the day keeps its first lord, as all share it.

## 3. The hunter notices first
**The rule: for a full second after you first see it in a room, the Vespergilt only stares.** It hangs still, turned to you, with its
wings up and its mouth open. [Above before, below now](../shots/early-2/notices.jpg), the same moments. In the rules it couldn't change
its shape in its first second before either, but nobody could see why: it flew about, and the second also ran while it was out of sight.

## Ten families, before and now
The numbers follow: the last families are still being played.

## Seen on the way
- The bots never told a castle which lords their family had met, so they always met the first one. `measure.ts` tells it now.
- The test of second groups asked for 95% in sight, which was luck of its seeds. Somebody mended it on main at the same time.
