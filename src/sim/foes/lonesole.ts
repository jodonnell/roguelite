import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood } from "./foe"
import { leapAtHero } from "./leap"

/** One that a blow has brought down in the middle of a stride lies there for longer. */
const DROPPED_STEPS = 120
const REST_STEPS = 96
const TREAD_DAMAGE = 24
const TREAD_ASIDE = 14

const stride = leapAtHero({
  noticesWithin: 11 * CELL,
  idleSteps: 44,
  windupSteps: 58,
  restSteps: REST_STEPS,
  // So high that there is room under it, and so slowly that one can get there.
  up: 23,
  across: 12,
  flightSteps: 38,
})

/** It doesn't look whom it treads on. */
export const tread = (foe: Foe, run: Run) => {
  run.events.push({
    type: "antic",
    foe: "lonesole",
    what: "treads",
    x: foe.x,
    y: foe.y,
  })
  const { left, right, top, bottom } = boxOf(foe)
  const under = {
    left: left - TREAD_ASIDE,
    right: right + TREAD_ASIDE,
    top,
    bottom: bottom + 1,
  }
  const others = run.rooms[run.at].foes.filter((one) => one !== foe)
  for (const other of others) {
    if (!overlaps(under, boxOf(other))) continue
    launch(run, {
      look: "tread",
      size: 20,
      damage: TREAD_DAMAGE,
      gravity: 0,
      x: other.x,
      y: other.y - other.height / 2 + 10,
      vx: 0,
      vy: 0,
      isFriendly: true,
      struck: others
        .filter((one) => one !== other)
        .map(({ id }) => id)
        .concat(foe.id),
      lasts: 1,
    })
  }
}

/**
 * The boot of a giant, which has lost the other one and fills a doorway. It lifts its
 * toe, and then takes one huge stride to where the hero is. There is room under it
 * while it is up: run through there, and hit its heel.
 */
export const lonesole: FoeKind = {
  name: "Lonesole",
  mark: "j",
  width: 170,
  height: 176,
  health: 44,
  weight: 3,
  touch: 18,
  gold: 14,
  // Whom it can tread on.
  goesWith: ["fortywink", "tapewyrm", "battledore"],
  bestWith: ["tapewyrm"],
  softness: ({ mood }) => (mood === "rest" ? 1.3 : 1),
  act(foe, run) {
    if (foe.attack === "dropped") {
      foe.vx *= 0.8
      if (foe.mood !== "rest") {
        if (foe.isGrounded) setMood(foe, "rest")
      } else if (foe.moodSteps >= DROPPED_STEPS) {
        foe.attack = ""
        setMood(foe, "idle")
      }
      return
    }
    const { mood } = foe
    stride(foe, run)
    if (mood === "strike" && foe.mood === "rest") tread(foe, run)
  },
}
