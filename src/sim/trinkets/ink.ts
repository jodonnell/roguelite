import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { startle } from "./startle"
import { floorUnder } from "./ground"
import { lay, tellOf, type Trinket } from "./trinket"

export const DECOY_STEPS = 270
/** It stands for so long before a blow can burst it. */
const SETS_IN = 20
const DECOY_WIDTH = 56
const DECOY_HEIGHT = 126
export const SPLASH_REACH = 150
const SPLASH_STUN = 70

/**
 * It splashes up into a magpie of ink. Foes can't tell it from the real one, and go
 * for it, until one of them strikes it and gets it in the eyes.
 */
export const ink: Trinket = {
  name: "Ink",
  speed: 17,
  gravity: 0.5,
  up: 5.5,
  size: 38,
  damage: 5,
  lasts: 120,
  meets(run, things, one, what) {
    const x = what === "wall" ? one.wasX : one.x
    const y = what === "wall" ? one.wasY : one.y
    const floor = floorUnder(run, { x, y: y - one.height / 2 })
    // There is only one of them, as there is only one magpie.
    things.lying = things.lying.filter(({ trinket }) => trinket !== "ink")
    if (floor !== null) lay(things, "ink", x, floor)
    tellOf(run, "ink", 0.15, { x, y: floor ?? y })
    return false
  },
  lies: {
    steps: DECOY_STEPS,
    step(run, _, { x, y, age }) {
      const decoy: Box = {
        left: x - DECOY_WIDTH / 2,
        right: x + DECOY_WIDTH / 2,
        top: y - DECOY_HEIGHT,
        bottom: y,
      }
      const { foes } = run.rooms[run.at]
      const isStruck =
        foes.some(
          (foe) => foe.mood === "strike" && overlaps(decoy, boxOf(foe)),
        ) ||
        run.shots.some(
          (shot) => !shot.isFriendly && overlaps(decoy, boxOf(shot)),
        )
      if (age < SETS_IN || !isStruck) return true
      for (const foe of foes) {
        const away = Math.abs(foe.x - x) - foe.width / 2
        const isLevel = foe.y > y - 260 && foe.y - foe.height < y + 40
        if (away < SPLASH_REACH && isLevel) startle(run, foe, SPLASH_STUN)
      }
      tellOf(run, "splash", 0.3, { x, y: y - DECOY_HEIGHT / 2 })
      return false
    },
  },
}
