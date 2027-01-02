# The Grandmother, mended

**How she is played:** keep them at the tip of her rapier, and when one turns red, step back and strike back.

## What was a joy, and what a drag

1. Joy: stepping out of a blow and answering it with a long, golden thrust. Nobody else fights like that.
2. Joy: a foe on her thread, pulled up to the tip or crashed into another.
3. Drag: about one thrust in ten was too near, did 1, and stopped nobody. It looked like a hit.
4. Drag: who stepped back from a red body and struck at once got a plain thrust, and was hit.
5. Drag: a good answer never won back what a mistake had cost, so a long fight was lost bit by bit.

## What changed

- **Too near, she shoves.** The foe lands where her tip is. From a heavy one, she leaps back herself.
- **Stepping back from a red body earns the strike back** too, not only from the blow itself. It breaks the attack.
- **Striking back heals her** by 3% of her health, with a green light. To pay for that, it hits 2.2 times as hard, not 3.4.
- **Her strike down** is nearly twice as strong, and **two foes crashed together** are hurt nearly twice as much.
- **The Long Look**, her own upgrade, asked her to stand still. Now each strike back in a row is stronger, and the third hits all on her thread.
- The golden light ends where she hits, upwards too. The rings around hits are gone. Shove, healing, strike back and crash sound new or heavier.

![Too near, before and now](../shots/hero-grandmother/too-near.jpg)
![Stepping back from a red body, before and now](../shots/hero-grandmother/step-back.jpg) ![Beside the Tollcrab](../shots/hero-grandmother/beside-the-tollcrab.jpg)

## Numbers

The `player` bot, 150 halls over five areas and 55 fights at the eleven bosses, on seeds that nothing was tuned on. "Lives" is how often she would have fallen.

| | halls: lives | cleared | bosses: lives | won | seconds |
| --- | --- | --- | --- | --- | --- |
| Before | 0.29 | 92% | 1.11 | 42% | 63 |
| Now | 0.24 | 92% | 0.62 | 75% | 59 |
| Now, with the bot as it was | 0.18 | 91% | 0.61 | 82% | 59 |
| Doorward / Bellguard (fewer fights) | 0.15 / 0.21 | 93% / 82% | 0.80 / 1.33 | 67% / 36% | 66 / 96 |

- I taught the bot her new moves, so the third row shows that the gain isn't the bot's. All was measured before the last merge of `main`.
- At bosses she is now stronger than those two. If that is too much, lower `RIPOSTE_DAMAGE` or `MENDS`. In halls the gain is small.
- Only bots have played this, and nobody has heard its new sounds yet. Lastwill was no easier in one of two rounds (2 fights). Her ladle and weathercock weren't touched. The browser tests weren't run.
- Lines in shared files: `stats.ts` and `hurt.ts` (an unused rule out), `plays.ts`, `watch.ts` and `bot.ts` in the tests.
