import { boxOf } from "@/src/sim/body"
import { isFree } from "@/src/sim/champions/court"
import { colorRoom } from "@/src/sim/color"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { nextIdIn } from "@/src/sim/room"
import type { Room, Run } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { isLit, tellOf } from "./candles"

/** What a foe has of its health when it gets up again. */
const HEALTH_PART = 0.5
/** The blow that felled it doesn't put its glimmer out as well. */
const SAFE_STEPS = 20
/** What has just got up is safe for a moment, and does nothing. */
const RISING_STEPS = 24

/** What hangs from a place of its own can't get up from anywhere else. */
const STAYS_DOWN: readonly FoeName[] = ["cousin", "glimmer", "moonbob"]

export const stubbornStub: Candle = {
  name: "The Stubborn Stub",
  rule: "Whoever falls leaves a glimmer, and gets up again from it. Put it out!",
  riches: 0.05,
  flame: "#8ff0d0",
}

/** It looks for room so far aside and so far up, the nearest first. */
const ASIDE = [0, 10, -10, 20, -20, 32, -32, 48, -48]
const UP = [0, 8, 20, 40, 60]

/** Moves a foe out of the walls that it is too wide or too high for. */
const makeRoom = (room: Room, foe: Foe): Foe => {
  const { x, y } = foe
  for (const up of UP) {
    for (const aside of ASIDE) {
      Object.assign(foe, { x: x + aside, y: y - up })
      if (isFree(room, boxOf(foe))) return foe
    }
  }
  // There has always been room where it was at first.
  return Object.assign(foe, { x: foe.homeX, y: foe.homeY })
}

const canRise = ({ kind, reign, hasRisen }: Foe) => {
  const { isBoss, splitsInto } = kindOf(kind)
  return (
    !isBoss && !splitsInto && !reign && !hasRisen && !STAYS_DOWN.includes(kind)
  )
}

/** Leaves the glimmer of a foe that has just fallen. */
export const leaveGlimmer = (run: Run, foe: Foe) => {
  if (!isLit(run, "stubbornStub") || !canRise(foe)) return
  const room = run.rooms[run.at]
  const lift = foe.height / 2 - kindOf("glimmer").height / 2
  const glimmer = createFoe("glimmer", nextIdIn(room), foe.x, foe.y - lift)
  Object.assign(glimmer, {
    homeX: foe.homeX,
    homeY: foe.homeY,
    rises: foe.kind,
    isPicked: foe.isPicked,
    safeSteps: SAFE_STEPS,
  })
  makeRoom(room, glimmer)
  room.foes.push(glimmer)
  room.lostFoes += 1
}

/** Lets a foe get up again that has been away, with what is left of it. */
export const weaken = (foe: Foe): Foe =>
  Object.assign(foe, {
    hasRisen: true,
    health: Math.ceil(kindOf(foe.kind).health * HEALTH_PART),
  })

/** Lets the foe get up again of which this is the glimmer. */
export const rise = (run: Run, glimmer: Foe) => {
  const { rises, x, homeX, homeY, isPicked } = glimmer
  if (!rises) return
  const room = run.rooms[run.at]
  const lift = kindOf(rises).height / 2 - glimmer.height / 2
  const foe = weaken(createFoe(rises, glimmer.id, x, glimmer.y + lift))
  Object.assign(foe, {
    homeX,
    homeY,
    isPicked,
    safeSteps: RISING_STEPS,
    stunSteps: RISING_STEPS,
  })
  makeRoom(room, foe)
  room.foes = room.foes.map((one) => (one === glimmer ? foe : one))
  colorRoom(room)
  tellOf(
    run,
    "stubbornStub",
    "rises",
    { x: foe.x, y: foe.y - foe.height / 2 },
    foe.height,
  )
}
