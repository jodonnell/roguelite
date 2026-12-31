# The Grandmother, the fencer and puppeteer

She fights by distance and timing, and arranges her foes instead of running after them. Pictures are in
`docs/shots/style-grandmother/`. The one of the pause page still has the old figure on it.

## How she is played

- **Lunge with X.** One lunge at a time carries her forward. The tip hits three times as hard as the blade, with a ping and a golden
  glint. Who is right before her is only scratched, and isn't stopped. After a miss she stays stretched out for twice as long.
- **She keeps her guard up.** While a foe is near before her she keeps facing it, so she can walk backwards. Going towards a foe behind
  her turns her round.
- **Step back with C.** The first steps let blows go past her, but not spikes. With no foe near, it is a skip the way that is held.
- **Riposte: C, then X.** It is quicker and longer, hits half as hard again, gets through any guard and dazes who isn't heavy.
- **Thread with V.** It throws a needle. The next press fetches a foe to right where her tip is, or flings all that are sewn into each
  other. At something heavy or a ledge, she flies there herself.
- **Swing: hold V after a throw upwards.** She hangs on the needle and swings, and flies off when V is let go. Jump, X and C let go too.
- **She is bad at** crowds up close, running and jumping. She just gets up 3 cells.

|                       | Before | Now                                             |
| --------------------- | ------ | ----------------------------------------------- |
| Health                | 95     | 85                                              |
| Speed                 | 9      | 7.5                                             |
| A blow                | 9      | 18 with the tip, 6 with the blade, 1.5 too near |
| Riposte               | none   | 27                                              |
| Jump                  | 21     | 20.7, and she steers less in the air            |
| From one step to next | 32     | 42 (in steps)                                   |

She no longer flies through foes on her thread: that was the old riposte. A found weapon is swung in its own way. The step back and the
thread stay.

## How she does

Bots, played decently, with upgrades for 1800 gold, on the same 16 castles and on today's `main`: **she won 12, the Bellguard 11**. These
are few runs, so a win or two more says nothing. The other heroes on this branch don't have their new styles, so compare all five
again once they are joined. With 7 damage and a step every 32 steps she won clearly more than the Bellguard, so I took both down.

In 2 of the 16 castles both heroes' bots walk about in "greatSpine" until the time is up. It is cleared, so it is the bot that doesn't find
the way on, and not the hero. These count as not won.

## Please judge by hand

- Whether keeping her guard up helps, or whether you want to turn round sooner than she does.
- Whether the best distance is easy to see. The rapier points level at a foe that is near, but there is no mark for it.
- Whether holding V to swing is found at all. The page only says "tug or swing". From the floor of a high room the needle doesn't reach
  the ceiling: jump first.
- The new sounds. I made them without hearing them.

## Known limits

- Found spells go by the damage of her blade, so they are about a third weaker than those of others. `claude/style-magpie` has
  `usualDamage` for this, which she could use too.
- The bot uses the needle and the tug, but it doesn't swing.
- The coach shows a hero's dash until any hero has dashed once, so the words for the second hero's dash don't come up.

## Changed outside the job

- `hero.ts`: `guard` is the side that a hero keeps facing, and `dashWay` the way that was held as the dash was pressed.
- `hurt.ts`, `events.ts`, `effects/hits.ts`: light blows, line for line as on `claude/style-magpie`.
- `test/sim/rooms/tries.ts` and `testRooms.ts`: main's faster search joined with the movers of `claude/styles`.
- `feel.test.ts` and `own.test.ts` have her new numbers. `own.test.ts` measures her at the distance of her tip.

## For AGENTS.md

- A hero's own attack and dash are in `src/sim/heroes/styles/`, switched on by `ownAttack` and `ownDash` in its stats.
- A style imports only `hero.ts`, `body.ts` and types, or the imports go round in a circle. What looks at foes belongs in the knack.
- A hero is more than how it differs from `PLAIN_STATS`: it has words for its `attack` and `dash` too.
- What a bot tries with a hero is in `OWN_PLANS` in `test/bot/plan.ts`. How a blow is weighed is in a file of its own, such as
  `test/bot/grandmother.ts`. Without these, its balance tells nothing.
