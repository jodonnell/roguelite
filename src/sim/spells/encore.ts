import { dipperBox } from "@/src/sim/heroes/knacks/bees/order"
import { type Box, boxOf } from "@/src/sim/body"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { plungeBox, swingBox } from "@/src/sim/strike"
import {
  conjure,
  type Conjured,
  foesHere,
  follow,
  isMet,
  type Spell,
  tell,
} from "./spell"

const LASTS = 300
/** The blow comes again after so many steps, and is seen for so many more. */
const ECHO_AFTER = 26
const ECHO_STEPS = 12
/** What it takes, as a part of the first. */
const PART = 0.8
/** What a thrown weapon meets on its way, over and under the hero's middle. */
const THROWN_ASIDE = 33

/** Leaves an echo in a box, which looks the way of the blow that was there. */
const leaveEcho = (run: Run, look: string, box: Box, damage: number) => {
  const stats = blowStats(run.hero, run.stats)
  conjure(run, {
    spell: "encore",
    look,
    x: (box.left + box.right) / 2,
    y: box.bottom,
    width: box.right - box.left,
    height: box.bottom - box.top,
    reach: stats.reach,
    might: damage * PART,
  })
}

/** Whether a knack has taken the hero out of its blow as that landed. */
const isCarriedOff = ({ hero, events }: Run) =>
  hero.move === "knack" &&
  hero.moveSteps === 0 &&
  events.some(({ type }) => type === "foeHit")

/** Where the blow of this step hits, and what an echo of it looks like. */
const blowOf = (run: Run): readonly [string, Box] | null => {
  const { hero } = run
  const dipper = dipperBox(run)
  if (dipper) return ["echo", dipper]
  const stats = blowStats(hero, run.stats)
  if (swingPhase(hero, stats) !== "active" && !isCarriedOff(run)) return null
  const swing = swingBox(hero, stats)
  if (swing) return [hero.isHigh ? "thrust" : "echo", swing]
  const middle = hero.y - hero.height / 2
  const front = hero.x + hero.facing * stats.reach
  const [left, right] = [hero.x, front].sort((a, b) => a - b)
  const [top, bottom] = [middle - THROWN_ASIDE, middle + THROWN_ASIDE]
  return ["thrust", { left, right, top, bottom }]
}

const listen = (run: Run, baton: Conjured) => {
  const { hero, events } = run
  const stats = blowStats(hero, run.stats)
  if (events.some(({ type }) => type === "bounce")) {
    baton.count += 1
    leaveEcho(run, "stamp", plungeBox(hero), stats.damage * stats.plunge)
  }
  const blow = blowOf(run)
  if (!blow || baton.swing === hero.swings) return
  baton.swing = hero.swings
  baton.count += 1
  const held = hero.charge / Math.max(1, stats.chargeSteps)
  const charged = 1 + (stats.chargeDamage - 1) * held
  leaveEcho(run, ...blow, stats.damage * stats.cuts * charged)
}

const strikeAgain = (run: Run, echo: Conjured) => {
  const box = boxOf(echo)
  tell(run, echo, "came")
  for (const foe of foesHere(run)) {
    if (isMet(foe, box)) hurtFoe(run, foe, echo.might, echo.facing)
  }
}

export const encore: Spell = {
  name: "Encore",
  blurb: "For a while, each blow strikes there once more.",
  when: "right before you strike",
  cost: 180,
  cast(run) {
    run.conjured = run.conjured.filter(({ look }) => look !== "baton")
    const { x, y, width, height } = run.hero
    conjure(run, { spell: "encore", look: "baton", x, y, width, height })
    return true
  },
  step(run, thing) {
    if (thing.look !== "baton") {
      if (thing.age === ECHO_AFTER) strikeAgain(run, thing)
      return thing.age < ECHO_AFTER + ECHO_STEPS
    }
    follow(thing, run)
    if (run.ending === "fallen") return false
    listen(run, thing)
    if (thing.age < LASTS) return true
    tell(run, thing, "ended")
    return false
  },
}
