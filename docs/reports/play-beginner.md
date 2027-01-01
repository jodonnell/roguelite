# The first hour, played by somebody who has never seen it

At `9fa0597b`. Two new families in the browser from the title on: seed 1 (six heirs, all fell) and seed 5 (two fell; with the third the bot got stuck, so I stopped). I went through the first rooms of seed 1 key by key, a beginner bot did the rest, and I read the pages and pictures. Bots also played 24 families of six without pictures, and 68 single heirs. **Nobody has felt any of this:** what a player would think is my guess, the rest is seen or counted.

**1. The page of the hen sends one past the shop.** From the second visit on, its big arrow points at "Up to the belfry", and Enter leaves. The first visit has just taught to press Enter where the arrow points.

![68 gold buys three feathers, 310 buys five, and the arrow points at the way out](../shots/play-beginner/hen-second-visit.jpg)

- **See it:** `/?debug&seed=1`, buy a feather, fall, fall again. So it was at all four later visits that I looked at. Of the bots' heirs 2 to 5, 70 of 96 brought home enough for the cheapest feather (53).
- **Why:** the grind is half of the game, and a beginner can walk past it without knowing. **Mend:** while something can be paid for, the page opens on that feather (`leadOf` in `src/session/game.ts`).

**2. "Walks Like a Giant" hurts its hero before a key is touched.** The landing at the start of the run counts as a stomp, and a stone falls on whoever stands there and reads.

![Heir 5 of seed 1, hit for 12 at the very start](../shots/play-beginner/stone-at-the-start.jpg)

- **See it:** start any hero with this quirk and press nothing: hit in 400 of 400 starts, after 1 to 1.3 seconds, for 12% (miller) to 36% (magpie, grandmother) of the health. In the browser once: from 45 to 33, then to 21 by a second stone, with no foe in the room. Whoever walks off at once can escape it.
- **Why:** it is offered from heir 4 on, and reads as "the game hit me for nothing". **Mend:** a landing in a room without foes loosens no stone (`src/sim/quirks/giantSteps.ts`).

**3. The room with the drum tells the wrong keys.** It is the fourth room of the first castle. "▼ + Space: Go down" still stands there from the room before, though nothing here goes down. The window teaches ▼ + X, needed to get up to the way on. In seed 1 an upside-down portrait hangs over just those keys, while three foes fight.

![The portrait over the keys, the old hint at the bottom, and three foes](../shots/play-beginner/band-room.jpg)

- **See it:** seeds 1 and 5, first heir: the old hint in both, and once more in Split Pantry. The portrait covers the keys in 89 of 400 first castles.
- **Why:** the only place where the first castle stops being clear, and one can stand there without a way on. **Mend:** a hint ends with its room (`src/draw/hud/hints.ts`), and no secret hangs over a teaching window (`src/sim/secrets/lay.ts`).

**4. Heirs 2 to 6 get less far than the first.** The first sees 6 rooms (middle of 24), the later ones 3 to 5, although they have feathers. Of 144 heirs nobody beat a lord. The first castle is thinned out, and the second isn't: a new hero meets one sleeping foe, then a hall with 5 to 12. The magpie falls after about 3 hits and 80 seconds (middle of 16). Partly told before (`playtest.md`, round 6, no. 4).

- **See it:** seed 1, heir 2 (magpie). No picture: it is a count. **Why:** here I would stop: I paid for feathers and got less far. **Mend, not proven:** fewer foes in the first hall of a hero one has never played. I tried 7 instead of 12 in a copy, with 36 pairs of heirs: 7 fell in that hall instead of 10, and they saw 4 rooms instead of 3, but 3 reached a lord instead of 4. That may be luck.

**5. A stranger has my gold.** The first last page says "Vespergilt 40", and the next one "The Vespergilt still has 40 of your gold". Who? The sum is odd too: I carried 161, and the page shows 200 + 81 + 40.

![Both pages after heir 1 of seed 5](../shots/play-beginner/who-is-vespergilt.jpg)

- **See it:** seeds 1 and 5, after the first heir, both times. In 9 of the 24 families it was never met in six heirs.
- **Why:** it is the first page that says what a fall costs, and it can't be understood. **Mend:** until it has been met, call it "a hunter you haven't met" (`src/draw/pages/summary.ts`, `heirs.ts`).

**The best moment:** the foe that felled Barnaby comes back wearing his bell and says to his heir "I thought you were an only child!", then runs off with "OW! Mind the hat!". It turns a fall into a joke and a reason to go again ([picture](../shots/play-beginner/only-child.jpg), seed 5, heir 2).

**Left over, and only a guess:** no words say that the flower beside the health bar is a clock for the speed bonus. **For AGENTS.md,** under "A room": "Nothing may hang over a window that teaches, and a hint ends with its room."
