import { boxOf, type Box, moveBody, overlaps } from "@/src/sim/body"
import { heftOf } from "@/src/sim/champions/bearing"
import { isAtTrick } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { lay, tellOf, type Trinket } from "./trinket"

export const MOON_REACH = 430
export const MOON_STEPS = 200
const PULL_SPEED = 5.5
/** Those that are there already stay as they are. */
const CLOSE = 30
const STEADY_WEIGHT = 5
const SWALLOWS = 85

const pull = (run: Run, foe: Foe, x: number, y: number) => {
  const { flies } = kindOf(foe.kind)
  const weight = heftOf(foe)
  const across = x - foe.x
  const down = y - (foe.y - foe.height / 2)
  const away = Math.hypot(across, down)
  if (
    weight >= STEADY_WEIGHT ||
    away > MOON_REACH ||
    isAtTrick(foe) ||
    foe.heldSteps > 0
  )
    return
  const speed = PULL_SPEED / Math.max(1, weight)
  // The foe goes on by itself. This only draws it along.
  const drawn = { ...foe, vx: 0, vy: 0 }
  if (Math.abs(across) > CLOSE) drawn.vx = Math.sign(across) * speed
  if (flies && Math.abs(down) > CLOSE) drawn.vy = Math.sign(down) * speed
  moveBody(drawn, run.rooms[run.at].grid, flies)
  // What walks goes up and down slopes with it.
  foe.x = drawn.x
  foe.y = drawn.y
}

const swallow = (run: Run, x: number, y: number) => {
  const mouth: Box = {
    left: x - SWALLOWS,
    right: x + SWALLOWS,
    top: y - SWALLOWS,
    bottom: y + SWALLOWS,
  }
  for (const shot of run.shots) {
    if (shot.isFriendly || !overlaps(mouth, boxOf(shot))) continue
    takeAway(run, shot)
    const middle = shot.y - shot.height / 2
    run.events.push({ type: "burst", x: shot.x, y: middle, shot: shot.look })
  }
}

/** It hangs in the air, draws all foes together, and swallows what they throw. */
export const moon: Trinket = {
  name: "Moon",
  speed: 15,
  gravity: 0,
  size: 52,
  damage: 5,
  lasts: 26,
  meets(run, things, one, what) {
    const x = what === "wall" ? one.wasX : one.x
    const y = (what === "wall" ? one.wasY : one.y) - one.height / 2
    lay(things, "moon", x, y)
    tellOf(run, "moon", 0.15, { x, y })
    return false
  },
  lies: {
    steps: MOON_STEPS,
    step(run, _, { x, y }) {
      for (const foe of run.rooms[run.at].foes) pull(run, foe, x, y)
      swallow(run, x, y)
      return true
    },
  },
}
