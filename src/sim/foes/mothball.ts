import { CELL, cellAt, isThin } from "@/src/sim/grid"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { ledgesOn } from "./tallboyarBody"

/*
 * Mothballs, as large as a head. They fall down the front of the Tallboyar, and hop from
 * drawer to drawer. One that is struck goes back into him.
 */

export const MOTHBALL = {
  look: "mothball",
  size: 58,
  damage: 17,
  gravity: 0.34,
} as const
const HOPS = 5
const HOP_SPEED = 8.5
const ASIDE = 2.6

export const dropMothball = (run: Run, x: number, y: number) =>
  launch(run, { ...MOTHBALL, x, y, vx: 0, vy: 9, bounces: HOPS })

/** Hops on from a beam or from an open drawer, if it has come down on one just now. */
export const hop = (run: Run, shot: Shot) => {
  const { x, y, wasY, vy } = shot
  if (shot.isFriendly || vy <= 0 || !shot.bounces) return
  const { grid, pieces } = run.rooms[run.at]
  const row = Math.floor(y / CELL)
  const isOnBeam =
    wasY <= row * CELL && isThin(cellAt(grid, Math.floor(x / CELL), row))
  const ledges = pieces.flatMap(({ tall }) => (tall ? ledgesOn(tall) : []))
  const under = ledges.find(
    (ledge) =>
      x > ledge.left && x < ledge.right && wasY <= ledge.y && y >= ledge.y,
  )
  if (!isOnBeam && !under) return
  shot.y = under?.y ?? row * CELL
  shot.vy = -HOP_SPEED
  // It rolls off to the nearer end of what it has come down on.
  const middle = under ? (under.left + under.right) / 2 : x - (shot.vx || 1)
  shot.vx = x < middle ? -ASIDE : ASIDE
  shot.bounces -= 1
  run.events.push({ type: "bounced", x: shot.x, y: shot.y })
}
