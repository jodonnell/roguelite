import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

const SPEED = 10

/** Something heavy has come down: a gust goes both ways along the floor. */
export const blowGusts = (
  foe: Foe,
  run: Run,
  { damage, lasts }: Readonly<{ damage: number; lasts: number }>,
) => {
  run.events.push({ type: "thud", x: foe.x, y: foe.y })
  const { grid } = run.rooms[run.at]
  for (const way of [1, -1]) {
    const x = foe.x + (way * foe.width) / 2
    const y = walkTo(grid, foe, x)
    if (y === null) continue
    launch(run, {
      look: "gust",
      size: 52,
      damage,
      gravity: 0,
      x,
      y,
      vx: way * SPEED,
      vy: 0,
      lasts,
    })
  }
}
