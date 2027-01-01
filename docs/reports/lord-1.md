# The Butlerfly, a lord who can't drop a dish

A butler with the tails of a butterfly. He has kept the dinner of the Bridegone's wedding warm for a hundred years, and nobody came. He is the second lord of
"Below Stairs": once the family has beaten the Tollcrab, the seed says which of the two is there. Why he is as he is: `docs/design/lord-1.md`. Pictures and a
clip: `docs/shots/lord-1/`.

**How it plays.** His tray keeps nearly all of a blow off. But strike his plates, his silver dome or his burning pudding back at him, and he has to catch
them. Three plates, and he totters about under his own tower: now any blow brings it down on his head, and he lies there. Soup can't be sent back. Plates that
land on the long table stay whole, to be struck at him later, until he pulls the cloth from under them. In the second part he flies. At the end he doesn't
break: he sits down, for the first time, and eats his own cold supper. He tells the trick himself as he wakes: "Dinner! Send nothing back!"

**Measured**, with middling bots and a family that has spent 2000: 37 seconds, 59% won, about one whole health bar lost in a fight, a blow every 0.3 seconds.
By hero 21 to 71 seconds. Each of the nine can win: the miller least (25% of 12 fights), then beekeeper and magpie (33 and 50% of 12), and the others 33 to
100% of only 3 each. Who stays far away, only swings, or only bounces never won, in 27 fights
each. The Tollcrab takes 34 seconds, and 22% win. All but the first numbers are from before I merged the latest `main`.

**Nobody has felt this.** Only bots have played him, and I have seen him but heard nothing of him.

**The five weakest things that I saw, and mended**

1. After each fall nothing opened him for five to seven seconds. Now he gets up with one plate saved, and the next dish is about 3 seconds away at most.
2. The table was a safe place right over his head. Now his napkin reaches up there, and he pulls the cloth sooner when somebody stands on it.
3. He backed into a corner, and the fight was squeezed against the wall. Now he goes back to his table.
4. He burst like any other lord, though the story says that he sits down. Now one sees it.
5. His tails were pale and his shirt was hidden, so he was only a thin man. Now he is a yellow swallowtail with a bow tie. What is seen of him can be hit.

**Left, and unsure**

- **Two aims are missed.** Bots find him "shut", when only a little gets past his tray, for up to 6 seconds (without any blow: 3.2). And not each hero is
  within 35 to 60 seconds: bellguard takes 71, foxglove 21, warhorse 27, beekeeper 31.
- He has no new ideas for a second fight, as some lords have. He does remember whom he felled, and opens with that.
- His pulled cloth is rarely seen, and that he throws the whole tower never was by these bots: they always strike it.

**Shared things that I changed:** bots know his dishes, and don't flee from a plate that lies still (`test/bot/`). `bossEnd.ts` and `foes.ts` in `src/draw/`
let a lord sit down instead of breaking. `danger/warnings.ts` shows on the table where a plate will land. A test of ideas took the Tollcrab for the only lord
below stairs. A ledge can be a "table" now.

**For AGENTS.md** (I changed nothing there)

- "A second lord of a part goes in `others` in `src/sim/parts.ts`. Give its hall no page in `almanac.ts` that is later than its part: the castle could never
  be built, and the game would hang." That happened to me.
