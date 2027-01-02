# Under the Roof: how its monsters fight together

I filmed 25 real fights in 14 different rooms with the `player` bot, before and after, and measured 123 fights.
"Before" is main without this work. One step is 1/60 s.
![The six best pictures as it is now](../shots/crowd-3/six-best.jpg)

## Ten things found
1. Monsters melted into one lump: a boot and a hatbox, both about to strike, as one body. **Mended.**
2. Battledores flew into each other, and one couldn't tell which of them served. **Mended.**
3. "Here come their friends!" put three in one place. **Mended.**
4. Two or three began to wind up almost at once. **Mended.**
5. A Hatboa reared up into the ceiling in low halls: it needs 9 cells of air and had 5. **Mended.**
6. The dark basket that takes one home hung in front of pillows, worms and rackets. **Mended.**
7. In three rooms a Fortywink slept on, or right next to, the place where one comes in. **Mended.**
8. Too many in a heap under the whale (`atticBeams`) and in the dolls' house. **One less in each.**
9. A Skylurk is often half above the picture's edge. **Left.**
10. Pillows still wake and wind up in front of or behind a hatbox, and behind each other. **Partly left.**
Before and now: [one lump](../shots/crowd-3/one-lump.jpg), [a wave arrives](../shots/crowd-3/arriving.jpg),
[the basket](../shots/crowd-3/basket.jpg) (there "before" already has the other changes).

- **Whoever only waits makes room** (`src/sim/elbowRoom.ts`). Only where a large one is in the heap; the light ones yield to the heavy ones, and nobody is pushed out of an attack, off a ledge or into stone.
- **Turns** (`turns.ts`): 18 to 24 steps between two wind-ups instead of 6 to 12. Nobody begins while inside one that attacks.
- Waves arrive side by side. A Hatboa is only put where it can rear up. The basket is in front only while somebody sits in it.

| 123 fights, same seeds | commit 7c88690fe | before | now |
| --- | --- | --- | --- |
| health that the `player` bot loses | 28.2% ±3.2 | 17.4% ±2.3 | 19.8% ±2.3 |
| fights it dies in / clears | 7% / 92% | 1% / 98% | 2% / 97% |
| blows within 16 steps of another | 4% | 6% | 0% |
| steps with monsters in each other | not measured | 16,724 | 6,259 |
| steps with a wind-up covered by another | not measured | 9,495 | 5,260 |
| steps with three winding up | not measured | 608 | 312 |

So it is easier than on 7c88690fe, as it already was before this work; 17.4 and 19.8 are the same within the noise. Single rooms have too few fights to judge. `hangingLamps` looked harder, so I played 30 fights there: 12.9% ±3.3 then, 15.2% ±3.2 now.
Outlines, light and sizes are of one world. I only read the sounds and didn't listen: each wind-up has its own material and last sign. Left:
- **Joined with crowd-1, 2 and 5**, whose rule for area 5 is now in this one; turns are 18 steps apart in kind rooms and 6 in the boldest, as they were. Against `claude/anim-in` with theirs, health lost: area 1 7.2 → 5.8% (±0.9, 70 fights), area 3 18.0 → 18.9% (±2.1, 123), area 5 42.9 → 45.0% (±2.1, 247; dies 30 → 33 times). Large ones who wind up in another large one: area 3 85 → 40 of 650, area 5 56 → 56 of 1,340. Blows close together in area 3: 5 → 2%. Area 4, with crowd-4 in both: 32.5 → 33.4% (±1.9, 176), and 32 → 9 of 570. Area 2 I measured only before joining, against main: 20.2 → 22.7% (±1.8), so it may be a little harder. The pictures, the table and the 24 steps above are from before joining.
- The Skylurk hangs so high on purpose: no jump gets there without its light. Lowering it breaks that, and its test.
- Monsters in the small left loft of `threeLofts` are never found by the bot: 2 of 13 fights there ran out of time.
- The map in the corner and "Go home with gold" still cover monsters for a moment. A monster that has hit still gets a red outline.
