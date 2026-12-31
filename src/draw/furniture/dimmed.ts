import type { Piece } from "@/src/sim/furniture/piece"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { FurnitureFigure, FurnitureLook } from "./figure"

/** So much of its light is left to a great thing that rests while there are foes. */
const AMONG_FOES = 0.62
/** And to what looks as if it were alive, as each eye that shines is taken for a foe. */
const EYES_AMONG_FOES = 0.42
const QUICK = 0.12
const SLOW = 0.03
/** How far it shines around itself once all foes are gone, and how warmly. */
const GLOW = { reach: 420, color: [1, 0.8, 0.5], strength: 0.55 } as const

const isPeaceful = ({ rooms, at }: Run) => isWon(rooms[at])

/** Goes to the light that is asked for, in every step. */
const lit = (
  figure: FurnitureFigure,
  goalIn: (run: Run) => number,
  run: Run,
) => {
  let light = goalIn(run)
  const show = () => {
    const tint = Math.round(255 * light) * 0x10101
    figure.view.tint = tint
    if (figure.front) figure.front.tint = tint
  }
  show()
  return {
    now: () => light,
    step(now: Run) {
      figure.step?.(now)
      const goal = goalIn(now)
      light += (goal - light) * (goal > light ? QUICK : SLOW)
      show()
    },
  }
}

/**
 * A look that steps back behind the foes until they are gone. Whatever is at work
 * lights up, as it is something to look out for.
 */
export const dimmed = (look: FurnitureLook): FurnitureLook => ({
  ...look,
  create(piece, run) {
    const figure = look.create(piece, run)
    const isAtWork = () => piece.state !== "" || piece.vx !== 0
    const { step } = lit(
      figure,
      (now) => (isPeaceful(now) || isAtWork() ? 1 : AMONG_FOES),
      run,
    )
    return { ...figure, step }
  },
})

/**
 * For all that has eyes and is no foe. It is darker than the foes for as long as there
 * are some, whatever it does, and glows when the room is won.
 */
export const withEyes = (look: FurnitureLook): FurnitureLook => ({
  ...look,
  create(piece: Piece, run) {
    const figure = look.create(piece, run)
    const { now, step } = lit(
      figure,
      (next) => (isPeaceful(next) ? 1 : EYES_AMONG_FOES),
      run,
    )
    return {
      ...figure,
      step,
      lights() {
        const own = figure.lights?.() ?? []
        const part = (now() - EYES_AMONG_FOES) / (1 - EYES_AMONG_FOES)
        if (part < 0.02) return own
        const strength = GLOW.strength * part
        return [...own, { ...GLOW, x: piece.x, y: piece.y, strength }]
      },
    }
  },
})
