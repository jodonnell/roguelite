import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { FurnitureLook } from "./figure"

/** So much of its light is left to a great thing that rests while there are foes. */
const AMONG_FOES = 0.62
const QUICK = 0.12
const SLOW = 0.03

/**
 * A look that steps back behind the foes until they are gone. Whatever is at work
 * lights up, as it is something to look out for.
 */
export const dimmed = (look: FurnitureLook): FurnitureLook => ({
  ...look,
  create(piece, run) {
    const figure = look.create(piece, run)
    const goalIn = ({ rooms, at }: Run) =>
      isWon(rooms[at]) || piece.state !== "" || piece.vx !== 0 ? 1 : AMONG_FOES
    let light = goalIn(run)
    const show = () => {
      figure.view.tint = Math.round(255 * light) * 0x10101
    }
    show()
    return {
      ...figure,
      step(now) {
        figure.step?.(now)
        const goal = goalIn(now)
        light += (goal - light) * (goal > light ? QUICK : SLOW)
        show()
      },
    }
  },
})
