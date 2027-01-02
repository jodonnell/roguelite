# The Magpie: dash through an attack to steal it, and throw it back

That is the one sentence she is played by now. No new key and no new gauge. Every number below is from bots, not people.

**What was a joy and what was a drag**, from films of her in all five areas and against lords, and from the `player` bot:

1. Joy: she is quick, hangs in the air while she stabs, and runs up walls.
2. Joy: taking a blow out of somebody's hands and having it in your own.
3. Drag: that hardly happened: 0.8 times in a fight with a lord, as it took a dash right through the strike itself.
4. Drag: it wasn't worth it. What she threw back did 12, no more than a few stabs: 3% of all her damage. A hit knocked it out of her hands.
5. Drag: feathers, beaks, rings and seals over the enemies told rules that nobody had asked about.

**What is different**
- **Easier to steal.** A dash through anything red, or through any shot, takes its attack, also if she only just brushes it. It works from the first red of the warning. A small enemy has lost its attack then. A lord goes on, but that one can't hurt her.
- **More worth it.** The key throws it back. It finds its owner by itself, goes through guards and hits for 51 instead of 12. Aim isn't needed, and a hit no longer takes it from her.
- **It is seen and heard.** She holds it burning over her shoulder, throws with her whole body, and all stands still for a moment as it lands, with the deepest sound she has.
- **Known from afar:** a white collar, a darker blue and a tail half as long again. The signs over the enemies are gone.
- **Her own upgrade,** Somebody Else's Pocket, was a bonus from behind. Now 1, 2 or 3 more pieces fly along with what is thrown back.
- Her stab does 1.7 instead of 2, to pay for all that. In the air, its light now ends where it hits.

![Above before, below now: the warning, the theft, what she holds, and the throw](../shots/hero-magpie/steal-and-throw.jpg)
![Now, in the five areas](../shots/hero-magpie/five-areas.jpg)

| The `player` bot | Before | Now |
| --- | --- | --- |
| Fights won against all 11 lords, 6 each | 37 of 66 | 39 of 66 |
| Huffkin and Dame Treble | 2 of 6 | 4 of 6 |
| The four lords she is worst at, 16 more each | 28 of 64 | 31 of 64 |
| Attacks stolen in a fight with a lord | 0.8 | 8.0 |
| Part of her damage that is thrown | 3% | 30% |
| 60 full halls: cleared, lives lost in each | 90%, 0.27 | 97%, 0.23 |

**To know**
- After the newest `main`, with its new fights, she wins 38 of 66. Six fights with one lord are few: Huffkin and Dame Treble may as well be at half. The goose of the drying loft stays her worst, with 5 of 16 (2 before).
- I have only measured the sounds, and heard none. What the key plucks out of the air without a dash is plain loot. When it was a stolen attack too, hammering on the key beat the Hundredwight.
- `meWhenNew.test.ts` no longer holds how often the bot is hit while it swings: her dash takes those blows away now.
- Shared lines changed: a stat `throwsBack` in `stats.ts`, a condition in `test/bot/bot.ts`, her demo in `plays.ts`, and `isBehind` left the demos, as nothing used it.
- Outside my job: the mark of a hit lies flat also when a hero strikes upwards, for all heroes (`src/draw/effects/hits.ts`).
- Outside my job too: `test/sound/areas.test.ts` fails now and then. The rooftop bell (4.1) picks one of a few towers and 1 to 3 strokes, and two rolls can match.
