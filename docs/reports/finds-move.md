# Finds that change how one moves

![The carpet](../shots/finds-move/carpet.jpg)
![The mat, with thunder in a sock](../shots/finds-move/mat.jpg)
![The mirror](../shots/finds-move/mirror.jpg)
![The nail, with a moon in a bucket](../shots/finds-move/nail.jpg)

[A short clip of all four](../shots/finds-move/moves.mp4). All of these are staged: finds and foes were put together for them.

| Find                        | Direction | What the card says                                                                    | Good with                                                                                                            |
| --------------------------- | --------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| The Flighty Carpet          | Helpers   | Dash in the air: a carpet catches you. Leave it, and it drops on enemies.             | **Kettle:** steam on it throws a jump higher. **Shadow:** enemies run under it.                                      |
| The Welcome Mat             | Spells    | Land on enemies: bounce, and charge your spell. Hold jump to bounce higher.           | **Thunder in a Sock:** each landing calls lightning. **Shush:** bounce over the frozen, and freeze them again.       |
| The Mirror That Answers Back | Thorns    | Dash through an attack to send it back. Works on shots, too.                          | **Crown:** it stays whole. **Moon:** whoever gets it back floats up.                                                 |
| A Nail in the Sky           | Crits     | Hits in the air hold you up. Until you land, further hits are crits.                  | **Moon:** they float up, and one stays there with them. **Sock:** each further hit calls lightning.                  |

- The cards tell of these eight pairs. `test/sim/finds/moves.test.ts` plays each of them.
- The carpet holds for 4 seconds, and wraps up the first light foe that it falls on. One can dash on from it to the next one.
- The mirror answers wind-ups and strikes only. Bumping into an idle foe still hurts, and so do traps. So the upgrade that makes
  every dash safe is still worth its gold.

**See it:** `/?debug&seed=5`, begin a run with any hero, and type `game.screen.run.finds.has.push("flightyCarpet")` in the console
(or `welcomeMat`, `answeringMirror`, `skyNail`). Or `npm run film move-`, and `npm run sheets scenes skyNail` for the cards.

## What is weak

1. No person has played them, and the bots weren't measured with them. Strengths are set by comparing with the other finds.
2. The nail may be too strong for whoever hits fast. If so, lower `NAIL_HOLDS`.
3. A comet and the mirror get in each other's way: the comet hits first, and there is no attack left to send back.

Mended after looking: a mat that looked like a hat, a thin carpet, a mirror gone too soon, a nail behind tall heads, and a foe that
never woke as long as one bounced on it.

## For others

- `test/sim/quirks/castle/first.test.ts` (warhorse) failed once at GitHub, for time alone: 61.5 s of 60. It did so on main
  (2632a66) too, and takes 47 s here. The castle is won.
- **AGENTS.md** has nothing on finds. Beside what `finds-3.md` proposes: "`takes` of a find can take a hit for the hero, and `meets`
  comes before a touch hurts. What can be stood on is held in `run.ts`, before the blows, or a plunge onto it does nothing."
