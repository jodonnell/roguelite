# The Eiderdowager, once more

Once a family has beaten her twice, she comes about every second time with one new idea. She says it in one line as she wakes.
The first two fights are as they were, to the last random number. A fight with an idea pays a quarter more.

- **"I have had elastic sewn in."** A lilac and cream band hangs from her tail. She buttons it to a wall before she dives. After the dive it
  goes tight, and pulls her back through the whole hall, tail first. Jump a second time, or strike the band while it is tight: "twang!", and
  she lies open. She dives in every phase now, not just the first.
- **"I have had the floor sprung."** The floor is a mattress, and the pillows that she throws stay on it. They harm nobody there, but when she
  drops, all of them fly up. Red columns show where. Clear them away before, stand between them, or bat one at her while it is in the air.

## How to see it

- `npm run film again-` makes films of both. A clip and pictures are in `docs/shots/again-eiderdowager/`.
- In the game: start with `/?debug`, and before you enter her hall (`dryingLoft`), type
  `game.screen.run.left = { hasWon: false, beaten: { dryingLoft: 2 } }`. It is drawn from the seed whether she has an idea, and which.

## What the bots say

Decent bots, all nine heroes. The first two rows are real fights, the last is with a hero that can't die, to count what it loses.

|                                                   | as before     | elastic       | springs       |
| ------------------------------------------------- | ------------- | ------------- | ------------- |
| won, 14000 gold spent (about 50 fights each)      | 22%           | 22%           | 18%           |
| won, 30000 gold spent (36 fights each)            | 75%           | 67%           | 67%           |
| lives lost in a whole fight, and how long it took | 2.7, 53 s     | 2.3, 54 s     | 2.9, 51 s     |

Each hero won against each idea at least once in 4 fights with 30000 gold. All nine are also tested to jump the pull of the elastic.

## What is weak

- **They are hardly harder, for a bot.** These differences are within chance. The springs may be a little harder; the elastic is not, as bots
  jump the pull nearly every time (it hurt them twice in 36 fights). A person has to learn it first. Play it before turning any number.
- 4 fights for each hero and idea show that it can be won, and not which hero has it hardest. The angler won only 1 of 4 with either.
- She has the same line each time for an idea, and no new music.

## For others

- Beaten lords are counted in `src/sim/again.ts`, and kept with each ancestor as `beaten`. It works for any lord. Other "again-" jobs may
  have built a count of their own: join them into one.
- For AGENTS.md, under "Adding to the game": **An idea of a lord**, for families that have beaten it twice: ask `hasIdea(run)` of `again.ts` as
  it wakes, and keep the idea in `foe.idea`. What it does is in a file next to the lord (`eiderdowagerIdeas.ts`), what it brings along is a
  piece of furniture of the same name, and its line is drawn with that (`herLine.ts`).
