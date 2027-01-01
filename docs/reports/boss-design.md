# The boss designer, round 2

Round 1 mended the Stenotaph, the Hundredwight and the pair: its report is in git, at "Done: boss-design". This round was the hunter, the
secret lord, the Eiderdowager and the Tollcrab. No health or damage was changed.

## Measured with bots, before → after

81 fights a row, 9 with each hero, by a decent bot with one life, so about 11% up or down is chance. "Dry" is the longest wait, in seconds,
in which the boss lost next to nothing.

| The hunter has learned | 0       | 1       | 3       | 4       | 6       |
| ---------------------- | ------- | ------- | ------- | ------- | ------- |
| Won before (27 fights) | 44%     | 41%     | 59%     | ?       | 44%     |
| Won after              | **47%** | **43%** | **35%** | **35%** | **25%** |

Who knows its trap wins 37% instead of 25% with 6 learned. A duel takes half a minute, as before.

| Boss                          | Seconds                | Dry                     | Won                    |
| ----------------------------- | ---------------------- | ----------------------- | ---------------------- |
| Nobody                        | 85 → (being measured)  | 18.2 → (being measured) | 33% → (being measured) |
| ... the beekeeper             | 162 → (being measured) | 59 → (being measured)   | ? → (being measured)   |
| ... the magpie                | 113 → (being measured) | 25.6 → (being measured) | 0% → (being measured)  |
| Eiderdowager                  | 56 → 53                | 4.8 → 4.5               | 9% → 16%               |
| ... the warhorse              | 39 → 36                | 3.7 → 3.4               | 11% → 44%              |
| ... a poor family (54 fights) | 74 → 69                | 5.4 → 5.1               | 4% → 11%               |
| Tollcrab / with a poor family | 35 / 37                | 3.4 / 3.5               | 42% / 22%              |

## What changed, and why

- **The hunter.** Its old tricks hit for 16 and took the place of strikes of 44: so the more it knew, the kinder it was. Now they join its
  strikes. With each heir it learns one: its **rush comes back** (jump again, or hit it as it skids); coins roll from where it lands;
  a **purse that is a trap** (its hands are before the gold: wait until they are gone, then it is open); a **hat**, and it attacks on
  while that flies (strike the hat back); two hats; a **rain of gold that it dives out of**. The trap comes more often the more it knows.
  The extra strikes in a go are gone. Somebody's Husband tells of the trap.
- **Nobody** was a long wait for whoever couldn't get behind the lamp. Now the glove that has slapped lies there for a moment: strike it, and he
  snatches it back with the lamp on it. Once caught, he waits until the hero has come across. The lamp no longer sticks in corners.
  Nothing in the game tells of him.
- **The Eiderdowager.** Is the slog gone? For most heroes, the warhorse too: she is open 94% of the time, and the longest wait is 5 s. Her honk was what
  was left of it: it took the longest, hit the most, and one could only dodge. Now it can be **struck back down her throat**, and she
  lies there. The bellguard and the miller of a poor family still need 112 and 96 s.
- **The Tollcrab** stays as it is: short, open and fair to all.

## How to see it

`docs/shots/boss-design/`: `hunter-and-honk.mp4`, `hunter-turns.jpg`, `hunter-baits.jpg`, `hunter-throws.jpg`, `honk-back.jpg`. Films:
`npm run film hoard-turns hoard-baits hoard-throws hoard-rains dowager-honk bed-glove`. `node scripts/balance.mjs cunning` plays the duels.

## What is weak

1. Nobody has played this by hand, and I can't hear the sounds. Bots foresee a blow, so a human feels the turning rush and the trap more.
2. Three and four things learned are equally hard: the hat adds variety there, not danger.
3. The Eiderdowager is won least of all lords, and the doorward never beat her here. With the poor bellguard she is long.
4. Nobody is still being measured after his last change.
5. Of the Hundredwight, what round 1 said still holds: his longest wait is 11 s.

## Which kind of boss is missing

One that has to be **climbed**: as large as the hall, where each part of it is a place to stand, and its attacks move the floor. And one that
**runs away**, and is fought through several rooms.

## For AGENTS.md

- Under "Adding to the game": "**A boss:** answer the questions in `docs/design/bosses.md` first, and run `npm run judge <its room>` before and after."
- There too: "When a boss changes, change what `src/sim/folk/husband.ts` says of it."
