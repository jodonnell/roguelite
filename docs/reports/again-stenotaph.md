# The Stenotaph remembers

Once a family has won against him twice, he comes with an idea about every second time. The first two fights are as they were.
What he thought of is written on his book before he looks up, and a sign for it is on the empty plate on his chest.

| He says                              | What is new                                                                        | The answer                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| "You go on and on. Full stop."       | A drop falls where you were, and all you have written is said at once              | Strike him while the drop swells, and be out of the ring and your own strokes |
| "Today, only what is written stays." | He strikes out the whole hall but for one clean column: where your echo will stand | Go to your echo, for once, and not away from it                               |

- An idea takes the place of the cross, and is at least every fourth thing he does. He goes right on after it.
- On the mirrored page (the second), "stays" isn't used: the echo is too far away there. He fights as ever on it.
- The clean column is where the hero was just before he began. A test has each of the nine heroes run away from it first
  and come back in time. The warhorse in full gallop needed the longest, and set the length of that wind-up.
- He leaves 60 gold more, beside his usual 240.

## How to see it

Open `/?debug&seed=5`, and on the title write this into the console:
`game.legacy.wins = 2; game.legacy.bosses = 10; game.legacy.deepest = 4; game.legacy.family.push({ name: "Ada", hero: "bellguard", quirk: "storyteller", gold: 0, rooms: 1, hasWon: true })`.
On the page of the hen take the small door to the gate, and there the top storey. His hall is at the end of that part.
For one idea for certain, once in his hall and before he looks up:
`foe = game.screen.run.rooms[game.screen.run.at].foes[0]; foe.clerk = { ...foe.clerk, idea: "stop" }`, or `"stays"`.
Pictures and a clip are in `docs/shots/again-stenotaph/`.

## Measured

A decent bot, 80,000 gold spent, 5 fights with each hero, so 45 in each row: 10% more or less can be chance.

| Fight                                     | Won | Seconds of a won fight | Times hit |
| ----------------------------------------- | --- | ---------------------- | --------- |
| as ever                                   | 71% | 118                    | 10.2      |
| full stop, before its wind-up got shorter | 84% | 120                    | 9.7       |
| stays                                     | 73% | 127                    | 10.6      |

Each hero won at least one fight in each row. **So for bots he isn't harder, only different.** Grandmother and magpie win the least,
as they do against him anyway.

## Weak

- Whether the second line tells enough before one has seen the column once, only a person can say.
- Beside him it gets crowded, as it always did: the ring of the stop, your strokes and the echo lie over each other.
- On its second page the fight with "stays" has nothing new.
- The full stop is a kind attack for whoever strikes in time: it gives the echo at once, and that is why bots like it.

## For whoever joins this

`run.wins` counts wins of the whole castle, which is how often _he_ fell. The other lords need a count of their own.
Nothing has to be changed in AGENTS.md.
