import { type Body, boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How long its bar is, from the spring in the middle of the board. */
export const BAR = 6 * CELL
/** It warns for so long: time to get off the board from its middle. */
export const CREAK_STEPS = 66
/** From lying on the one side to lying on the other. */
const SNAP_STEPS = 9
const LIES_STEPS = 260
const WIND_STEPS = 110
/** What is touched is the spring, and the bait to the right of it. */
const SPRING = 0.9 * CELL
export const BAIT = 2.7 * CELL
const FOE_DAMAGE = 60
const HERO_DAMAGE = 18

/** Where its bar is: from 0, set, on the left, to 1, sprung, on the right. */
export const sprungPart = ({ state, steps }: Piece): number => {
  if (state === "snaps") return Math.min(1, steps / SNAP_STEPS)
  if (state === "lies") return 1
  if (state === "winds") return Math.max(0, 1 - steps / WIND_STEPS)
  return 0
}

/**
 * A trap for a mouse as big as a horse. Whoever touches its bait hears it creak.
 * Then its bar flies over from the left to the right, through all that is there.
 */
export const mouseTrap: FurnitureKind = {
  boxes: ({ x, y, state }) =>
    state === ""
      ? [{ left: x - SPRING, right: x + BAIT, top: y - CELL / 2, bottom: y }]
      : [],
  struck(piece, run) {
    if (piece.state !== "") return
    setState(piece, "creaks")
    tell(run, piece, "creaks")
  },
  step(piece, run) {
    const { hero } = run
    /** Whether the bar has gone through something in this step. */
    const isSwept = (body: Body) => {
      const { left, right } = boxOf(body)
      const nearX = Math.max(left, Math.min(right, piece.x))
      const up = piece.y - body.y
      if (Math.hypot(nearX - piece.x, up) > BAR) return false
      const middle = up + body.height / 2
      const angle = Math.atan2(middle, piece.x - body.x) / Math.PI
      const from = (piece.steps - 1) / SNAP_STEPS
      const to = piece.steps / SNAP_STEPS
      return angle >= from - 0.04 && angle <= to + 0.04
    }
    switch (piece.state) {
      case "creaks":
        if (piece.steps < CREAK_STEPS) break
        setState(piece, "snaps")
        break
      case "snaps": {
        const { foes } = run.rooms[run.at]
        for (const foe of foes) {
          if (foe.stunSteps === 0 && isSwept(foe)) {
            hurtFoe(run, foe, FOE_DAMAGE, 1)
          }
        }
        if (isSwept(hero))
          hurtHero(run, HERO_DAMAGE, hero.x - 1, {
            type: "piece",
            kind: piece.kind,
          })
        if (piece.steps < SNAP_STEPS) break
        setState(piece, "lies")
        tell(run, piece, "crash", { x: piece.x + BAR * 0.7, y: piece.y })
        break
      }
      case "lies":
        if (piece.steps < LIES_STEPS) break
        setState(piece, "winds")
        tell(run, piece, "winds")
        break
      case "winds":
        if (piece.steps >= WIND_STEPS) setState(piece, "")
        break
    }
  },
}
