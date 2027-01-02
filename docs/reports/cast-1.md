# Seven monsters that one tells apart across the room
Below Stairs has only its own seven now. Each has an outline, a size, a way of moving and an answer that no other there has.

![Before above, now below, at true size beside the hero](../shots/cast-1/line-black.jpg)
![The same in color](../shots/cast-1/line-color.jpg)

| Monster              | Before (wide × high) | Now       | What it does                                       | The answer                   |
| -------------------- | -------------------- | --------- | -------------------------------------------------- | ---------------------------- |
| Yolkel, an egg       | 62 × 96              | 42 × 50   | Four at once. They all hop when the hero hops      | One sweep fells them         |
| Candleback, a beetle | 96 × 64              | 132 × 90  | Runs straight at the hero, then looks round        | Jump over it                 |
| Pewter, a church pew | 132 × 62             | 216 × 68  | Rises on its end, falls over, and lies on its back | Keep away, then hit it       |
| Crumbailiff, a pie   | 88 × 84              | 128 × 120 | Guards its mat with a rolling pin, and only that   | Strike while the pin is away |
| Sloshpot, a jam pot  | 76 × 78              | 146 × 88  | Flies, and throws jam. Then it is empty and sinks  | Hit the jam back             |
| Puddlewick, a candle | 78 × 104             | 64 × 176  | Bows, and its wax burns on the floor before it     | Get behind it                |
| Inglecrook, a stove  | 84 × 118             | 176 × 220 | Fills a passage, and draws the hero to its fire    | Hit it first                 |

Every wind-up is 0.7 to 0.9 seconds. None has a guard: each blow that touches counts. No sign, ring or mark was added. The area
lists only these seven, 13 of its rooms have other foes than before, and no other area's list was changed.

![A kitchen, before and now](../shots/cast-1/room.jpg)
![How each moves now: idle, wind-up, strike, rest, and hit](../shots/cast-1/moves-now.jpg)
The same strips from before are [here](../shots/cast-1/moves-before.jpg).

## As hard as before, or a little kinder
The bot `player`, in the `main` of 02:05 without and with these monsters, on the same seeds (not again since heroes got evener):

| What                                  | Without  | With     |
| ------------------------------------- | -------- | -------- |
| Gets to the first lord, four heroes   | 10 of 27 | 13 of 27 |
| Hits a minute: bellguard, magpie      | 1.9, 3.1 | 1.1, 1.6 |
| Hits a minute: miller, foxglove       | 3.0, 2.3 | 1.9, 2.0 |
| Runs 1 to 5: come home, get to a lord | 8%, 10%  | 15%, 27% |
| A frame in the middle, 1 in 100       | 8, 33 ms | 7, 27 ms |

## Not sure, or not done
- **Two things got worse in those few runs.** Foxglove loses more health a minute (47 to 52), and the stronger bot `beginner` got to
  the lord in 3 of 9 runs, where it was 6. Both are few runs, and nobody has played it by hand yet.
- **Two tests of the bot** no longer compare how often it is hit with what a player was counted at, on the old monsters.
- **Sloshpot, candleback and puddlewick are still listed in other areas,** until the jobs of those take them out.
