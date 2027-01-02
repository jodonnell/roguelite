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

/** What who lives in the halls of this part is made of. */
export const foeMettleIn = (part: number): Mettle => ({
  harm: FOES.harm + FOES_EACH.harm * part,
  toughness: FOES.toughness + FOES_EACH.toughness * part,
})

export const mettleOf = ({
  part,
  at,
  castle,
  rooms,
}: Pick<Run, "part" | "at" | "castle" | "rooms">): Mettle => {
  if (at !== castle.boss) {
    const { harm, toughness } = foeMettleIn(part)
    const { visitor } = rooms[at]
    if (!visitor) return { harm, toughness }
    return {
      harm: harm * visitor.harm,
      toughness: toughness * visitor.toughness,
    }
  }
  return {
    harm: LORDS.harm + LORDS_EACH.harm * part,
    toughness: LORDS.toughness + LORDS_EACH.toughness * part,
  }
}
