import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

const SPEED = 5.4
const UP = 6.5

/** Spits out a ball of ink that bounces along. Hit it, and it goes back. */
export const spitBall = (
  foe: Foe,
  run: Run,
  { damage, bounces }: Readonly<{ damage: number; bounces: number }>,
) =>
  launch(run, {
    look: "ball",
    size: 64,
    damage,
    gravity: 0.33,
    x: foe.x + (foe.facing * foe.width) / 2,
    y: foe.y - foe.height * 0.35,
    vx: foe.facing * SPEED,
    vy: -UP,
    bounces,
  })
