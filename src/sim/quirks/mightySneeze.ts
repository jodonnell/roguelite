import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { startMove } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { draw } from "@/src/sim/random"
import type { ShotLook } from "@/src/sim/shots"
import { sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { burstSoon } from "./burstSoon"
import type { Quirk } from "./quirk"

/** The nose begins to tickle so many steps before, and then even more. */
export const TICKLE_STEPS = [84, 42] as const
const LEAST_BETWEEN = 440
const MORE_BETWEEN = 260
const REACH = 380
const OVER = 60
const DAMAGE = 1.4
const THROWN_BACK = 15
const THROWN_UP = 7
/** Too heavy to be blown away. */
const STAYS: readonly ShotLook[] = ["gust", "wave", "puddle"]

const sneeze = (run: Run) => {
  const { hero, stats } = run
  const front = hero.x + hero.facing * REACH
  // Along a slope, it goes up or down with the ground.
  const rise = hero.facing * hero.tilt * REACH
  const box: Box = {
    left: Math.min(hero.x, front),
    right: Math.max(hero.x, front),
    top: hero.y - hero.height - OVER - Math.max(0, rise),
    bottom: hero.y - Math.min(0, rise),
  }
  const { x, y, facing } = hero
  run.events.push({ type: "sneeze", x, y: y - hero.height, direction: facing })
  for (const foe of run.rooms[run.at].foes) {
    if (!overlaps(box, boxOf(foe))) continue
    hurtFoe(run, foe, stats.damage * stats.cuts * DAMAGE, facing)
  }
  for (const shot of run.shots) {
    if (shot.isFriendly || STAYS.includes(shot.look)) continue
    if (!overlaps(box, boxOf(shot))) continue
    // A great ball of ink goes back to where it came from.
    if (!sendBack(run, shot)) burstSoon(shot)
  }
  startMove(hero, "free")
  hero.vx = -facing * THROWN_BACK
  hero.vy = -THROWN_UP
  hero.isGrounded = false
  hero.isJumping = false
}

export const mightySneeze: Quirk = {
  name: "Mighty Sneeze",
  blurb:
    "Sneezes now and then, hitting enemies ahead. Aah... aah... 20% more gold.",
  change(stats) {
    stats.goldShare *= 1.2
  },
  step(run) {
    const { odd, hero, events } = run
    const next = () => LEAST_BETWEEN + draw(run, MORE_BETWEEN)
    odd.sneezeIn = (odd.sneezeIn ?? next()) - 1
    const level = TICKLE_STEPS.findIndex((steps) => steps === odd.sneezeIn)
    if (level >= 0) {
      events.push({ type: "tickle", x: hero.x, y: hero.y, level })
    }
    // It holds it back while it is thrown about, bows, or is busy with its knack.
    const isHeld = hero.move === "hurt" || hero.move === "knack"
    if (odd.sneezeIn > 0 || isHeld || odd.busySteps > 0) return
    odd.sneezeIn = next()
    sneeze(run)
  },
}
