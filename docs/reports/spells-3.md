# Three more spells to find

There are eleven now. Pictures and a clip: `docs/shots/spells-3/`.

- **A Flight of Footstools**, for falling with no jump left. Six stools in slippers: one throws the hero up at once, the
  others come for each jump in the air. Each then falls on whoever is below.
- **Afraid of Its Shadow**, for a foe that winds up. Its shadow gets up and faces it. When the foe strikes, so does the
  shadow, as hard as that foe is strong.
- **The Second-Best Teeth**, for two foes or more, or a boss. Out of a glass of water they bite everybody by turns, and grow
  with each bite, up to a great CHOMP. They beg your pardon.

- The stools that are left trot over the hero's head, so they are counted, not told.
- The shadow stops the blow of a light foe and throws it back. No guard helps, as it has the same one. A boss is only hurt.

## How to see them

- `npm run film spellStools spellShadow spellTeeth`: the bellguard in the room `bookStairs`.
- By hand: `/?debug&seed=5`, then in the console `game.screen.run.spell = { name: "secondBestTeeth", effort: 999 }`, and F.
  The others are `flightOfStools` and `afraidOfItsShadow`.

## Looked at, and mended

1. The glass of the teeth was hidden behind the hero. It stands further ahead, and is larger.
2. The teeth left out the third foe. They go to whoever was bitten least now.
3. The shadow threw its foe at the hero, and was too dark. It stands face to face now, with a pale edge.
4. The shadow of a boss hid the hero. It is no larger than the boss now, and fainter. (Not filmed again since.)
5. The stools that were left hid behind cape and sword.

## How strong they are

Bots with each spell, in 200 fights with the five bosses, won: shadow 23 %, teeth 21 %, stools 20 %. Two of the older
spells, measured the same way: Still Life 19 %, Spring Cabbage 19 %. So none falls out of line, and no number was changed.

## What is weak

- Nobody has played them by hand, and nobody has listened to the sounds. They are made, and only their code was run.
- With six stools a hero gets nearly anywhere in a room, also past what a jump was meant to be hard for. That is what it is for,
  but a secret that is only high up is no longer one.
- The bot doesn't climb with the stools, so its number says little about them.

## For AGENTS.md

It has no line on found spells yet. The one in `spells-2.md` still holds. Add to it: "and a scene in `scripts/film/scenes.ts`".
