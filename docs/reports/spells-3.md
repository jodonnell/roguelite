# Three more spells to find

There are eleven now. Pictures and a clip: `docs/shots/spells-3/`.

| Spell                  | What it does                                                             | Its moment                     |
| ---------------------- | ------------------------------------------------------------------------ | ------------------------------ |
| A Flight of Footstools | Six stools in slippers. One throws the hero up at once, the others come  | Falling, with no jump left     |
|                        | for each jump in the air. Each then falls on whoever is below            |                                |
| Afraid of Its Shadow   | A foe's shadow gets up and faces it. When the foe strikes, so does the   | A foe winds up                 |
|                        | shadow: as hard as that foe is strong. Then it lies down again           |                                |
| The Second-Best Teeth  | Out of a glass of water. They bite everybody by turns, and grow with     | Two foes or more, or a boss    |
|                        | each bite, up to a great CHOMP. They beg your pardon                     |                                |

- The stools that are left trot over the hero's head, so they are counted, not told.
- The shadow stops the blow of a light foe and throws it back. No guard helps, as it has the same one. A boss is only hurt.
- The teeth go to whoever was bitten least. They don't move a boss.

## How to see them

- `npm run film spellStools spellShadow spellTeeth`: the bellguard in the room `bookStairs`.
- By hand: `/?debug&seed=5`, then in the console `game.screen.run.spell = { name: "secondBestTeeth", effort: 999 }`, and F.
  The others are `flightOfStools` and `afraidOfItsShadow`.

## Looked at, and mended

1. The glass of the teeth was hidden behind the hero. It stands further ahead, and is larger.
2. The teeth went to and fro between two foes, and left out the third.
3. The shadow threw its foe at the hero, and was too dark. It stands face to face now, with a pale edge.
4. The shadow of a boss hid the hero. It is no larger than the boss now, and fainter.
5. The stools that were left hid behind cape and sword.

## How strong they are

The bots are still at it. (No numbers yet.)

## What is weak

- Nobody has played them by hand, and nobody has listened to the sounds. They are made, and only their code was run.
- With six stools a hero gets nearly anywhere in a room, also past what a jump was meant to be hard for. That is what it is for,
  but a secret that is only high up is no longer one.
- The bot doesn't climb with the stools, so its number says little about them.
- A foe that is felled takes its shadow along, with the blows that were left.

## For AGENTS.md

It has no line on found spells yet. The one in `spells-2.md` still holds. Add to it: "and a scene in `scripts/film/scenes.ts`".
