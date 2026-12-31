import { floorUnder, mightOf } from "@/src/sim/finds/harm"
import { WHOLE } from "@/src/sim/gear"
import { sendFireflies } from "@/src/sim/spell"
import type { Run } from "@/src/sim/state"
import type { Power } from "./power"
import { isCutting, tellPower } from "./tell"

/** By how many steps a hit brings the spell nearer. */
const SOONER = 12
export const LAMP_STEPS = 420
/** How far its light gets. */
export const LAMP_REACH = 270
/** What a firefly from the lamp takes, and how long none comes after it. */
const LAMP_PART = 0.85
const LAMP_REST = 16
/** How high over its foot it burns. */
const LAMP_HEIGHT = 96

const isInLight = ({ gear, hero, at }: Run) => {
  const { lamp } = gear.powers
  return (
    lamp?.room === at &&
    Math.hypot(hero.x - lamp.x, hero.y - lamp.y) < LAMP_REACH
  )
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
    if (events.some(({ type }) => type === "foeHit")) {
      hero.spellRest = Math.max(0, hero.spellRest - SOONER)
    }
    // Found spells light one just as well as the hero's own.
    const hasCast = events.some(
      (event) =>
        event.type === "cast" ||
        (event.type === "spell" && event.deed === "cast"),
    )
    if (count < WHOLE || !hasCast) return
    const { x } = hero
    const y = floorUnder(run.rooms[run.at].grid, x, hero.y - hero.height / 2)
    if (y === null) return
    gear.powers.lamp = { room: run.at, x, y, steps: LAMP_STEPS }
    tellPower(run, "lamplighter", "lamp", { x, y }, LAMP_REACH)
  },
}
