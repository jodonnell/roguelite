import { chargeSpell } from "@/src/sim/conjure"
import { floorUnder, mightOf } from "@/src/sim/finds/harm"
import { WHOLE } from "@/src/sim/gear"
import { sendFireflies } from "@/src/sim/spell"
import type { Run } from "@/src/sim/state"
import type { Power } from "./power"
import { isCutting } from "@/src/sim/tricks"
import { tellPower } from "./tell"

export const LAMP_STEPS = 420
/** How far its light gets. */
export const LAMP_REACH = 270
/** What a firefly from the lamp takes, and how long none comes after it. */
const LAMP_PART = 0.85
const LAMP_REST = 16
/** How high over its foot it burns. */
const LAMP_HEIGHT = 96
/** It stands so far behind the hero, or nobody would see it. */
const BEHIND = 72

const isInLight = ({ gear, hero, at }: Run) => {
  const { lamp } = gear.powers
  return (
    lamp?.room === at &&
    Math.hypot(hero.x - lamp.x, hero.y - lamp.y) < LAMP_REACH
  )
}

/** Whether a press of the spell key was taken, and so the knack has begun. */
const hasBegun = ({ hero, gear: { powers } }: Run) => {
  const before = powers.key
  const isDown = hero.held.spell
  powers.key = { isDown, wait: hero.spellWait }
  // By itself a press is forgotten one step at a time.
  const isPressed = isDown && !before.isDown
  return hero.spellWait === 0 && (isPressed || before.wait > 1)
}

export const lamplighter: Power = {
  step(run, count) {
    const { powers } = run.gear
    const { lamp } = powers
    powers.lampRest = Math.max(0, powers.lampRest - 1)
    if (!lamp) return
    lamp.steps -= 1
    if (lamp.steps <= 0 || lamp.room !== run.at || count < WHOLE) {
      powers.lamp = null
      return
    }
    // They stay in the light while there is nobody to fly to.
    const isWanted = run.rooms[run.at].foes.length > 0 && powers.lampRest === 0
    if (!isWanted || !isInLight(run) || !isCutting(run)) return
    powers.lampRest = LAMP_REST
    const from = { x: lamp.x, y: lamp.y - LAMP_HEIGHT }
    sendFireflies(run, 1, mightOf(run) * LAMP_PART, from)
    tellPower(run, "lamplighter", "spark", from)
  },
  hear(run, count) {
    const { hero, events, gear } = run
    // Each blow counts once more towards a found spell.
    chargeSpell(run, events)
    const hasCast = events.some(
      (event) => event.type === "spell" && event.deed === "cast",
    )
    const isLit = hasBegun(run) || hasCast
    // One that burns stays, so that a fight can be held around it.
    if (count < WHOLE || !isLit || isInLight(run)) return
    const { grid } = run.rooms[run.at]
    const floorAt = (x: number) => floorUnder(grid, x, hero.y - hero.height / 2)
    const behind = hero.x - hero.facing * BEHIND
    const y = floorAt(hero.x)
    if (y === null) return
    const x = floorAt(behind) === y ? behind : hero.x
    gear.powers.lamp = { room: run.at, x, y, steps: LAMP_STEPS }
    tellPower(run, "lamplighter", "lamp", { x, y }, LAMP_REACH)
  },
}
