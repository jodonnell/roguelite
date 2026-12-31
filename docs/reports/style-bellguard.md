# The Bellguard, the guard

He stands in the way, and answers. Whatever he catches in his bell is light, and he spends it on one great blow.

![The third blow, the charge, a guard that breaks, a toll, and three lights](../shots/style-bellguard/blows-charge-toll.jpg)

Above: he draws back for the third blow, it lands, he pushes two foes along. Below: the charge breaks a guard, the bell is tolled,
and he has three lights.

## How to play him

- **Three blows (X).** The first is the one you love, to the pixel. The second comes from below and gets higher. The third is slow and
  heavy, throws foes back, and isn't stopped by a hit.
- **The charge (C)** instead of a dash. The bell goes first: it pushes small foes along and crushes them on a wall. It stops small shots.
  A guard, a heavy foe or somebody who strikes just then stops him. X during the charge goes on into the second blow.
- **The bell (V)**, just before something hits him, rings as before.
- **Light:** whatever the bell catches is one light, up to three, for 8 seconds. Small bells over his head count them, and he and his
  sword glow. A hit costs one.
- **He spends it in one of three ways:** the third blow takes it all and is up to twice as hard. **X in the bell tolls it**, which hits
  and stuns all around, also behind him and through guards. Or a charge breaks through a guard or a strike, for one light.
- **After a ring he answers:** his next blow is the third.
- **What he is bad at:** foes that stay away. He has no light then, the third blow is too slow to catch them, and his charge comes seldom.

|                 | Before            | Now                                                 |
| --------------- | ----------------- | --------------------------------------------------- |
| Health          | 110               | 125                                                 |
| Dash            | 23 fast, 12 steps | 18 fast, 18 steps, and twice as long until the next |
| A blow          | 10, 10, 10        | 10, 10, 14                                          |
| Light goes into | the next blow     | the third blow, a toll, or a charge                 |
| Ducking again   | after 14 steps    | after 30, but at once if it rang                    |

Running, jumping and the first blow are as they were. In `feel.test.ts` only the length of his dash changed. `own.test.ts` is untouched.

## How often he wins

Whole castles, played by the bots of a decent player:

| Hero                    | with no gold | with 1800 gold |
| ----------------------- | ------------ | -------------- |
| Bellguard now           | 10 of 40     | 20 of 40       |
| Bellguard, as in main   | 2 of 14      | 19 of 40       |
| Miller, as in main      | 4 of 14      | 24 of 40       |
| Grandmother, as in main | 0 of 14      | 14 of 40       |

- These were played before I merged the newest `main`. The other heroes don't have their new styles here: **play all five against each
  other once they are joined.**
- With no gold he is ahead of most. The Eiderdowager is his easiest boss, and the Tollcrab his hardest.
- One castle in eight or so ends with the bot stuck, mostly in "Once Upon a Page" (`greatSpine`). In `main` it is as often.

## What I chose

- **125 health and not 140.** With 140 he won 30 of 40.
- **X in the bell without light** waits until the bell can come up. Else ducking was a way to strike faster.
- **Spikes give no light,** as they are always there.
- **With a found weapon** he has no row of three, and light goes into the next blow, as before. The charge and the toll stay.

## What I touched outside of him

- `test/bot/plan.ts` has his plans for the bots: to charge, and to toll.
- `coach.ts`: the hint for V goes away only once V was pressed. That is the same change as the Miller's.
- `moves.ts`: a hero may say itself which swing is shown (`swingOf`), as his blows each do something else.
- `fortywink.test.ts` swings with a plain sword now, as his third blow takes longer than that test waited.
- `duetBot.test.ts` plays another castle. The bot there knows neither his charge nor his bell. It beats the pair unhurt in two castles
  of three, and in the one that was played so far it is now hit once.
- `coach.ts`, `ways.ts`, `getThrough.ts`, `tries.ts` and `testRooms.ts` came from `claude/style-magpie`, which had already joined the
  styles with `main`.

## For you to judge

1. Is it clear that X in the bell tolls it? Only the pause page says so.
2. Does the third blow come too slowly in a crowd?
3. Is 30 steps until the next duck a nuisance? The bots don't mind it either way.
4. Does he glow too much with three lights?

## What should change in AGENTS.md

- **A new point, "A style":** a hero's own attack and dash are one file and one line in `src/sim/heroes/styles/`, and its stats `ownAttack`
  and `ownDash` name it. A found weapon takes the place of the attack, not of the dash.
- **At "A knack":** one that has grown gets a folder of its own beside its file, such as `knacks/bell/`.
- **At "Tests":** bots play a style by `OWN_PLANS` in `test/bot/plan.ts`. Without it they play like a swordsman, and the balance tells
  nothing. A test that isn't about the hero asks for `ownAttack: null`, as the usual hero of the tests is the Bellguard.
