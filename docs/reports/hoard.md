# The hoard: the hunter keeps what it takes

Pictures in `docs/shots/hoard/`: `things.jpg` (with one, three and six heirs), `bar.jpg` (the bar, and a throw),
`burst.jpg`, and `taken-and-won-back.mp4`.

## What there is now

- **It keeps the gold** of each heir that it fells, in the family's save. Who falls to anything else loses it as before.
- **One sees it:** its purse bulges, its seam gapes, and coins look out. It has the hat of the last heir on its head and up to
  four more at its sides. When it has felled somebody, it stands there in the dark as their coins fly over to it.
- **One reads it:** "The Vespergilt, 1,340 of your family's gold" on its bar, "It has your 412 gold now. Take it back." after the
  fall, one line before the next run, and in the chronicle what it took and who took it back.
- **It learns**, one step with each heir, six at most: 1 one more strike in a go, 2 coins that roll from where it lands (jump),
  3 it throws the hats (dodge them, or strike them back at it, which dazes it), 4 another strike, 5 two hats, 6 a rain of
  gold (its places are shown before). Its health and its hits stay as they were.
- **Who beats it** gets all in one burst, and still has to carry it home. It comes back empty, and a step less cunning.
- **A purse-shaped bell** hangs in the castle while it holds gold. Ring it, and it is there within seven seconds, and stays to the end.
- **It taunts** by name in about one meeting of three: seven lines, and "You rang?" for whoever rings.

## How to see it

`npm run film hoard-six`, `hoard-burst`, `hoard-takes`, `hoard-bell`, `hoard-throws`, `hoard-struck-back`, `hoard-rains`,
`hoard-rolls`: the Bellguard in seed 5, for the bell seed 3. In the game: fall to the hunter, then look for the bell.

## Measured with bots

16 families of 12 heirs, decent hands. They flee from it, and ring the bell once they have 14 feathers (about 3000 to 5000 gold).

- **It felled** 11 of the 112 heirs 2 to 8, and 19 up to heir 12. In 8 of the 16 families it never felled anybody.
- **Taken back** in 7 of the other 8, by heirs 6, 7, 8, 8, 8, 12 and 12. The eighth lost only its last heir to it.
- **It held** 294 to 2236 gold then, 563 in the middle. Over all families the middle is 0 after every heir.
- **Duels to the end**, 27 each, 5000 gold spent: won 52% with nothing learned, 44% after one heir, 56% after three, 56% after six.
  It hits 1.9, 2.0, 2.1 and 2.3 times. So it never becomes hopeless. These numbers may be off by 20 points.

## What is weak

- **Half of the families never see any of this,** as bots flee well, and it was not to come more often. Players may be greedier.
- **Its tricks make it livelier, hardly harder:** the duels show no fall in wins. Two strikes more in a go were my limit.
- When the bots dare to ring is my guess at what a player does. Without it they never fought it at all.
- With six things on it, its hands, cords and hats crowd each other. As a small bat it only shows the hat on its head.
- Nobody has listened to the new sounds yet: I can't hear them.
- Mended on the way: it vanished in the dark as it took the gold, came up to 20 seconds after the bell, hid its coins behind its
  hands, and the line after the fall was too small to read.

## For AGENTS.md

- A hero: it needs a hat in `src/draw/hunter/keepsakes.ts` too, which the hunter wears once it has felled one.
- `node scripts/balance.mjs hoard` plays families against the hunter, `cunning` duels with all that it has learned.
