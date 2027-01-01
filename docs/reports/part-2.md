# The Quiet Floor, made one

**Is it a good step up, or a wall?** A steep step, but no wall: a strong family gets there 9 times in 10.

72 runs of bots for each number, so each may be off by about 11 points, and a difference by about 16:

| Family                        | At the lord | Beat it | Runners there |
| ----------------------------- | ----------- | ------- | ------------- |
| Just got there, before        | 64%         | 21%     | 67%           |
| Just got there, first version | 53%         | 24%     | 63%           |
| Strong, before                | 90%         | 71%     | 93%           |
| Strong, first version         | 89%         | 79%     | 96%           |

In the first version the Puddlewick felled 22 young heirs, and 10 before. So "Shown Out" now warns for longer and leaves safe floor
behind the ghost. That was measured once more, but the run wasn't done when this was written.

**What was weakest, and what it is now.** Nobody has felt any of this. Bots and a script have played it, and I have looked at it on film.

- _The Overdue and the Lumbago_ were the two weakest foes: each did its own thing, and one walked past. Now they team up:
  - **Lights Out:** the lamp darkens the room, and only its light is safe. Then the Overdue sweeps right through that light. Jump!
  - **Shown Out:** the candle spills wax from one side while the Overdue sweeps in from the other. Get out of her way, and she runs
    into the flames, singed and dazed.
  - An Eavesdropper on its rope now tells the Hushpuppet of noise that the glove can't hear. A second ring shows where.
  - In 120 castles, 57% of the halls have two foes that can team up so. Before, such neighbors stood in 28%, and did nothing together.
- _The Landing_, in every castle, was a box with platforms. A giant's boots stand there now, one to each side of the window.
- _The Dovecote of Letters_ (97% of castles) had a chest for nothing. Now it is a dare: silver, and then the letters fly.
  They come in a row at the height you are at, so jump. A blow opens one, and there is money in some.
- _One Good Line_ (72%) told of a poem that one never saw. It is there now, with one line on it.

**To see it:** `npm run film quiet`, or `docs/shots/part-2/`: three rooms before and after, two moments, and a clip.

**What is left**

- Runners still get to the lord as often as those who fight. I haven't changed how foes give chase, as all parts share that.
- The Shelf That Can't Stop (`longFall`) is the next weakest room, but only 6% of castles have it.
- The water lilies in the window of the Landing look a little like ledges (`npm run solid`: 102). That window is not mine.
- I have measured how loud the new sounds are, but heard none. The dare pays 150 gold, where the chest had 45 and two jars.

**Changed in what others share,** each small: `puddlewick.ts` exports what the team needs, `pair.ts` has three helpers, grounds are
given the run, `waysOn.ts` exports `doorsFrom`, and secrets may lie in a room whose traps sleep (also in Breakfast for the Brave).

**For AGENTS.md:** say how to add a team of two foes (`src/sim/pairs/`, `TEAMS` in its test, a voice in `pairVoices`, a level in
`levels.ts`), and a trap (`src/sim/traps/`, `src/draw/traps/`, `plans.ts`, and its lines in `feller.ts` and `felledLines.ts`).

## Solutions

- **The Landing:** one small boot lies up on the giant's left boot. Knock it down to the other one, on its mat. Both stamp, pay 40
  gold, and walk to the door that is the shortest way to the lord.
- **One Good Line:** hit the pen that hangs in the neck of the bottle, and don't stand under it. Each drop that you knock off writes a
  line. Three of them end the poem, for 60 gold and a cake.
