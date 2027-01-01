# Plain words

`npm run words` lists every text that explains something. I held each against its rule in `src/sim/` and rewrote those that
were unclear or wrong. First what one gets, with a number; then the joke. It is "enemy", "hit", "die" and "boss" everywhere.
No rule or number has changed. Tests now hold that a quirk's text names what it costs.

| Text | Before | Now |
| --- | --- | --- |
| Takes It for a Play | Hits and kills earn applause and gold. A hurt gets a boo. | Every hit earns applause. More applause, more gold per kill. Get hurt: boo! 10% less health. |
| Hears a Waltz | Hits on the third beat do nearly double. | Every third beat, hits do 75% more damage. On the others, 15% less. |
| The gate | and it hits 18% harder | Enemies hit 18% harder, with 36% more health |
| War Horse, knack | Rear, gallop, full tilt, and stamp to a stop | Gallop. Press again to go faster, and at full speed to stop |
| Magpie, attack | Hold to stab, best from behind | Hold to stab: 4 times the damage from behind or above |
| Helping Hand | Your hero's spell calls a giant's hand. | Hit with your knack: a giant's hand follows. |
| Eggshell Crown | Every hit is a crit until you're hurt. | Every hit does double damage until you're hurt. |
| The Clock That Runs Late | Kill within 6 seconds: your wound heals. | Hurt? Kill within 6 seconds to undo it. |
| Wardrobe | needs 8 hits to fell you | kills you in 8 hits |

**Pages.** "Choose your hero" now always says what the hero does; the tale is only on the page after it. On the pause page,
long words about a quirk go over two lines instead of shrinking. With two long quirks, the hero's own line gives way.

## Rules that no short sentence can say

| What | Where (`src/sim/`) | Why it is hard | Simpler |
| --- | --- | --- | --- |
| Takes It for a Play | `quirks/onStage.ts` | applause fades, and turns into gold only at a kill | each kill without a hurt pays 1 gold more |
| Gifted Napper | `quirks/goodNapper.ts` | a wait, a limit per room and a slow waking | no slow waking |
| The Sore Loser | `candles/soreLoser.ts` | not in rooms with one or two enemies | in every room |
| Moon in a Bucket, One Skittle | `finds/` | heavy enemies are exempt, and nothing shows which are heavy | show it, or exempt only bosses |
| Falling Piano, Long Second, Helping Hand | `finds/` | each rests for seconds that no text tells | show the rest at the find |
| Leaky Bottle | `finds/leakyBottle.ts` | heals slowly, and not for 1.5 seconds after a hurt | drop the pause |
| Backtalker | `finds/backtalker.ts` | the echo comes late, hits you too, and only 4 at a time | let it hit only enemies |
| Take It Back | `finds/takeItBack.ts` | gives half as much with each cast | always the same |
| Magpie's stab | `heroes/knacks/marks.ts` | 4 times from behind, above, or after a dash through | only from behind |

**Left alone.** The jokes of the 32 pieces of gear are shown nowhere: show or delete them. Words during a run (the strip of
tips) I only read, and saw in no picture. Nobody new to the game has read any of this yet.
