# Nobody acts

He is too shy to look at whom he hits. **The last quarter of a second before each blow is always the same: his hat falls over his
eyes, and both go out**, in the light and in the dark. From then on his glove no longer follows the hero.

1. **Every blow** begins with a start: his hat jumps, his eyes go wide, a button rings.
2. **Slap:** he dips, then draws himself up tall and thin, with an open hand over the hero. It falls with four long fingers behind it.
3. **Wipe:** one glove walks off on two fingers and makes a fist at the wall. He leans far back, and holds on to his hat.
4. **Clap:** he wraps himself up, then opens his coat like wings, and the lamp in him shines.
5. **Flick:** he crouches, shuts one eye, and cocks a finger at the lamp.
6. **Light on his face:** he stares, hides behind his hands, peeks over them once with one eye, and hides again.
7. **After a blow** he goes too far, looks whether it did anything, and sinks down like a tent, panting.
8. **Idle** he looks at the hero, glances over his shoulder, sinks into his collar, or drums with his fingers.
9. The coat hangs from his shoulders and swings on, and the empty sleeves reach for the gloves, which now have jointed fingers.
10. With the lamp in him he stands beside the hero, no longer over them, so neither hides the other.

![Before: slap, wipe, clap](../shots/anim-secret/before.jpg)
![Now](../shots/anim-secret/now.jpg)

| Measured                                                  | Before        | Now           |
| --------------------------------------------------------- | ------------- | ------------- |
| Outline at the end of a wind-up differs: slap, wipe       | 35%, 27%      | 74%, 70%      |
| The same: clap, flick                                     | 37%, 31%      | 65%, 86%      |
| Wind-ups that hurt                                        | 0.5 to 0.7 s  | 1.0 to 1.1 s  |
| `player` bot, 45 fights: won, his health left             | 4%, 65%       | 7%, 51%       |
| `player` bot, healed until he falls, 27: health bars lost | 4.1           | 2.9           |
| `decent` bot, 27 fights: won, health bars lost            | 81%, 0.43     | 81%, 0.53     |
| A whole frame of a fight with him, drawn without a card   | 130 to 138 ms | 130 to 135 ms |
| He alone, and five of him (there is only ever one)        | 23, 58 ms     | 24, 64 ms     |

- The flick lasts 0.8 s, and wind-ups no longer get shorter on later pages. What can be struck of him stretches along with his coat.
- His glass is about a seventh larger. The red, the rings, "Look away!" and "Who did that?" are gone. His jokes at each page stay.
- All warnings end with the same sound, a hat falling and two notes going out, and are within 1 dB of each other.
- **Weak:** in the dark only eyes and a shimmer tell the flick. Nobody has listened to the sounds, they were only measured.
- **In shared files,** only added: `isBroad` for a broad ribbon and names of parts (`figure.ts`, `edges.ts`), and that he looks at the
  hero (`foes.ts`). See him with `npm run film hollow-`.
