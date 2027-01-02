import { boxOf, overlaps } from "@/src/sim/body"
import { type Foe, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import type { Champion } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const UP = 27
const ACROSS = 12
const FLIGHT_STEPS = 45
/** Each gust goes out ever slower, stands still, and is drawn back in ever faster. */
const GUST = { look: "gust", size: 52, damage: 13, gravity: 0 } as const
const SPEED = 8.5
const DRAWN = 0.09
/** One that is hardly moving, as it turns round, is only air. */
const SLACK = 1.4
/** It is back after so long, and a little more on the way up a hill. */
const LASTS = Math.ceil((2 * SPEED) / DRAWN) + 12
/** For so long it lies open once one has come home. */
const OPEN_STEPS = 110

const breatheOut = (foe: Foe, run: Run) => {
  run.events.push({ type: "thud", x: foe.x, y: foe.y })
  const { grid } = run.rooms[run.at]
  for (const way of [1, -1]) {
    const x = foe.x + (way * foe.width) / 2
    const y = walkTo(grid, foe, x)
    if (y === null) continue
    const flight = { vx: way * SPEED, vy: 0, drift: -way * DRAWN, lasts: LASTS }
    launch(run, { ...GUST, x, y, ...flight, by: foe.id })
  }
}

/** Whether this one is its own, and is home again. */
const isHome = (foe: Foe) => (shot: Run["shots"][number]) =>
  shot.by === foe.id &&
  shot.vx * (shot.drift ?? 0) > 0 &&
  overlaps(boxOf(shot), boxOf(foe))

/**
 * It leaps high and slams itself shut: a gust goes both ways along the floor. Then it
 * draws them in again. What has hit nobody on the way blows it wide open.
 */
export const omnibus: Champion = {
  name: "The Complete Works",
  greeting: "In eleven volumes. Sit down.",
  size: 1.12,
  crown: 44,
  health: 3.8,
  chances: 3,
  gold: 50,
  // It is bound in cloth, and lighter than others of its kind.
  traits: { weight: 2.2, softness: softWhenDazed },
  minds(foe, run) {
    for (const shot of run.shots) {
      if (shot.by !== foe.id || shot.look !== GUST.look) continue
      shot.damage = Math.abs(shot.vx) < SLACK ? 0 : GUST.damage
    }
    const home = run.shots.filter(isHome(foe))
    if (home.length === 0) return
    run.shots = run.shots.filter((shot) => !home.includes(shot))
    dazeLord(run, foe, OPEN_STEPS)
  },
  trick: {
    windupSteps: 52,
    restSteps: LASTS,
    prepare(foe, run) {
      foe.vx = 0
      turnToHero(foe, run)
    },
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        const { x } = wayToHero(foe, run)
        foe.aimX = Math.max(-ACROSS, Math.min(ACROSS, x / FLIGHT_STEPS))
        foe.vy = -UP
      }
      if (foe.moodSteps > 1 && foe.isGrounded) {
        foe.vx = 0
        breatheOut(foe, run)
        return "done"
      }
      foe.vx = foe.aimX
      return "on"
    },
  },
}
