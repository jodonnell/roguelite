import {
  goesDown,
  isAsked,
  startBlow,
  startMove,
  startPlunge,
} from "@/src/sim/hero"
import type { Stats } from "@/src/sim/stats"
import type { Style } from "./style"

/*
 * The one who strikes nobody. She points, on the run and in the air as well, and her
 * bees do it. The same five bees are her sting, her shield and her wings, so each that
 * she sends off is missing elsewhere. Her knack knows them, and reads both keys.
 */

/** Without a bee at her collar she only stumbles on. */
const STUMBLE_STEPS = 6
const STUMBLE_SPEED = 1.3

/**
 * What she has found is no more to her than the dipper: she points with it as she goes,
 * and that sends the bees. But whatever else it can do, it does.
 */
const WAVE_PART = 0.4
const KEEPS_GOING = 1.8
const wave = ({ damage, speed }: Stats): Partial<Stats> => ({
  damage: damage * WAVE_PART,
  speed: speed * KEEPS_GOING,
  lunge: 0,
  recoil: 0,
})

export const beekeeper: Style = {
  attack: {
    press(now) {
      const { hero, stats } = now
      if (!isAsked(now) || hero.move !== "free") return
      if (goesDown(now)) startPlunge(now)
      else if (stats.isFound) startBlow(now, wave(stats))
    },
    needsNoWeapon: true,
  },
  dash: {
    step({ hero, stats }) {
      hero.vy = 0
      hero.vx = hero.facing * stats.speed * STUMBLE_SPEED
      if (hero.moveSteps >= STUMBLE_STEPS) startMove(hero, "free")
    },
  },
}
