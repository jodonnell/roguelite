# The hunter: the chase and the fight
## As a player lives through it
1. I have gold on me. Wings, and two red eyes open in the dark over a door: that is where it is, one room away.
2. I run. The eyes stay at the edge of the picture, on its side, and grow as it gets nearer. Far enough off they grow heavy, its
   wings slow down, and the eyes squeeze shut: **shaken off, and I saw it.**
3. Another time it gets to me. **As long as I stay in the room, it doesn't just leave any more.** Now it is a fight.
4. It stoops and rushes: I jump. It goes up and comes down on me: I step aside. Then it is out of breath, and I hit it.
5. It opens its cloak to snatch my gold, all red. **I strike right into the open purse, and it bursts.** Coins fly everywhere.
6. Now it crawls after them on all fours and counts nothing but coins. Each blow does half as much again. **I grab them first.**
7. Half of its health is gone: a plaster on its brow, three attacks in a go instead of two, and its rush comes back.
8. I hit the bat by chance, and it would have died of it. It tumbles to the floor in its own shape instead: **one more blow, and that one I choose.**

**The rules, each in a sentence:** run until its eyes close. Strike it when it opens its purse. Every blow counts.

## Before and now
![Before: a blow into the open purse. It looks dizzy, and goes on](../shots/hunter-fight/before.jpg)
![Now: the purse bursts, and it crawls after its coins](../shots/hunter-fight/now.jpg)
![Its eyes at a door: before nothing, then awake, heavy, shut](../shots/hunter-fight/eyes.jpg)

By the `player` bot: 12 games of 14 runs, and 54 fights to the end with 1500 gold spent on upgrades. A few more or less may be
chance. Both were played before the nearer camera came in.

| | before | now |
| --- | --- | --- |
| runs that the hunter ends | 74 of 166 (45%) | 53 of 166 (32%) |
| of all falls, those by the hunter | 61% | 49% |
| runs that come home with their gold | 40 | 53 |
| length of a fight / health that it has left when the bot falls | 18 s / 90% | 26 s / 66% |
| fights won, with one life | 0 of 54 | 4 of 54 |

- **Gone:** blows at the bat, the closed cloak and the held purse that did 12 to 50%; its leaving when hurt, or when it lost sight of me in the same room; its being greedier the
  more gold one has; and the coins that rolled along the floor from where it landed: it comes down a second time instead. Nothing of it
  stays on the floor and hurts. What it hits for and heals is as it was.
- **See it:** `npm run film hunter-bursts`, `hunter-eyes`, `hunter-nears`, `hoard-drops-twice`.

## What is weak
- **The fight itself is still very hard for the bot:** three hits end it, as each takes 44 and heals it. That is left to `claude/kinder`.
- Nothing got better in the first five runs of a game: 15% come home, 18% before.
- The bot strikes the purse open by chance. Whether the race for the coins is fun, only a player can say. Nobody has heard the new sounds (the burst, the coins it picks up, its tired wings), and no browser test was run.
