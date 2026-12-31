import {
  goesDown,
  type Hero,
  startBlow,
  startMove,
  startPlunge,
} from "@/src/sim/hero"
import type { MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { Style } from "./style"

/** In the air it stabs at what is under it, as its place is over a foe. */
const AIR_UNDER = 95
/** A dash goes on for so many steps more, to get out of a foe that is wide. */
const MOST_BEYOND = 12
/** With a wall behind the foe there is no way but up. */
const HOP_OFF_SPEED = 15

const knackOf = ({ knack }: Hero): MagpieKnack | null =>
  knack?.of === "magpie" ? knack : null

/** Looks back at the foe that it has just gone through, though it runs on. */
const turnBack = (hero: Hero, reach: number) => {
  const passed = knackOf(hero)?.passed
  if (!passed) return
  const back = passed.x - hero.x
  if (back * hero.facing < 0 && Math.abs(back) < reach * 2) {
    hero.facing = back < 0 ? -1 : 1
    hero.vx = 0
  }
}

/** Many small stabs, and a dash through foes that opens them to these. */
export const magpie: Style = {
  attack: {
    press(now) {
      const { hero, stats } = now
      const isPressed = hero.attackWait > 0
      if ((!isPressed && !hero.held.attack) || hero.move !== "free") return
      if (goesDown(now) && (isPressed || stats.vault > 0)) {
        startPlunge(now)
        return
      }
      startBlow(now, hero.isGrounded ? null : { under: AIR_UNDER })
      turnBack(hero, stats.reach)
    },
  },
  dash: {
    step({ hero, stats }) {
      const state = knackOf(hero)
      if (hero.moveSteps === 1 && state) state.isPassing = false
      hero.vx = hero.facing * stats.dashSpeed
      hero.vy = 0
      const most = stats.dashSteps + (state?.isPassing ? MOST_BEYOND : 0)
      if (hero.moveSteps < most) return
      startMove(hero, "free")
      hero.vx = hero.facing * stats.speed
      if (state?.isPassing) hero.vy = -HOP_OFF_SPEED
    },
  },
}
