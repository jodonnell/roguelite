import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

const SPEED = 5.4
const UP = 6.5

/** Spits out a ball of ink that bounces along. Hit it, and it goes back. */
export const spitBall = (
  foe: Foe,
  run: Run,
  {
    damage,
    bounces,
    over = foe.height * 0.35,
    up = UP,
  }: Readonly<{
    damage: number
    bounces: number
    /** So high over the floor it begins, and so fast it goes up from there. */
    over?: number
    up?: number
  }>,
) =>
  launch(run, {
    look: "ball",
    size: 64,
    damage,
    gravity: 0.33,
    x: foe.x + (foe.facing * foe.width) / 2,
    y: foe.y - over,
    vx: foe.facing * SPEED,
    vy: -up,
    bounces,
  })
