# A cake in the first castle

A player wanted cake in the tutorial: in a first run only a cake heals, and until now only chance brought one.

**In one sentence:** a cake heals you, and waits until you are hurt.

![Hurt, before the cake. Eaten: the bar fills, a green +16, the window turns to gold. Whole: the health shines, and the cake stays](../shots/cake/cake.jpg)

(The hero is pale here only because nothing may hurt it in the film.)

## What there is

- **Where:** in the band room, on the ledge that the drum throws one up to, right before the door to the guards. The first three
  fights lie before it, the fight with many behind it. It is the only way on, so everybody walks into the cake.
- **The window** over it shows somebody hurt, with the health over its head, who walks to a cake and has more. It has no keys, as
  walking is enough, and turns to gold once one has eaten.
- **Seen and heard at once:** the health fills, a green "+16" rises (of 63), and there are two bites and a chime, as before.
- **Whoever isn't hurt** leaves the cake there, and the health shines gold beside it: it is full. From the guards it is a few
  steps back through the door.
- **Every cake now waits**, in all castles. Before, whoever was whole ate it for nothing, and the lesson would have been untrue
  in the next castle. That makes the whole game a little kinder. By how much, I didn't measure. Pies still come by themselves.

## Measured

128 first heirs on each side, played by the bot `player`. The first run got no harder, but easier where many fell:

|                                       | before |  now |
| ------------------------------------- | -----: | ---: |
| get to the first lord                 |    12% |  19% |
| fall in the guard room                |     51 |   19 |
| fall in the giant's hall behind it    |     43 |   58 |
| ate a cake in the band room           |     12 |   98 |
| healed by all means, in whole healths |   0.08 | 0.27 |

## To know

- One gets up there with the plunge on the drum, which everybody has to do, and not with a basic jump. Then one only walks.
- Tried in the real game with keyboard and a made-up pad, put down on the ledge. No person has played it.
- `npm run film first-cake` films it. `npm run balance way` doesn't know the level `player`: I added that only for these numbers.
