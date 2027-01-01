/*
 * What the scripts that measure the game ask its rules, so that whatever is new there is
 * measured too, and nobody has to remember it.
 */
import "../test/setup/load.ts"

// The rules import each other in circles, and have to be loaded from this end.
await import("../src/sim/run.ts")
const { heroes } = await import("../src/sim/heroes/index.ts")
const { ideasOf } = await import("../src/sim/ideas.ts")
const { lordNames, lords } = await import("../src/sim/lords/index.ts")
const { lordsOf, parts } = await import("../src/sim/parts.ts")

/** In the order of their names. */
export const HEROES = Object.keys(heroes).sort()

export const PARTS = parts.length

/** The halls at the ends of the parts, one part after the other. */
export const HALLS = parts.flatMap((_, part) => lordsOf(part))

/** Every hall of a lord, in which part it is, if in any, and what that lord can think of. */
export const LORDS = [
  ...new Set([...HALLS, ...lordNames.map((name) => lords[name].hall)]),
].map((hall) => ({
  hall,
  part: parts.findIndex((_, part) => lordsOf(part).includes(hall)),
  ideas: ideasOf(hall),
}))
