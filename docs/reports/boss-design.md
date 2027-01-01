# The boss designer, round 1

The list of what makes a boss good is in `docs/design/bosses.md`. For it I read only excerpts that a search showed, as this VM can't open those sites: they are named there, and none was read whole. `npm run judge` measures what can be measured of it. By that, three of the
five were mended: the Stenotaph, the Hundredwight and the pair. No health or damage of a boss was changed. The Eiderdowager and the Tollcrab stay as they are.

## The table, worst first

"Dry" is the longest wait, in seconds, in which the boss lost next to nothing. "Won" is how often a decent bot wins with one life. "Far" is a
bot that stays 5 cells away. Before → after. A row is 27 fights, 3 with each hero, so a few seconds or 10% up or down are chance.

| Boss                                  | Seconds             | Dry                   | Won                   | Far: seconds      | Far: won        |
| ------------------------------------- | ------------------- | --------------------- | --------------------- | ----------------- | --------------- |
| Stenotaph                             | 204 → **100**       | 13.1 → 6.8            | 4% → 26%              | 239 → 158         | 0% → 7%         |
| ... full stop / what is written stays | 179 → 92 / 179 → 91 | 12 → 6 / 12 → 7       | 4% → 41% / 0% → 30%   | ? → 139 / ? → 145 | ? → 7% / ? → 7% |
| Hundredwight (81 fights)              | 94 → **79**         | 12.9 → 10.6           | 19% → 28%             | 200 → 177         | 11% → 4%        |
| ... bowls / plumb                     | 112 → 81 / 81 → 68  | 13 → 11 / 11 → 9      | 15% → 26% / 15% → 30% | not measured      |                 |
| Huffkin and Treble                    | 56 → **52**         | 5.6 → 5.5             | 26% → 41%             | 69 → 68           | 30% → 22%       |
| ... rope / umbrella                   | 65 → 68 / 64 → 59   | 6.1 → 6.0 / 5.1 → 4.9 | 22% → 30% / 41% → 48% | not measured      |                 |
| Eiderdowager / elastic / springs      | 52 / 60 / 52        | 4.7 / 4.9 / 3.9       | 7% / 11% / 11%        | 64                | 7%              |
| Tollcrab / guest / echo               | 34 / 33 / 33        | 3.2 / 3.1 / 3.3       | 37% / 41% / 44%       | 37                | 30%             |

## What changed, and why

- **Stenotaph:** what one struck while he rocked came back and made him deafer, and nothing showed it. Now up to three blows of one flurry
  count, and each after the first tips him over, as does one that meets him mid-attack. While he leans he has lost his page: nothing is
  written down, and all blows get through. Mere mashing won 1 of 54 fights.
- **Hundredwight:** he threw the hero up as he fell on his back, and was up again before anybody got across. Now that throw is the way to him. He
  gets up with a heave, so one has to leave in time. A good blow in the free pan turns him over whenever it takes him by surprise.
- **The pair:** whoever of them is struck while out of breath can't catch it, up to four times. So it pays to be near.
- **Bees** went through iron, stone and closed bellows. Now a lord who is closed feels a third of a sting. This is what you did from the left.
  It makes her own fights longer: 42 → 56 s with the pair, 50 → 67 s with the Hundredwight. It is a commit of its own, to be taken or left.
- Somebody's Husband gossips about what the lords fear now.

## How to see it

`docs/shots/boss-design/`: `openings.mp4` shows all three, `leans.jpg`, `thrown-across.jpg`, `on-his-back.jpg` and `out-of-breath.jpg` one each.
`npm run film stenotaph-leans hundredwight-over duet-gasps` films them anew, and `npm run judge weighHouse plain heroes` tells of one boss by hero.

## What is weak

1. The Hundredwight got better, not good: his longest wait is still 11 s, as he leaps to and fro. The witch needs 132 s (179 before). She
   plunges only after holding down for a while, which the bot hardly does.
2. The Stenotaph is still over the 80 s that the list allows the last lord, and takes the bellguard 126 s.
3. Staying away still wins half as often as daring with the pair. The list asks for a third.
4. Fights are won more often now. If that is too easy, let the balancer look at it: I left all numbers alone.
5. Nobody has played this by hand. I watched two whole fights, with a bot's keys, and the staged scenes in the browser. I can't hear the new sounds.
6. What a family has spent when it gets to each boss is a guess, but for the first.
7. The hunter and Nobody came into main as I finished, and aren't judged yet.

## Which kind of boss is missing

One that has to be **climbed**: as large as the hall, where each part of it is a place to stand, and its attacks move the floor. And one that
**runs away**, and is fought through several rooms.

## For AGENTS.md

- Under "Adding to the game": "**A boss:** answer the questions in `docs/design/bosses.md` first, and run `npm run judge <its room>` before and after."
- There too: "When a boss changes, change what `src/sim/folk/husband.ts` says of it."
