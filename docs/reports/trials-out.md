# The ideas that were turned down are out

A player tried them and liked none, so their code is gone. Nothing changes in the normal game.

| Gone | It was at | What it did |
|---|---|---|
| The ribbon | `/?debug&fun=ribbon` | the last enemy of a room came along, tied to you |
| The shadow | `fun=again` | your shadow repeated four seconds of you |
| The piggyback | `fun=piggyback` | you carried home those who fell |
| The rope | `fun=relief` | somebody from home took your place |
| The crack | `fun=crack` | your hits cracked the window, and a dash broke it |
| The "boo" | `fun=boo` | you frightened whoever was about to strike |
| Other ways to show enemies | `foes=a`, `b`, `both`, `off` | the one that was chosen, "lit", is now the only one in the game |

| Numbers | Before | Now |
|---|---|---|
| Lines of these ideas, with tests and film scripts | about 5,850 | 0 |
| Files of their own, with clips and pictures | 56 | 0 |
| Clips and pictures of them | 9 MB | 0 |
| The code of the built game, as it is sent | 1,935 KB | 1,914 KB |

**Before and now**, from the same address and after the same keys. The crack and the piggyback are above, the normal game is below. There
the hero stands at the same place in the same step; only what moves by itself on the wall was caught at another moment.
![Before on the left, now on the right](../shots/trials-out/before-now.jpg)

**The rules play exactly as before.** `npm run same` was run after each idea: 70 of 70 games are the same as on main, step for step.
`CI=1 npm run check` passes.

**What I did otherwise than the list in the report on pruning**
- It names the files well, but one was still needed: `src/session/wild.ts` also makes the save for the oomph switch. I left only that in it.
- It misses the marks that the ribbon had left on enemies and shots, also in the bots, and the names carried home in the family's book.
- The three reports `wild-family`, `wild-fight` and `wild-run` stay, as they say why other ideas were struck. Each now begins with
  "turned down". Their clips and pictures are gone.

**Left as it is:** the oomph switch, the three titles, `seed`, `debug`, the Debug page, `bed` (a shortcut for testing) and `zoom`, which
compares how near the game is seen. `npm run clear` and `npm run film` can still show enemies in the older ways, to measure against them.

**For whoever merges `oomph-in`:** both change the same lines of `main.ts`. Afterwards the game takes plain `storage` and `recorder` there,
and `src/session/wild.ts` can go, as nothing uses it any more.
