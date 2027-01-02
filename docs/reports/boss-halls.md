# The halls of the bosses

Each hall now has **one large thing that one remembers**, as wide as the hall and about its boss. The small things around it
are gone: shelves, sacks, lamps, little bells, portraits. In each pair, before is on the left and now on the right.

![Won](../shots/boss-halls/won.jpg) ![In the fight](../shots/boss-halls/fight.jpg)

| hall        | what one remembers                                                                      |
| ----------- | --------------------------------------------------------------------------------------- |
| bellChamber | the great cracked bell, which the Tollcrab wears a small one of                         |
| longTable   | the copper dome with a moth's wings, lifted off a wedding cake, its light on the table  |
| organLoft   | an organ as wide as the hall, with light where its two longest pipes, the bosses, stood |
| wakingRoom  | the hall is one huge bed, and the moon in its window can't sleep either                 |
| dryingLoft  | a great sun, and five geese that fly off: as she falls, hers fly along with them        |
| weighHouse  | a moon nearly twice as wide, sunk behind the roofs by its line                          |
| longRoofs   | the church of the wedding, with a clock nearly twice as wide                            |
| lastWill    | her web, with letters caught in it, and a free place where her seal lands               |

`recordHall` (the open book) and `topDrawer` (the Tallboyar fills it himself) had theirs, and are as they were.

**The moments around the fight**
- **The door** stands in a dome of dusk, so that it glows, also in a bright room. ![](../shots/boss-halls/door.jpg)
- **The entrance:** a boss that one has met in an earlier run gets up three times as fast, after 0.7 seconds to look around.
  Its first warning is as long as ever. Steps until then: dryingLoft 150 → 77, organLoft 162 → 89, recordHall 184 → 98,
  weighHouse 200 → 100, topDrawer 110 → 64, lastWill 130 → 101, longTable 125 → 105, wakingRoom 320 → 294, longRoofs 318 → 293.
  The Tollcrab only drops in, and is as it was.
- **The light as it is won** I looked at in films of four bosses, and left as it is: with one large window it fills the hall.

**Measured,** main against this
- Lines that look like a floor and hold nobody (`npm run solid`, eight halls): 328 → 230. At first it was 898, as the sill of so
  wide a window looked like a ledge: now these windows stand on the floor (`isOnFloor`).
- The bot `player` wins 60.0 % with the slow entrance and 58.7 % with the fast one, over all ten, with 12 fights of each hero:
  from +4 to −5 in a hall, mostly chance. The Eiderdowager had 36 of each, 51 → 46 %: maybe a few free blows are gone.
- How clearly a boss is seen in a fight (`clear`, one fight in each of five halls): 1.02 → 1.01. organLoft 1.35 → 1.30.

**What is weak, and what I saw outside of my job**
- The Hundredwight and the Tollcrab are hard to make out in a fight, before as now: 0.65 and 0.73, where under 1 is lost.
- Nobody has played it yet. If the Eiderdowager now feels harder, `FASTER` in `src/sim/stepFoes.ts` is the number to lower.
- `npm run sheets rooms` shows faint seams in rooms since the nearer camera. The game itself has none.
