# Spells to find, once more

There are eight again: six of the old seven, and two new ones. (The task spoke of eight old ones; there were seven.)
Pictures and a clip: `docs/shots/spells-2/`.

## What the critic found

- **What a spell does stood only on its lectern.** Now its own picture lies in the floor under whoever it would be good for, if it
  were cast at that moment, and only then. The Stitch shows it under two foes and more, the bathtub under whoever it would
  fall on, Take It Back under the hero while the splinters hang. No words. After three casts it is only half as bright.
  The sign of the spell glows more strongly at the same time, and the pause page says what both spells do.
- **Take It Back all but decided the boss.** Now its mirror cracks with each cast until the next room, and gives back half as much
  each time. The cracks are seen in its sign. So one chooses which hurt is worth it.

## Two at a time

A hero has room for a second spell, in the pocket. The key casts the one in the hand, and then they change places. Blows fill
the hand first, then the pocket. Take It Back comes out by itself when there is something to take back. Without this no two
spells could ever meet.

**Pairs that do something special:**

| First              | Then             | What happens                                                    |
| ------------------ | ---------------- | --------------------------------------------------------------- |
| A Stitch in Time   | Spring Cabbage   | One steps on it, and all that are sewn to it are flung          |
| A Stitch in Time   | Still Life       | One is framed, and all are held                                 |
| Somebody's Bathtub | The Wrong Way Up | The tub that stands there falls to the ceiling, and comes again |

## Each spell, judged

Won: of 120 fights of a bot against the bosses, with 2500 gold spent.

| Spell                                      | Won          |
| ------------------------------------------ | ------------ |
| None                                       | 75 %         |
| Take It Back, as it was                    | 91 %         |
| Take It Back, with its cracks              | 88 %         |
| A Stitch in Time                           | 87 %         |
| Spring Cabbage, now (before: 76 %)         | 80 %         |
| The Wrong Way Up                           | 77 %         |
| Still Life, Somebody's Bathtub, Paper Dart | 86 % to 87 % |
| Down to the Wick                           | 82 %         |

The last two rows, "as it was" and "before" were measured before `foes-3` came in, the others after it.

| Spell              | Its moment                         | Judgment                                                      |
| ------------------ | ---------------------------------- | ------------------------------------------------------------- |
| Paper Dart         | A foe near winds up                | Good: moves the hero, and pays for striking out of it         |
| Take It Back       | Right after a hurt                 | Good, now that it wears out                                   |
| Spring Cabbage     | A foe walks this way               | Was the weakest. It grows back twice now, so it holds a place |
| Still Life         | A foe stands before the hero       | Good                                                          |
| Down to the Wick   | Half of the health lost, foes near | Good                                                          |
| Somebody's Bathtub | A foe stands where it falls        | Good                                                          |
| A Stitch in Time   | Two foes or more, or a heavy one   | New. The only one that joins foes: what hurts one hurts all   |
| The Wrong Way Up   | Two foes or more, or a heavy one   | New. The only one that turns the room: all fall up, then down |
| Encore             | -                                  | Cut: the find Echo in a Jam Jar does the same                 |

A test casts each of them with each of the nine heroes.

Five more were made, tried and taken out again, as the game needs less rather than more: Long Carpet, Somebody Else's Hat, Same
Door Twice, A Tree, Suddenly and The Other One. They are in the commits `64c7f354` to `e0a663b6`, if one is wanted back.

## Looked at twice, and mended

1. The thread of the Stitch ran across the faces of foes. It goes through them lower down now.
2. Down to the Wick showed itself in every fight. Now only when half of the health is lost.
3. The cabbage was gone after one foe. It grows back twice, but slowly, so it can't juggle one.
4. A cabbage planted over a hole without a floor fell for ever. A bot found that.
5. Nothing told of the spell in the pocket. It has a small window at the sign.
6. That window was nearly black while the spell in it was empty.
7. Nothing showed that the mirror was worn. Its sign has cracks.
8. The pause page told of one spell only.
9. The bar on that page ran through the text of the spells.
10. The two new spells had no sounds of their own.

## What is weak

- Nobody has played it with their hands. The numbers come from a bot, which doesn't plan pairs. With 120 fights, a difference of
  under about 8 of 100 may be chance.
- The Wrong Way Up does little against a boss that is alone, as nothing so heavy falls.
- That the spells change places with each cast has to be found out. The small window at the sign shows which comes next.
- The sounds of the two new spells are made as those of `sounds-2`, but nobody has listened to them.

## For a person to judge

1. Do the pictures in the floor help, or are they one thing too many in a full room?
2. Is it right that one can't choose which of the two spells comes next?
3. Is Take It Back still worth taking, now that it cracks?

## Shared files touched

`src/sim/`: `conjure.ts`, `state.ts` and what takes a spell from a lectern. `src/draw/`: `view.ts` (one layer), `foes.ts` (they hang
head down), `hud/spell.ts`, `pages/pause.ts`. `src/sound/spells.ts`, `scripts/balance.mjs`. New: `src/draw/aims.ts`.

## For AGENTS.md

Under "Adding to the game":

> **A found spell:** `src/sim/spells/` and `src/draw/spells/`, a note in `src/sound/spells.ts`, a test in `test/sim/spells/` and a
> line in `scripts/balance.mjs`. Its `aims` tells where it would do good if it were cast now, and the drawing shows that in the
> floor: so give it a moment of its own. `spell.ts` holds what spells share. `everyHero.test.ts` casts it with every hero.
