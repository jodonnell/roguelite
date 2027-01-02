# The Bridegone, animated

## What he does now

1. He sits on the roof with his chin in his hand. He hears you, his eyes go wide, and he jumps out of his hat.
2. He runs with high knees and one hand on his hat. Before, his legs never moved at all.
3. **Rush:** he goes down like a runner at the blocks, scrapes twice, and his legs become a wheel. He brakes on his heels.
4. **Boots:** he digs one out of his coat and stands on one leg, the boot far behind him. His last shoe he takes off his
   own foot, which takes him longer, and then he hops about on the cold one.
5. **Bow:** he stretches to nearly twice his height with his hat on top, and folds in half. Then his back is stuck.
6. **Leap:** the line gives, he rows with his arms, coils up, and comes down with both soles first, hat over his eyes.
7. **Kettles:** he hauls them past his feet until they lie behind him, and whirls them with a bow of gold glass after them.
   He is dizzy from it.
8. His hat jumps 14 steps (0.23 s) before every blow, always, and a cork pops with it. That is the last sign.
9. Out of breath, he has his hands on his knees, and looks over his shoulder once to see who comes.
10. Tripped, he lies flat with one foot still running. Tied up, he lies on his back and kicks.

## Before and now

![before](../shots/anim-bridegone/before.jpg)
![now](../shots/anim-bridegone/now.jpg)

|                                                     | before                 | now                    |
| --------------------------------------------------- | ---------------------- | ---------------------- |
| `player` bot, 27 fights: seconds / lives lost / won | 58 / 0.7 / 73%         | 57 / 0.5 / 88%         |
| wind-ups at his usual pace                          | 0.9 to 1.0 s           | 1.1 to 1.2 s           |
| outline at the end of it: boots, rush, bow          | 40, 50, 47% is changed | 63, 56, 60% is changed |
| the same: leap, kettles                             | 48, 37%                | 52, 56%                |
| a frame in his room, four of him, no graphics card  | 142 ms                 | 143 ms                 |
| how loud his warnings are                           | -46 to -37 dB          | -41 to -39 dB          |

- **Not reached:** the change of his outline was to double. It grew by half for the boots and the kettles, by a quarter for
  the bow, and by a tenth for the rush and the leap, which were bent low before too.
- His new timing made it harder for some heroes, so he rushes at 13 instead of 14, his boots
  fly 52 steps instead of 46, and both hurt a tenth less. Without that the grandmother won 63% instead of 83%.
- He is a quarter larger, and so is the body that is hit. All heroes still jump over his rush. He no longer turns red.
- The pots of the chimneys hid his face, so they are behind him now, but for when he stands in one.
- `npm run film bridegone-acts` shows four of his attacks in a row, `bridegone-washing` the leap.

## Seen, and left alone

- The red ring where a boot comes down, and the red edge of whatever flies, belong to all shots (`src/draw/danger/`).
- When he bows high up on a roof, the top of his hat may leave the picture.
