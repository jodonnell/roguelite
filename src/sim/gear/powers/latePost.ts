import { WHOLE } from "@/src/sim/gear"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { powerOf } from "@/src/sim/strike"
import type { Power } from "./power"
import { isCutting } from "@/src/sim/tricks"
import { tellPower } from "./tell"

export const MOST_FEATHERS = 5
/** What each feather adds to the blows, and to the speed. */
const HARDER = 0.07
const FASTER = 0.03
const LETTER_PART = 0.45
const LETTER_SIZE = 60
const LETTER_SPEED = 25
const LETTER_STEPS = 26
const LETTER_FROM = 60

/**
 * Makes the hero as fast as its feathers. The stats may be others than in the last
 * step, and then they are as slow as ever.
 */
const hasten = ({ gear, stats }: Run) => {
  const by = 1 + FASTER * gear.powers.feathers
  const before = gear.hastened?.stats === stats ? gear.hastened.by : 1
  if (by === before) return
  stats.speed *= by / before
  gear.hastened = { stats, by }
}

export const latePost: Power = {
  step(run, count) {
    const { gear, hero } = run
    hasten(run)
    if (count < WHOLE || gear.powers.feathers < MOST_FEATHERS) return
    if (!isCutting(run)) return
    launch(run, {
      look: "letter",
      isFriendly: true,
      size: LETTER_SIZE,
      damage: powerOf(run) * LETTER_PART,
      gravity: 0,
      x: hero.x + (hero.isHigh ? 0 : hero.facing * LETTER_FROM),
      y: hero.y - (hero.height - LETTER_SIZE) / 2,
      vx: hero.isHigh ? 0 : hero.facing * LETTER_SPEED,
      vy: hero.isHigh ? -LETTER_SPEED : 0,
      lasts: LETTER_STEPS,
    })
  },
  blow: ({ gear }) => 1 + HARDER * gear.powers.feathers,
  hear(run) {
    const { powers } = run.gear
    if (run.events.some(({ type }) => type === "heroHurt")) {
      if (powers.feathers > 0) tellPower(run, "latePost", "lost")
      powers.feathers = 0
      return
    }
    const felled = run.events.filter(({ type }) => type === "foeFell").length
    const feathers = Math.min(MOST_FEATHERS, powers.feathers + felled)
    if (feathers === powers.feathers) return
    powers.feathers = feathers
    tellPower(run, "latePost", feathers < MOST_FEATHERS ? "feather" : "full")
  },
}
