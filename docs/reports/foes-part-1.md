# Two new foes Below Stairs

Clip: `docs/shots/foes-part-1/both.mp4`, with three pictures beside it. Both live in part 1 only.

**The Inglecrook** is a potbellied stove with a crooked pipe. It opens its door and draws in the whole kitchen: you, loot,
lighter foes, and whatever is thrown. Its mouth burns all who get there, foes too.
Run or dash against it, or get behind it. Best: hit it from the front while it is open, and the door slams in its face.
Or let it swallow a Sloshpot's blot. Then it coughs for two seconds, and blows hurt it twice as much.
When it falls, its pipe topples and its last breath goes up in rings. It stands in the Sunken Kitchen.

**The Yolkel** is an egg in its cup, with a tea towel for a cape and a spoon for a sword. It does nothing to those who stay on the
ground. When you jump, it jumps too, to where you come down, and a red mark on the floor shows where that is.
Lead it onto other foes: it hurts them. Each landing cracks it further, so blows hurt it more, and it can't get up for a while.
When it falls, it is a fried egg. It stands under the giant's table.

**How to see them**

- `npm run film stove-slammed stove-choked egg-led fall-inglecrook fall-yolkel`
- In the game, with any hero: `/?debug&seed=5`, begin, and in the first room put this into the console. For the egg: `yolkel`, 62 and 96.
  `{ const { run } = game.screen; const any = run.rooms.flatMap((r) => r.foes)[0]; run.rooms[run.at].foes.push({ ...structuredClone(any), kind: "inglecrook", width: 84, height: 118, health: 44, id: 900, x: run.hero.x + 250, y: run.hero.y - 20 }) }`
- By playing: the Yolkel comes with the 9th heir, the Inglecrook with the 10th, whose page had no foe yet.

**What is weak**

- Only the bots of the tests and scripted films have played them. How strong the draught feels in the hands is a guess: `DRAWS` in `src/sim/foes/inglecrook.ts`.
- Nobody has listened to their voices. The tests say only that a warning lasts as long as its wind-up.
- They come late. If you like them, move them to earlier pages in `almanac.ts`.
- The Yolkel's red mark is half hidden behind a hero who stands on it.
- Neither has a champion or a pair of its own yet.
- The Yolkel breaks as plain glass does. An eggshell could have a sound of its own.

**For AGENTS.md**, under "A foe": it also needs its name in its part in `src/sim/parts.ts`, or it is met nowhere, and a page in
`src/sim/almanac.ts`. What it is made of goes in `src/sim/foes/madeOf.ts`. `npm run sheets foes <name>` shows all its poses.
