# Overdue, animated

![Before](../shots/anim-overdue/before.jpg)
![Now](../shots/anim-overdue/now.jpg)

## What it does now

1. It is a third bigger: a stout librarian's ghost whose gown swims behind her in flounces and ends in a wisp of light.
2. While it waits, it reads its bill, pushes up its glasses or lays a finger to its lips.
3. It turns round with its whole body, head first and the train last.
4. When it notices the hero, it looks up over its glasses and rears up.
5. It points at the hero, and from then on it no longer turns: where it points is where it goes.
6. The train rolls up behind it like a spring. It holds its breath and trembles.
7. The last sign is both hands flung open and a gasp, a quarter of a second before it goes. In all: 1.2 s, was 0.8 s.
8. It sweeps flat and straight, with a smear of its own glass in the first steps.
9. Then it hangs there, worn out, its eyes in spirals, and puffs three times. It can be hit all that while, at its train too.
10. With the gold it flees with the sack under its arm. Its sounds go with each move: two tsks, a rising moan, the gasp, the puffs.

## Numbers

- Motion sheet: told 12 % before, 40 % now. Alive 19 %, now 22 %.
- Only the flat line of its body hurts, and only in the sweep. The time in which a jump clears it went from 14 to 18 steps.
- The `player` bot, before and now:
  - against one: 15.3 and 7.1 health lost, 99 % and 96 % won, 8.9 and 8.5 s.
  - against two: 23.7 and 19.0 health lost, 98 % and 99 % won.
  - 144 fights in six rooms of the Quiet Floor: 35.4 and 28.7 health lost, 81 % and 90 % cleared, 21.0 and 20.8 s.
- Five in a room cost about 0.2 to 0.3 ms more of a frame of 6.5 ms: 3 to 5 %. This is added up from its parts, as whole frames
  varied too much here to measure it directly.

## Shared lines that I touched

- `figure.ts`: a foe with `tells` no longer turns red in a wind-up that no blow stops. This holds for each foe with `tells`.
- `lightsOut.ts`: the pair holds as long as the new wind-up. `levels.ts`: its loudness. `scenes.ts`: three film scenes.
- Matron Hush wears the new glass: her comb, her sweep and her trick were fitted to it.
