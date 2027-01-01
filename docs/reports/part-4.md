# Over the Roofs: wind, and a long way down

![The vane, before and after](../shots/part-4/vaneRoof.jpg) ![The chimneys](../shots/part-4/chimneyRow.jpg) ![The dock](../shots/part-4/dryDock.jpg)

A staged clip of 15 seconds: [part-4.mp4](../shots/part-4/part-4.mp4). `npm run film heights-` films all. **Nobody has felt this, or heard its sounds.**

## What is new
- **One falls off the roofs** in three rooms. A hero loses 15 health and stands where it last stood firmly. Most foes are gone for good, so a push over the edge ends a fight. Champions and the hunter climb up again, and what flies doesn't fall.
- **The vane** lets go of a wind when it is struck. It carries jumps and blows foes off.
- **The chimneys:** a cough runs along five roofs, one pot after the other. It throws foes, and lifts whoever stands on a pot.
- **The dry dock** is now The Dock Without a Sea: a ferry crosses a gap, and runs down who is on the posts in its way.
- **Two pairs of foes:** a sock blows a dandelord's seeds in waves (hit the sock, and they fly back), and a bell hangs over your head to draw the lightning (knock it away, and the rod is struck).
- **Five small secrets,** one each in five rooms.

## What the bots say
18 runs for each number, so each may be off by 23 points. `main` was merged in between, so not all of a change is mine.

| `balance deep part=4` | young, before | after | strong, before | after |
| --- | --- | --- | --- | --- |
| at the lord | 56% | 61% | 100% | 94% |
| beat the lord | 28% | 39% | 89% | 83% |
| at the lord by running | 83% | 83% | 100% | 89% |

**This proves no change, neither harder nor easier.** Running still works too well. In 24 castles each hall that nobody gets around shut its gates already (one or two), so a runner wins those fights. More gates would be a matter for `siege.ts`.

I chose the weakest by pictures and by reading the rules: the rooms `vaneRoof`, `chimneyRow` and `dryDock`, the foes sockdolager and rodomontade. Afterwards a bot fought 12 times in each of nine rooms, with nobody able to leave. It won all but one fight (`chimneyRow`, out of time), in 11 to 34 seconds. Foes fell off the vane's roof 20 times, off the dock 6 times, off the chimneys never; the bot itself fell 6 times.

## What is left
- **Foes still work side by side in six of nine rooms.** In those 12 fights each, pairs began 23 times, all in the three new rooms, and only one got as far as its strike: the bot stops or fells them first.
- Moonbob and omnibus do nothing together with others. `highNoon`, `snoringRoof`, `twinTowers`, `spikeWell` and `ridge` are as they were.
- The browser tests were not run. The numbers above are from before the last merge of `main`.
- Seeds blown back were seen only by a test. Is 15 health for a fall right, and does the wind feel fair near an edge?

**Shared files changed:** in `src/sim/` events, hurt, room, run, spikes, state, gale, `rooms/template`, `pairs/stepPairs`; in `src/draw/` spikes, pairs, `effects/index`, `glass/castle`; `sound/champions`, `sound/foes/tricks`; `scripts/sheets/runs`, `scripts/sounds/book`; `test/sim/play`, `test/sim/traps/caughtOnce`.

**For AGENTS.md:** under "A room": "`isHigh` makes `^` air that one falls through: `falls.ts`." And a new item: "**A pair**, what two foes do together: `src/sim/pairs/`, with a picture in `src/draw/pairs.ts`, a voice in `sound/foes/tricks.ts` and a line in `TEAMS` in `pairs.test.ts`."

## Solutions
A jackdaw's nest full of gold: **chimneys**, stand on the pot beside the tall chimney when a cough comes. **Dock**, jump from the ferry halfway. **Vane**, strike it, then jump from the highest ledge with the wind. **Bells**, drop through the boards at the upper right. **Weather house**, under the eaves on the right.
