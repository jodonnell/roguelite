# The Stenotaph remembers

Once a family has won against him twice, he comes with an idea about every second time. The first two fights are as ever. What he thought of is written on his book before he looks up, and a sign for it is on the empty plate on his chest.

| He says                              | What is new                                                                        | The answer                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| "You go on and on. Full stop."       | A drop falls where you were, and all you have written is said at once              | Strike him while the drop swells, and be out of the ring and your own strokes |
| "Today, only what is written stays." | He strikes out the whole hall but for one clean column: where your echo will stand | Go to your echo, for once, and not away from it                               |

- An idea takes the place of the cross, and is at least every fourth thing he does. He leaves 60 gold more than his 240.
- On the mirrored page (the second), "stays" isn't used: the echo is too far away there. So that page has nothing new.
- A test has each of the nine heroes run away from the clean column first, and come back to it in time.

## How to see it

Open `/?debug&seed=5`, and on the title write this into the console:
`game.legacy.beaten = { recordHall: 2 }; game.legacy.wins = 2; game.legacy.bosses = 10; game.legacy.deepest = 4; game.legacy.family.push({ name: "Ada", hero: "bellguard", quirk: "storyteller", gold: 0, rooms: 1, hasWon: true })`.
On the page of the hen take the small door to the gate, and there the top storey. His hall is at the end of that part.
For one idea for certain, once in his hall and before he looks up:
`foe = game.screen.run.rooms[game.screen.run.at].foes[0]; foe.clerk = { ...foe.clerk, idea: "stop" }`, or `"stays"`.
Pictures and a clip: `docs/shots/again-stenotaph/`.

## Measured

A decent bot, 80,000 gold spent, 5 fights with each hero, so 45 a row: 10% more or less can be chance.
"Stays" was measured before the last merge of main, and "as ever" both before and after it.
Each hero won at least once in each row. **For bots he is different, but not measurably harder.**

| Fight     | Won | Seconds    | Times hit |
| --------- | --- | ---------- | --------- |
| as ever   | 71% | 118 to 124 | 10.2      |
| full stop | 80% | 114        | 9.6       |
| stays     | 73% | 127        | 10.6      |

## Weak

- Whether the second line tells enough before one has seen the column once, only a person can say. Beside him it is crowded.
- `run.wins` counts wins of the whole castle, which is how often _he_ fell. The other lords need a count of their own.
- The clip was made when the wind-up of the full stop was a sixth of a second longer. AGENTS.md needs no change.
