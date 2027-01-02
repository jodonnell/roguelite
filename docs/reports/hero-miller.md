# The Miller

**How he is played: roll up to them, and bring the stone down.**

1. Joy: the full smash. It is slow to come, and then a monster flies across the room.
2. Joy: nobody else has flour, or is thrown about by his own explosion.
3. Drag: he had to get near first and only then lift the stone. By then the boss was gone.
4. Drag: an attack out of the roll was a weak shove of 5 damage.
5. Drag: with the stone up he couldn't plunge, and the stone was drawn smaller than it hits.

## What is different

- **The roll winds up the stone:** a whole roll is a full smash, a short one a heavy blow. The stone glows, and he can roll again sooner.
- **Coming down with it:** jump with the stone up and press down. It is as heavy as it was, and a full one shakes the floor.
- **The stone is as large as it hits,** a quarter larger. It lies on the floor while a blow holds still, and is under his feet in a
  plunge, not deep in the floor. The full smash has a knock and a thump of its own.
- **Words:** attack "Hold, and let go to smash. Tap to push flour ahead", dash "Roll up to them. Attack out of it to smash", the Leaky
  Sack "Your full smash makes flour explode."
- **The price:** he takes a little more harm (`tender` 0.75 to 0.9), or he would win too often. His blows are as strong as they were.

![Attack out of a roll: before above, now below](../shots/hero-miller/roll.jpg)
![Down with the stone: before above, now below](../shots/hero-miller/come-down.jpg)
![Now, next to the Stenotaph](../shots/hero-miller/stenotaph.jpg)

## Numbers of the `player` bot, on the same `main`

| | bosses won | a boss takes | longest without a hit | lives lost | rooms cleared | a room takes |
| --- | --- | --- | --- | --- | --- | --- |
| before | 67% | 62.5 s | 8.0 s | 0.91 | 84% | 26.9 s |
| now | 70% | 53.5 s | 7.4 s | 0.85 | 98% | 21.3 s |

24 fights with each of 11 bosses, and 45 rooms. The bot now knows that he can attack out of a roll. The time without a hit fell only
a little: in the fights I read, it was mostly the bot running away or swinging from afar. By boss it is 4.6 to 9.5 s.

Shared lines: `isBlunt` in `src/draw/heroes/figure.ts`, which only he has, and `STONE.edge` in `src/sim/stone.ts`, which is his alone.
For others: in a plunge, `groundUnder` in `figure.ts` takes the hero's own feet for the floor, so a weapon held below may be cut off.
