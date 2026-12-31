import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { setMood } from "@/src/sim/foes/foe"
import { type Grid } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { harmsOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import {
  awayFrom,
  conjure,
  type Conjured,
  foeById,
  foesHere,
  isFree,
  isSteady,
  type Spell,
  stun,
  targetOf,
  tell,
} from "./spell"

const REACH = 720
const LASTS = 330
/** Both need a moment to see where they are. */
const DIZZY_STEPS = 26
const SAFE_STEPS = 30
/** How far behind a foe the hero comes out that it can't push aside. */
const BEHIND = 26
const STEADY_DAMAGE = 1.5
/** What a foe takes from the others that take it for the hero, in plain blows. */
const STRUCK_DAMAGE = 1.6
const SHOT_DAMAGE = 1.3
/** A shot has left whoever threw it after so many steps. */
const THROWN_STEPS = 12

/** What is left where the hero was is seen for so long. */
export const PUFF_STEPS = 18

type Size = Readonly<{ width: number; height: number }>

const boxAt = (x: number, y: number, { width, height }: Size): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height,
  bottom: y,
})
const fits = (grid: Grid, x: number, y: number, size: Size) =>
  isFree(grid, boxAt(x, y, size))

const put = (body: Foe | Run["hero"], x: number, y: number) =>
  Object.assign(body, { x, y, wasX: x, wasY: y, vx: 0, vy: 0 })

/** They change places, or the hero comes out behind, if there is room for it. */
const changePlaces = (run: Run, foe: Foe) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const from = { x: hero.x, y: hero.y }
  const to = { x: foe.x, y: foe.y }
  const way = awayFrom(from.x, to.x)
  const canSwap =
    !isSteady(foe) &&
    fits(grid, from.x, from.y, foe) &&
    fits(grid, to.x, to.y, hero)
  if (canSwap) {
    put(foe, from.x, from.y)
    put(hero, to.x, to.y)
    if (foe.mood !== "rest") setMood(foe, "idle")
    foe.facing = way
    stun(foe, DIZZY_STEPS)
  } else {
    const behind = to.x + way * ((foe.width + hero.width) / 2 + BEHIND)
    if (fits(grid, behind, to.y, hero)) put(hero, behind, to.y)
  }
  hero.facing = awayFrom(hero.x, foe.x)
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
}

/** Whom a foe takes for the hero now, if somebody else has the hat on. */
export const hatOver = ({ conjured }: Run, foe: Foe) => {
  const hat = conjured.find(({ look }) => look === "hat")
  return hat && hat.foe !== foe.id ? { x: hat.x, y: hat.y } : null
}

/** What was meant for the hero hits whoever has the hat on. */
const takeBlows = (run: Run, hat: Conjured, foe: Foe) => {
  const box = boxOf(foe)
  for (const other of foesHere(run)) {
    if (other === foe) continue
    if (other.mood !== "strike") {
      hat.struck = hat.struck.filter((id) => id !== other.id)
      continue
    }
    if (hat.struck.includes(other.id)) continue
    if (!harmsOf(other).some((harm) => overlaps(harm, box))) continue
    hat.struck.push(other.id)
    tell(run, hat, "struck")
    hurtFoe(run, foe, hat.might * STRUCK_DAMAGE, awayFrom(other.x, foe.x))
  }
  for (const shot of run.shots) {
    if (shot.isFriendly || shot.age < THROWN_STEPS) continue
    if (!overlaps(boxOf(shot), box)) continue
    burst(run, shot)
    hurtFoe(run, foe, hat.might * SHOT_DAMAGE, shot.vx < 0 ? -1 : 1)
  }
}

export const somebodyElsesHat: Spell = {
  name: "Somebody Else's Hat",
  blurb: "Change places with a foe. The others take it for you.",
  cost: 120,
  cast(run) {
    const foe = targetOf(run, REACH)
    if (!foe) return false
    run.conjured = run.conjured.filter(({ look }) => look !== "hat")
    const { x, y, width, height } = run.hero
    const spell = "somebodyElsesHat"
    // It is seen where the hero went from.
    conjure(run, { spell, look: "puff", x, y, width, height })
    changePlaces(run, foe)
    const { id } = foe
    const at = { x: foe.x, y: foe.y, width: foe.width, height: foe.height }
    const hat = conjure(run, { spell, look: "hat", foe: id, ...at })
    if (isSteady(foe)) {
      const damage = hat.might * STEADY_DAMAGE
      hurtFoe(run, foe, damage, awayFrom(run.hero.x, foe.x))
    }
    return true
  },
  step(run, thing) {
    if (thing.look === "puff") return thing.age < PUFF_STEPS
    const foe = foeById(run, thing.foe)
    if (!foe || thing.age > LASTS) {
      tell(run, thing, "ended")
      return false
    }
    const { x, y, wasX, wasY, facing } = foe
    Object.assign(thing, { x, y, wasX, wasY, facing })
    takeBlows(run, thing, foe)
    return true
  },
}
