import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { lightLamp } from "./nightLamp"
import { type FurnitureKind, isOn, type Piece, setState, tell } from "./piece"

/** Its back, on which there is room for one. */
export const BACK_WIDTH = 3.4 * CELL
const BODY_HEIGHT = 1.1 * CELL
/** It rests this far below a lamp, and beside it towards the middle of the shaft. */
const RESTS_BELOW = 1.6 * CELL
const RESTS_ASIDE = 2.6 * CELL
const ACCELERATION = 0.35
const MOST_SPEED = 9
/** From this speed on it knocks foes over. */
const KNOCKS_FROM = 4
const DAMAGE = 24
/** With somebody on its back, it stays at a lamp for so long. */
const TIRES_AFTER = 55

/** The gold in the dust of its wings, for each lamp that it takes somebody to. */
const DUST = 7

const shed = (piece: Piece, lamp: Piece, run: Run) => {
  // `spin` tells whether that lamp has had its share.
  if (lamp.spin > 0) return
  lamp.spin = 1
  tell(run, piece, "sheds")
  spillGold(run, DUST, piece.x, piece.y - CELL)
}

/** Where it rests when a lamp is lit: at the side of it where there is more room. */
const restBy = (lamp: Piece, run: Run) => {
  const { grid } = run.rooms[run.at]
  const isLeft = lamp.x < (grid[0].length * CELL) / 2
  return {
    x: lamp.x + (isLeft ? RESTS_ASIDE : -RESTS_ASIDE),
    y: lamp.y + RESTS_BELOW,
  }
}

const ledgeOf = ({ x, y }: Piece) => ({
  left: x - BACK_WIDTH / 2,
  right: x + BACK_WIDTH / 2,
  y,
})

/** The next lamp up from here, or the lowest one from the top. */
const lampAfter = (lamp: Piece, run: Run) => {
  const lamps = run.rooms[run.at].pieces
    .filter(({ kind }) => kind === "nightLamp")
    .toSorted((a, b) => b.homeY - a.homeY)
  return lamps[(lamps.indexOf(lamp) + 1) % lamps.length]
}

const bodyOf = ({ x, y }: Piece): Box => ({
  left: x - BACK_WIDTH / 2,
  right: x + BACK_WIDTH / 2,
  top: y,
  bottom: y + BODY_HEIGHT,
})

/**
 * A moth as big as a cart. It flies to the lamp that is lit, whoever is on its back.
 * Whoever stays there is taken on, from lamp to lamp, as each lights up for it.
 */
export const moth: FurnitureKind = {
  ledges: (piece) => [ledgeOf(piece)],
  step(piece, run) {
    const { pieces, foes } = run.rooms[run.at]
    const lamp = pieces.find(
      ({ kind, state }) => kind === "nightLamp" && state === "lit",
    )
    if (!lamp) return
    const to = restBy(lamp, run)
    const x = to.x - piece.x
    const y = to.y - piece.y
    const far = Math.hypot(x, y)
    if (far < 1) {
      piece.x = to.x
      piece.y = to.y
      piece.vx = 0
      piece.vy = 0
      if (piece.state !== "rests") {
        setState(piece, "rests")
        if (isOn(run, ledgeOf(piece))) shed(piece, lamp, run)
      }
      if (!isOn(run, ledgeOf(piece))) piece.steps = 0
      if (piece.steps >= TIRES_AFTER) lightLamp(run, lampAfter(lamp, run))
      return
    }
    if (piece.state !== "flies") {
      setState(piece, "flies")
      tell(run, piece, "takesOff")
    }
    // It sets off slowly, and slows down before it is there.
    const now = Math.hypot(piece.vx, piece.vy)
    const speed = Math.min(
      MOST_SPEED,
      now + ACCELERATION,
      Math.max(0.6, far / 14),
      far,
    )
    piece.vx = (x / far) * speed
    piece.vy = (y / far) * speed
    piece.x += piece.vx
    piece.y += piece.vy
    if (speed < KNOCKS_FROM) return
    for (const foe of foes) {
      if (foe.stunSteps > 0 || !overlaps(bodyOf(piece), boxOf(foe))) continue
      hurtFoe(run, foe, DAMAGE, foe.x < piece.x ? -1 : 1)
    }
  },
}
