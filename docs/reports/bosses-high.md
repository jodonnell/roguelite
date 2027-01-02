# Five later bosses, made clearer and shorter

Tallboyar, Hundredwight, Bridegone, Stenotaph and Notarantula. No health, harm or price was changed, no attack is new, and each boss is easier than it was.

**How it was measured.** `npm run judge player heroes attacks` now has a bot that plays as slowly as a player we watched, and meets that boss for the first time.
Six fights for each of the nine heroes, and as many by a beginner. "Lives" is how often the hero would have fallen before the boss did, so less is easier. I also looked at films.

| boss | seconds, slow player | lives | longest wait with little done | seconds, beginner | lives | beginner wins |
| --- | --- | --- | --- | --- | --- | --- |
| Tallboyar | 71, now **55** | 5.4, now **3.6** | 8.3, now **6.9** | 50, now **45** | 2.1, now **1.5** | 20%, now **31%** |
| Hundredwight | 99, now **84** | 6.9, now **4.1** | 11.8, now **9.8** | 60, now **57** | 2.2, now **1.5** | 15%, now **41%** |
| Bridegone | 111, now **101** | 8.8, now **5.2** | 19.3, now **13.8** | 52, now **48** | 2.9, now **1.9** | 13%, now **30%** |
| Stenotaph | 160, now **123** | 8.2, now **4.9** | 16.6, now **16.8** | 105, now **68** | 3.9, now **1.6** | 2%, now **26%** |
| Notarantula | 108, now **101** | 5.6, now **4.5** | 12.5, now **11.9** | 56, now **56** | 2.1, now **1.4** | 19%, now **39%** |
| Butlerfly | 82, now 75 | 4.3, now 2.3 | | | | 26%, now 30% |
| Huffkin & Treble | 160, now 116 | 8.0, now 4.1 | | | | 7%, now 37% |
| Insomniarch | 63, now 60 | 3.1, now 1.9 | | | | 22%, now 41% |
| Eiderdowager | 121, now 103 | 8.1, now 5.0 | | | | 4%, now 15% |
| Tollcrab, Nobody | not measured: the Tollcrab is `kinder`'s, and Nobody is in no list | | | | | |

The four without waits are from `bosses-fair.md`, whose bot had met each boss once, so compare them with care. Its bot is the one that is in the judge now.

**What changed, in one sentence each**

- **Hundredwight:** whenever he comes down he reels, and for longer. Before, that depended on what he had done until then. All his warnings are longer.
- **Tallboyar:** when he leans or gasps, every lock on that floor is open. His cuff comes more slowly, and no mothballs fall while he leans.
- **Bridegone:** fewer and slower boots, he lies there for longer, and he hides in a chimney less often. That ends the part where nobody could get at him.
- **Stenotaph:** whatever catches him tips him over for the same time, and then every blow counts double. He had two kinds of this, and only one let blows through.
  Talking to him no longer keeps him shut, and the page where the echo is mirrored is shorter.
- **Notarantula:** blows do little while she reads, and much while she holds what she was left. So it pays to turn a page. The rule that she hears nobody who stands far off is gone.

**What is not good yet**

- **Nearly no slow player wins at the first try with one life** (0 to 4%). That is as it was. Health and harm belong to `kinder`, so measure again once that is in.
- **The Stenotaph still has long waits**, 17 seconds for a slow player, mostly on the mirrored page, where the echo has to be led to him. Beekeeper and Miller still need two and a half minutes.
- **The Notarantula was called too easy, and she is now a little easier still for a beginner.** What is better is that there is something to do. For more of a fight, give her pages back their old speed (`reads` in `notarantulaThings.ts`).
- **Heroes differ:** the Foxglove beats the Notarantula in 48 seconds, the Angler in 132. I changed no hero.
- Six fights for each hero swing a lot, and only bots have played this. Nobody has felt it, and I have not heard the slower warning sounds, only tested their length.
