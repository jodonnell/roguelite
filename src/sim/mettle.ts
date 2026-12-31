import type { Run } from "./state"

/*
 * A family gets stronger with all that it buys, and an heir with all that it finds. So
 * does what it meets, from one part of the castle to the next.
 */

type Mettle = Readonly<{
  /** How many times as much each hit takes from the hero. */
  harm: number
  /** How many times as much it takes to fell somebody. */
  toughness: number
}>

/**
 * In the first part, and so much more in each one behind it. Bold foes hurt more as
 * well, see `help.ts`, and they get bolder from part to part.
 */
const FOES = { harm: 1, toughness: 1 }
const FOES_EACH = { harm: 0.21, toughness: 0.45 }
/** The first lord is one that a young family can beat. The last asks for all it has. */
const LORDS = { harm: 1, toughness: 0.96 }
const LORDS_EACH = { harm: 0.38, toughness: 0.58 }

export const mettleOf = ({
  part,
  at,
  castle,
}: Pick<Run, "part" | "at" | "castle">): Mettle => {
  const [first, each] =
    at === castle.boss ? [LORDS, LORDS_EACH] : [FOES, FOES_EACH]
  return {
    harm: first.harm + each.harm * part,
    toughness: first.toughness + each.toughness * part,
  }
}
