import { boxOf, overlaps } from "@/src/sim/body"
import { swingPhase } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  conjure,
  type Conjured,
  foesHere,
  follow,
  type Spell,
  tell,
} from "./spell"

const LASTS = 300
/** The blow comes again after so many steps, and is seen for so many more. */
const ECHO_AFTER = 26
const ECHO_STEPS = 12
/** What it takes, as a part of the first. */
const PART = 0.8
/** An echo hits as a swing does: over the head too, and a little behind. */
const OVER = 50
const BEHIND = 20

const isStriking = ({ hero, stats }: Run) =>
  swingPhase(hero, stats) === "active"

const listen = (run: Run, baton: Conjured) => {
  const { hero, stats } = run
  if (!isStriking(run) || baton.swing === hero.swings) return
  baton.swing = hero.swings
  baton.count += 1
  conjure(run, {
    spell: "encore",
    look: "echo",
    x: hero.x,
    y: hero.y,
    width: hero.width,
    height: hero.height + OVER,
    reach: stats.reach,
    might: stats.damage * stats.cuts * PART,
    count: baton.count,
  })
}

const strikeAgain = (run: Run, echo: Conjured) => {
  const { x, facing, reach } = echo
  const [left, right] = [x - facing * BEHIND, x + facing * reach].sort(
    (a, b) => a - b,
  )
  const box = { ...boxOf(echo), left, right }
  tell(run, echo, "came")
  for (const foe of foesHere(run)) {
    if (overlaps(box, boxOf(foe))) hurtFoe(run, foe, echo.might, facing)
  }
}

export const encore: Spell = {
  name: "Encore",
  blurb: "For a while, each of your blows strikes once more in the same place.",
  cost: 180,
  cast(run) {
    run.conjured = run.conjured.filter(({ look }) => look !== "baton")
    const { x, y, width, height } = run.hero
    conjure(run, { spell: "encore", look: "baton", x, y, width, height })
    return true
  },
  step(run, thing) {
    if (thing.look === "echo") {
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
