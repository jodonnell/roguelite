# A cake in the first castle

A player wanted cake in the tutorial: in a first run only a cake heals, and until now only chance brought one.

**In one sentence:** a cake heals you, and waits until you are hurt.

![Hurt, before the cake. Eaten: the bar fills, a green +16, the window turns to gold. Whole: the health shines, and the cake stays](../shots/cake/cake.jpg)

(The hero is pale here only because nothing may hurt it in the film.)

## What there is

- **Where:** in the band room, on the ledge that the drum throws one up to, right before the door to the guards. Three fights
  lie before it, and the fight with many behind it. It is the only way on, so everybody walks into the cake.
- **The window** over it shows somebody hurt, with the health over its head, who walks to a cake and has more. It needs no keys,
  as walking is enough. It turns to gold once one has eaten, like the others.
- **Seen and heard at once:** the health fills, a green "+16" rises, and there are two bites and a chime. All of that was there
  before. The first hero has 63 health, so it is a quarter of it.
- **Whoever isn't hurt** leaves the cake where it is, and the health shines gold beside it: it is full. The cake is still there
  for who comes back from the guards, through the door and a few steps to the left.
- It is there every time, in the first castle only.

## Changed everywhere

**Every cake now waits**, not only this one. Before, whoever was whole ate it for nothing. Had I done it only here, the lesson would
have been untrue in the next castle. It makes the whole game a little kinder, by how much I didn't measure. Pies still come by themselves.

## Measured

The bot `player`, 128 first heirs before and after:

|                                    | before |  now |
| ---------------------------------- | -----: | ---: |
| get to the first lord              |    12% |  19% |
| fall in the guard room             |     51 |   19 |
| fall in the giant's hall behind it |     43 |   58 |
| ate the cake of the band room      |      - |   98 |
| healed by all means, of one health |   0.08 | 0.27 |

So the first run got no harder. It got easier where many fell, and the lord is still far off.

## To know

- One gets up to the ledge with the plunge on the drum, not with a basic jump. That is the way on for everybody, and the window for
  it hangs beside it. From the guards' side one only walks.
- I tried it in the real game with keyboard and with a made-up pad, put down on the ledge. No person has played it.
- `npm run film first-cake` films both. `npm run balance way` doesn't know the level `player`: I added it only for these numbers.
