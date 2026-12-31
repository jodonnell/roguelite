import { CELL, cellAt } from "@/src/sim/grid"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

/** So many cells of the room are open to each side at least: it is a stage. */
export const STAGE_ASIDE = 5
/** So much stone is under the floor there, for somebody to sit before. */
const DEEP = 2

export const frontRow: SecretKind = {
  sign: "Somebody sits before the stage with their back to you, and watches.",
  answer: "Show four different tricks: jump, swing, plunge, bow and so on.",
  lay: (site) =>
    layOddment(site, "frontRow", {
      aside: 2,
      over: 4,
      isGood: ({ grid }, { x, y }) => {
        const column = Math.floor(x / CELL)
        const row = y / CELL
        const isOpen = Array.from({ length: 2 * STAGE_ASIDE + 1 }, (_, i) =>
          cellAt(grid, column + i - STAGE_ASIDE, row - 1),
        ).every((cell) => cell !== "solid")
        return (
          isOpen &&
          [-1, 0, 1].every((by) =>
            Array.from({ length: DEEP }, (_, down) =>
              cellAt(grid, column + by, row + down),
            ).every((cell) => cell === "solid"),
          )
        )
      },
    }),
}
