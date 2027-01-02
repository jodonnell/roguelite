# The Foxglove Witch: her garden grows as she fights

**How she is played:** throw light through flowers, which grow where enemies fall. Her blurb says just that now.
![A light fells somebody, before on the left and now on the right](../shots/hero-foxglove/before-now.jpg)

**What made her a joy, and what was a drag** (from films of her against the lords of areas 1, 4 and 5, and what bots did in some 300 rooms)
1. Joy: a large light that goes through a flower, and comes out pink and stronger.
2. Joy: to change places, and see an open hand catch whoever was after her.
3. Drag: each room began without a garden. By the time it stood, the room was nearly over.
4. Drag: on a ledge she couldn't hit whoever stood below. Most enemies that the bot left standing stood there.
5. Drag: holding the key did nearly all. At bosses 77% of her harm came from large lights, and a push did next to nothing.

**What is new**
- **Where an enemy falls a flower grows, open.** With three flowers already, the nearest opens instead, as before.
- **A light that fells somebody flies on,** as bright as it was lit.
- **Her light goes down over an edge:** hold down and to the side. Before, it flew level over their heads.
- **A tap and a push count:** a tap hits a fifth harder, each part of a split light by half as much again, a push three times as hard.
- **A large light is a quarter weaker,** and gains less from each flower: 1.6 times instead of 1.8. She walks faster while it gathers.
- **It looks and sounds heavier:** leaves tear along behind it, it nearly has her off her feet, and it has a low note. Small lights
  are larger, and so are her flowers, which are also less dark. A fallen enemy comes up with two small bell notes.

**Measured with the `player` bot,** on rooms and fights that I had not tuned her on. It now aims over edges, in both columns.

|                            | before | now   |
| -------------------------- | ------ | ----- |
| 90 rooms: cleared in 45 s  | 89%    | 92%   |
| seconds                    | 26.4   | 25.0  |
| lives lost in each         | 0.30   | 0.24  |
| 44 boss fights: seconds    | 36     | 42    |
| lives lost in each         | 0.71   | 0.82  |
| won with one life          | 75%    | 75%   |

The two have come closer, by less than I had hoped. In rooms each step may be chance by itself, as lives are only sure to 0.03 or so.
Others need about 65 s for a boss (11 fights each), the Magpie 47 and the War Horse 48: she is still the fastest. Her health is as it was.
A tap in any of eight ways, near or far, on the ground or in the air, missed nobody on its line.

**For a person to judge:** nobody has played or heard this. Is the low note right? Are three flowers and a boss too much violet at once?
**Left alone:** her upgrade, Second Helpings, does nothing against a single boss. Her finds and her two weapons weren't measured. To see it: `npm run film witch-sow`.
**Wrong outside of my job:** `test/sound/areas.test.ts`, "is never quite the same: 4.1", fails now and then (4 of 11 runs by itself).
