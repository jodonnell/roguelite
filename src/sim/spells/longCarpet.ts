import { boxOf, overlaps } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { matesOf } from "./stitchInTime"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  daze,
  foeById,
  foesHere,
  groundBelow,
  isFree,
  isSteady,
  type Spell,
  stun,
  tell,
} from "./spell"

/** It is as long as so many strips. */
const LONGEST = 12
export const STRIP = CELL
/** So many strips roll out, and are pulled back, in a step. */
const ROLLS_OUT = 0.7
const PULLED_BACK = 0.55
/** For so long it lies there, and somebody bends down for its fringe. */
export const LYING_STEPS = 16
/** Whoever is so near to it stands on it. */
const NEAR = 34
/** Those who come along are put down so far from the hero. */
const PUT_DOWN = 1.4 * CELL
/** What a stunned foe keeps of its speed, before it moves. */
const BRAKING = 0.86
const DAMAGE = 1.2
const STEADY_DAMAGE = 1.6
const DAZED_STEPS = 80
const TUB_SPEED = 25

/** Where the strip with this number lies, or null if the ground ends before. */
const placeOf = (run: Run, carpet: Conjured, i: number) => {
  const { grid } = run.rooms[run.at]
  const { x, y, facing } = carpet
  const at = x + facing * STRIP * (i + 0.5)
  const [middle, end] = [0, STRIP / 2 - 1].map((far) =>
    walkTo(grid, { x, y }, at + facing * far),
  )
  if (middle === null || end === null) return null
  const box = {
    left: at - STRIP / 2,
    right: at + STRIP / 2,
    // On a slope, the ground on its higher side isn't in its way.
    top: Math.min(middle, end) - 2 * CELL,
    bottom: Math.min(middle, end) - Math.abs(middle - end) - 1,
  }
  if (!isFree(grid, box)) return null
  const rise = ((end - middle) / (STRIP / 2 - 1)) * facing
  return { x: at, y: middle, way: Math.atan(rise) }
}

const stripsOf = ({ conjured }: Run) =>
  conjured.filter(({ look }) => look === "strip")

const rollOut = (run: Run, carpet: Conjured): boolean => {
  carpet.reach += ROLLS_OUT
  while (carpet.count < carpet.reach) {
    const place = carpet.count < LONGEST && placeOf(run, carpet, carpet.count)
    if (!place) {
      become(carpet, "lying")
      return true
    }
    const size = { width: STRIP, height: 14 }
    const { facing, count } = carpet
    const strip = { look: "strip", count, facing, ...place, ...size }
    conjure(run, { spell: "longCarpet", ...strip })
    carpet.count += 1
  }
  return true
}

/** Whoever stands on it, and all who are sewn to them. */
const pull = (run: Run, carpet: Conjured) => {
  become(carpet, "pulled")
  tell(run, carpet, "worked")
  carpet.reach = carpet.count
  const boxes = stripsOf(run).map(({ x, y }) => ({
    left: x - STRIP / 2,
    right: x + STRIP / 2,
    top: y - NEAR,
    bottom: y + 2,
  }))
  const isOn = (body: Parameters<typeof boxOf>[0]) =>
    boxes.some((box) => overlaps(box, boxOf(body)))
  const caught = foesHere(run).filter((foe) => !foe.safeSteps && isOn(foe))
  const along = new Set(caught.flatMap((foe) => [foe, ...matesOf(run, foe)]))
  for (const foe of along) {
    if (isSteady(foe)) {
      const damage = carpet.might * STEADY_DAMAGE
      hurtFoe(run, foe, damage, awayFrom(foe.x, carpet.x))
    } else {
      carpet.struck.push(foe.id)
      if (foe.mood !== "rest") setMood(foe, "idle")
    }
  }
  for (const loot of run.rooms[run.at].loot) {
    if (loot.look === "coin" && isOn(loot)) loot.isTaken = true
  }
  for (const thing of run.conjured) {
    if (thing.look !== "standing" || !isOn(thing)) continue
    thing.vx = -carpet.facing * TUB_SPEED
    thing.struck = [...carpet.struck]
  }
}

const drag = (run: Run, carpet: Conjured): boolean => {
  carpet.reach -= PULLED_BACK
  const end = carpet.reach * STRIP
  const isDone = end <= 0
  for (const id of carpet.struck) {
    const foe = foeById(run, id)
    if (!foe) continue
    stun(foe, 2)
    const far = (foe.x - carpet.x) * carpet.facing
    // It comes along as soon as the end of the carpet has got to it.
    const goal = Math.max(PUT_DOWN, end)
    foe.vx = far > goal ? (-carpet.facing * (far - goal)) / BRAKING : 0
    const fastest = (STRIP * PULLED_BACK * 1.5) / BRAKING
    foe.vx = Math.max(-fastest, Math.min(fastest, foe.vx))
    if (!isDone) continue
    hurtFoe(run, foe, carpet.might * DAMAGE, carpet.facing, { push: 0 })
    daze(foe, DAZED_STEPS)
  }
  if (isDone && carpet.struck.length > 0) tell(run, carpet, "struck")
  return !isDone
}

export const longCarpet: Spell = {
  name: "The Long Carpet",
  blurb: "Roll it out, and pull. Whoever stands on it comes along.",
  cost: 130,
  cast(run) {
    const { x, y, facing } = run.hero
    const { grid } = run.rooms[run.at]
    const ground = groundBelow(grid, x, y - 1)
    if (ground === null) return false
    const place = { x, y: ground, width: 30, height: 30 }
    const carpet = { look: "rolling", facing, ...place }
    const rolled = conjure(run, { spell: "longCarpet", ...carpet })
    if (placeOf(run, rolled, 0)) return true
    run.conjured = run.conjured.filter((other) => other !== rolled)
    return false
  },
  step(run, thing) {
    switch (thing.look) {
      case "rolling":
        return rollOut(run, thing)
      case "lying":
        if (thing.age >= LYING_STEPS) pull(run, thing)
        return true
      case "pulled":
        return drag(run, thing)
      default: {
        // A strip goes with the end of its carpet.
        const carpet = run.conjured.find(
          ({ spell, look }) => spell === "longCarpet" && look !== "strip",
        )
        const isBack = carpet?.look === "pulled" && carpet.reach < thing.count
        return !!carpet && !isBack
      }
    }
  },
}
