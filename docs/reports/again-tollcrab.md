# The Tollcrab, once a family has beaten it twice
## What there is now
About every second time, it comes with one of two ideas. It says so in the first seconds, before its first attack.
The first two fights are as they were.
- **"Tonight YOU go in the bell!"** Its bell has a lit window. It throws the bell to where the hero stands: a red ring on the
  floor shows where. Then it is bare, and has to run home to it. Three blows on that run lay it on its back ("eyes shut!").
- **"Meet my echo!"** A little blue bell hangs in the hall, and answers each toll with a wave of its own. While the crab
  holds its bell up, the little one hums and glows gold: strike it then, and the great bell falls on the crab ("clonk!").
  When it glows red it is about to answer, and a blow silences it. It leaves once the crab has lost its bell.
- It pays 45 gold more, on top of 220.

## How to see it
`npm run film tollcrab-guest` (bellguard) and `npm run film tollcrab-echo` (miller): seed 3, room `bellChamber`.
Clip: [again.mp4](../shots/again-tollcrab/again.mp4). Pictures: [thrown](../shots/again-tollcrab/guest-thrown.jpg),
[tripped](../shots/again-tollcrab/guest-tripped.jpg), [humming](../shots/again-tollcrab/echo-hums.jpg),
[struck](../shots/again-tollcrab/echo-struck.jpg).

## How hard it is
| Bot, 14 fights for each hero and kind (126 each) | As it was | Guest | Echo |
| ------------------------------------------------ | --------- | ----- | ---- |
| Won, by a middling bot with 8000 gold spent      | 67 %      | 67 %  | 68 % |
| Hits taken                                       | 3.4       | 3.4   | 3.5  |
| Seconds, when won                                | 33        | 34    | 34   |

**So to the bots it is other, not harder.** I left it so. Each hero won at least 43 % with each idea. 14 fights are too few
to compare one hero with another. A careful bot without upgrades (2 fights each) won with all heroes, but the foxglove
loses half with the ideas, and lost both without them. On legs alone, all nine get away from both ideas.

## The five weakest things I saw, and mended
The thrown bell looked like a hat (it has a loop now), its window was too small, the ring on the floor too thin, the glow of
the humming bell too pale, and the bell was flat until it was painted (now only for its first moment).

## Still weak
- A bot sees the wind-up at once. A person may find the echo harder than the bots do: play it before trusting the table.
- That three blows lay it on its back is told nowhere before it happens.

## For AGENTS.md
- A lord that remembers: `run.left.beaten` has how often each part's lord was beaten. Copy `src/sim/foes/tollcrabIdeas.ts`.
- `test/sim/furniture.test.ts` puts each piece in an empty room: what belongs to a lord has to work without it too.
