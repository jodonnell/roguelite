# The Quiet Floor, where foes work together

**Is it a good step up, or a wall?** A step up: 65% of families that just got there reach the lord, and about 9 in 10 strong ones do.
The lord is the hard part: 19% beat him. **Not reached:** one can still run past everybody, as 78% of the runners get to the lord.

| 72 bot runs for each number   | At the lord | Beat him | Runners there | Felled by a Puddlewick, of 144 |
| ----------------------------- | ----------- | -------- | ------------- | ------------------------------ |
| Just got there, before        | 64%         | 21%      | 67%           | 10                             |
| Just got there, first version | 53%         | 24%      | 63%           | 22                             |
| Just got there, now           | 65%         | 19%      | 78%           | 14                             |
| Strong, before                | 90%         | 71%      | 93%           | 3                              |
| Strong, first version         | 89%         | 79%      | 96%           | 3                              |

Each percentage may be off by 11 points, and a difference by 16. So no change in them is certain. I measured before I merged the
latest main, and didn't measure strong families again. The first version was too hard: "Shown Out" left no safe floor.

**What was weakest, and what it is now.** I chose by looking and counting. Nobody has felt this: only bots and scripts played it.

- _Overdue and Lumbago_, the two weakest foes, each did its own thing. Now the Overdue works with two others:
  **Lights Out:** the lamp darkens the room, and the Overdue sweeps through the only safe light.
  **Shown Out:** wax from one side, the Overdue from the other. Jump over her, and she ends up in the flames.
- An Eavesdropper on its rope now tells the Hushpuppet of noise. 57% of halls have two foes that work together in one of these ways.
- _The Landing_ was a box with platforms. Now a giant's boots stand there, one to each side of the window.
- _The Dovecote of Letters_ had a chest for nothing. Now it has silver, and whoever takes it has the letters fly at them.
- _One Good Line_ told of a poem that one never saw. Now its first line is there.

**See it:** `docs/shots/part-2/`, or `npm run film quiet`. **Left to do:** runners, as all parts share how foes give chase. I gave no
other room anything new. `longFall` is the next weakest (in 6% of castles). `npm run solid` takes the water lilies in the Landing's
window for ledges. I measured the new sounds, but heard none. The silver is 150 gold, where the chest had 45.

**Shared files changed:** `puddlewick.ts`, `pair.ts`, `inkNib.ts`, `waysOn.ts`, the grounds (they get the run), and `places.ts`: secrets
may lie where traps sleep, so in Breakfast for the Brave too.
**For AGENTS.md:** how to add two foes that work together (`src/sim/pairs/`), and a trap (`src/sim/traps/`), with all their lists.

## Solutions

- **The Landing:** knock the small boot off the giant's left boot, to the other one on its mat. Both pay 40 gold, and walk to the side
  door that is nearer to the lord.
- **One Good Line:** hit the pen in the neck of the bottle three times, and keep out from under its drops. The poem pays 60 gold and a cake.
