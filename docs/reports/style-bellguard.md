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

Whole castles, played by the bots of a decent player, all with the same code:

| Hero        | With no gold | With 1800 gold |
| ----------- | ------------ | -------------- |
| Bellguard   | 10 of 20     | 14 of 16       |
| Miller      | 9 of 20      | 14 of 16       |
| Magpie      | 8 of 20      | 12 of 16       |
| Grandmother | 3 of 20      | 12 of 16       |
| Foxglove    | 0 of 20      | 3 of 16        |

- So he is level with the best. Only he and the Magpie had their new styles then, and the Grandmother got hers
  since: **play all five against each other once they are
  joined.**
- **Castles are easier for everybody than a day ago.** On an older `main` the Miller won 24 of 40 with 1800 gold, and he 20 of 40. Then I
  merged a newer one, and he won 36 of 40 with the same numbers. I have not looked for the cause. It came with the merge of Huffkin and
  Dame Treble, the ways out that are seen, or what else was in there.
- The Eiderdowager is his easiest boss, and the Tollcrab his hardest.
- One castle in ten or so ends with the bot stuck, often in "Once Upon a Page" (`greatSpine`). It was as often in `main`.

## What I chose

- **125 health and not 140.** With 140, and a stronger charge, he won 30 of 40 where the Miller won 24.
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
