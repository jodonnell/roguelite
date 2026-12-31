import { CELL } from "@/src/sim/grid"
import { type Hero, stand } from "@/src/sim/hero"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind, Ledge } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"

/*
 * What of the furniture one can stand on, as it is now. In the bot's thoughts it
 * keeps still, and nothing happens to it when somebody comes down on it.
 */

const TINY = 0.5

export const ledgesNow = (run: Run): Ledge[] =>
  run.rooms[run.at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    return [...(kind.ledges?.(piece, run) ?? [])]
  })

/** The same for all ledges that are nearly where these are. */
export const keyOf = (ledges: readonly Ledge[]) =>
  ledges
    .map(({ left, y }) => [left, y].map((at) => Math.round(at / CELL)).join())
    .join(" ")

/** Holds a hero that comes down on one of them. */
export const holdOn = (
  ledges: readonly Ledge[],
  hero: Hero,
  stats: Stats,
  wasGrounded: boolean,
) => {
  if (hero.vy < 0) return
  let floor = Infinity
  for (const { left, right, y } of ledges) {
    if (hero.x + hero.width / 2 <= left || hero.x - hero.width / 2 >= right)
      continue
    if (hero.wasY <= y + TINY && hero.y >= y) floor = Math.min(floor, y)
  }
  if (floor === Infinity) return
  hero.y = floor
  hero.vy = 0
  hero.isGrounded = true
  stand(hero, stats, wasGrounded, [])
}
