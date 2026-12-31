import { startMove, startPlunge } from "@/src/sim/hero"
import type { Style } from "./style"

/*
 * The one who strikes nobody. She points, on the run and in the air as well, and her
 * bees do it. The same five bees are her sting, her shield and her wings, so each that
 * she sends off is missing elsewhere. Her knack knows them, and reads both keys.
 */

/** Without a bee at her collar she only stumbles on. */
const STUMBLE_STEPS = 6
const STUMBLE_SPEED = 1.3

export const beekeeper: Style = {
  attack: {
    press(now) {
      const { hero } = now
      if (hero.attackWait === 0 || hero.move !== "free") return
      if (hero.held.down && !hero.isGrounded) startPlunge(now)
    },
  },
  dash: {
    step({ hero, stats }) {
      hero.vy = 0
      hero.vx = hero.facing * stats.speed * STUMBLE_SPEED
      if (hero.moveSteps >= STUMBLE_STEPS) startMove(hero, "free")
    },
  },
}
