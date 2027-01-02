# The Tollcrab acts

In `docs/shots/anim-tollcrab/`: `before.jpg` and `now.jpg` (eight attacks: notices, gathers, holds, last sign, three
pictures of the blow), and `hall.jpg` (in its own hall). To see it move: `npm run film tollcrab-acts`.

## What it does now

1. **Toll:** sinks, takes its bell by the rim, heaves it over its head with its soft body bared, squints, slams it down.
2. **Charge:** digs in, rears up like a horse with one claw high, then runs with that claw out like a lance.
3. **Clap:** ducks, spreads both claws as wide as they go, leans back with its mouth open, claps them together.
4. **Clapper:** reaches into its bell, whirls the clapper over its head on a longer chain, throws it, waits to catch it.
5. **Peal:** pulls the bell down over itself until only a rattling lid is left, and bursts up out of it.
6. **Rope:** three heaves up, swings; for the drop it lets go with one claw first, and then with the other.
7. **Nip and pounce, without the bell:** cocks a claw like a mantis with its tail laid back; or lays its chin on the floor
   like a cat, wiggles its tail three times and leaps.
8. **House on the rope:** the rope falls into its claws, it leans back as in a tug of war, lets go, and the rope whips up.
9. **Between blows:** six jointed legs that step, a body that rocks, a bell that lags behind. In each walk it has one habit:
   hitches its bell up, looks over it with one eye, or clicks its claws. Worn out, it lies flat with its tongue out.
10. **Comes in** as a shut bell, drops, and only then puts out its eyes. It is 19 % larger than before.

No red flood and no trembling any more. Only the claw that is about to hit lights up, in its own gold. Every attack has the
same four beats, and the last sign (a double click, and a pose of its own) always comes 0.2 s before the blow.

## Numbers

| | before | now |
| --- | --- | --- |
| `player` bot wins, 216 fights each (doorward 92 to 79, bellguard 46 to 33, the rest as good or better) | 66 % | 74 % |
| how much the outline changes in a wind-up (`told`), mean of 12 | 49 % | 60 % |
| the two weakest of those: peal, charge | 18 %, 31 % | 49 %, 65 % |
| time to move and draw 4 of them / 8 of them | 0.66 / 1.92 ms | 0.69 / 1.29 ms |

- **`told` did not double everywhere.** Peal and charge did; nip, clap and drop rose by 16 to 19, toll and clapper by 7 to 10,
  hang, pull and pounce stayed about the same, swing (68 to 62) and guest (60 to 55) fell a little.
- **Drawing:** four of them cost 0.03 ms more by the median (5 %) and 0.07 by the mean, of a frame of 16.7 ms. Eight cost less.
  This is the crab alone without its hall, in software rendering; a whole fight on a weak laptop wasn't measured.
- **Rules that changed:** wind-ups are longer, it is out of breath longer, its bell can be hit while it is held up, and the
  bell that it throws is as large as it is drawn. The shadow of that bell is dark with a gold rim instead of red.
- **Left alone:** its house on the rope (`ownHouse.ts`) still glows red as it swings, and hangs from a pink rope, not a gold one.
