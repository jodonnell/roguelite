import { boxOf, overlaps } from "@/src/sim/body"
import { type Foe, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { omnibus as plain } from "@/src/sim/foes/omnibus"
import { type Champion, DAZED, TRICK } from "./champion"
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
/**
 * In which steps of its trick it does what: it breathes in, is pressed flat, and its eyes pop
 * out, always as long before it leaps.
 */
export const PRESSES = { flat: 9, tells: 40, leaps: 52 } as const
/** In the air it opens from here on, and it comes down with a clap. */
export const OPENS_UP_AT = 12
/** Once it has clapped shut, so long passes until it draws its breath again. */
export const INHALES = { from: 46, to: LASTS - 12 } as const

/** For so long it lies open once one has come home. */
const OPEN_STEPS = 110

/** Its laurels can be hit too, and its pages as they fly, and they hurt nobody. */
const wornBox = ({ x, y, width, height, attack, facing }: Foe) => {
  const isApart = attack === TRICK || attack === DAZED
  const [up, ahead, back] = isApart ? [180, 90, 270] : [80, 65, 40]
  const half = width / 2
  return {
    left: x - half - (facing > 0 ? back : ahead),
    right: x + half + (facing > 0 ? ahead : back),
    top: y - height - up,
    bottom: y,
  }
}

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
  crown: 50,
  health: 3.8,
  chances: 3,
  gold: 50,
  // It is bound in cloth, and lighter than others of its kind.
  traits: {
    weight: 2.2,
    softness: softWhenDazed,
    parts: (foe) => [
      ...(plain.parts?.(foe) ?? []),
      { box: wornBox(foe), hurts: false },
    ],
  },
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
    windupSteps: PRESSES.leaps,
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
