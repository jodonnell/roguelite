# The Tallboyar, animated

Nothing of him turns red any more. His hands, his drawers and his face tell each attack, and the last sign is always the same:
0.2 s before every blow he shuts his eyes, gulps, and two teeth meet. That can be heard too.

![before](../shots/anim-tallboyar/before.jpg)
![now](../shots/anim-tallboyar/now.jpg)

1. **Wakes:** his eyes open from the floor to his hat, and each drawer has a good yawn.
2. **A drawer shuts:** it starts, opens a mouth full of keys with a stocking for a tongue, and snaps. All the others stare at it.
   Then it chews, though nobody is in there.
3. **Grabs:** a mitten walks through the air on its fingers, stops with a start, draws back, grows and opens like a beak.
4. **Claps:** two mittens, one yellow and one pink, go far apart and stand upright. If they only catch each other, they tug.
5. **Slaps:** the hand goes up over his hat, and he takes aim with one eye shut. In his own face, it flattens his nose.
6. **Leans:** in four heaves, and with each all eyes squeeze shut. His other hand holds on to the wall and slips, finger by finger.
   When it lets go, all linen jumps, and then he is giddy.
7. **Bites:** whoever stands on his lip stands in his open mouth, with teeth above and below and his moustache up at his brows.
8. **Lets go** fast, with a smear of the mitten's own wool behind it. The sleeve ripples as the hand is stopped.
9. **Between:** he breathes from below to the top, hiccups, blinks, sniffs, and chews on his moustache.
10. **Sounds** go with it: soft fingers, a squeak as he notices, a creak and a breath, four heaves, the gulp.

| | before | now |
| --- | --- | --- |
| wind-up: shuts, grabs, claps, slaps, leans | 1.0, 1.2, 1.3, 1.2, 1.4 s | 1.3, 1.4, 1.5, 1.5, 1.5 s |
| part of the picture that changes from aiming to the last sign: grabs, claps, bites | 3, 4, 18% | 7, 12, 46% |
| size of a hand, which is what it hits | 144 x 92 | 176 x 108, and upright as it claps 124 x 144 |
| how far the hall leans | 180 | 270 |
| `player` bot, 54 fights: seconds, lives lost, won | 53, 0.9, 59% | 52, 0.9, 59% |
| a frame, mean of four attacks, no graphics card | 74.0 ms | 75.7 ms (+2%) |

A grabbing hand flies faster (26 from 18), as it comes from farther away. His health, damage, locks and rests are as they were.

Weak, and to know:
- He is **about as hard as before, not kinder.** The bot jumps by the rules and doesn't look, so I can't say what a player gains by seeing more.
- Once knotted, the two mittens are a bit of a tangle as somebody stands on them.
- Nobody has heard the sounds: only their tests have listened. I saw him in films, step by step, and not in play.
- The rings and the words "clap!" and "slap!" when he hurts himself were there before, and I left them.

`npm run film tallboyar-claps` (or wakes, shuts, grabs, knot, slaps, leans, bites) shows it.
