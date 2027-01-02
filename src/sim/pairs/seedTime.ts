import { type Direction } from "@/src/sim/body"
import { EMPTIED } from "@/src/sim/foes/sockdolager"
import { hasClearWay } from "@/src/sim/foes/clearWay"
import { loseHair } from "@/src/sim/foes/dandelord"
import { turnToHero } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { bothTo, daze, flyThere, type Pair } from "./pair"

const WITHIN = 11 * CELL
const FETCH_SPEED = 8
const FETCH_STEPS = 120
/** So far before the mouth of the sock it hangs. */
const BEFORE = 210
/** And so much lower than that: any more, and it would stand on the floor. */
const BELOW = 40
const WINDUP_STEPS = 62
/** How high over the floor of the hero the seeds of each wave fly. */
const LOW = [0.45, 1.15]
const HIGH = [3.1, 3.9, 4.7]
const WAVES = [
  { at: 2, heights: LOW },
  { at: 52, heights: HIGH },
  { at: 102, heights: LOW },
]
const STRIKE_STEPS = 140
const SEED = { look: "seed", size: 30, damage: 11, gravity: 0 } as const
const SEED_SPEED = 5.5
const SEED_STEPS = 150
const DAZED_STEPS = 100

/** All the seeds go the other way, with what was in the sock. */
const blowBack: NonNullable<Pair["breaks"]> = (team, run) => {
  const { lead: sock, mate: flower } = team
  if (!flower) return
  const way: Direction = (sock ?? flower).facing > 0 ? -1 : 1
  loseHair(flower, run, way)
  daze(flower, DAZED_STEPS)
}

/**
 * A dandelord has itself blown by a sock: its seeds come along with the gale in waves,
 * low, high and low again. Jump, stay down, and jump. Hit either of them while the sock
 * breathes in, and all of it goes the other way.
 */
export const seedTime: Pair = {
  name: "Seed Time",
  leads: ["sockdolager"],
  mates: ["dandelord"],
  fits({ lead, mate }, run) {
    const { hero } = run
    const away = Math.abs(hero.x - lead.x)
    return (
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      away > 3.5 * CELL &&
      away < WITHIN &&
      Math.abs(hero.y - lead.y) < 3 * CELL &&
      hasClearWay(lead, run)
    )
  },
  act(team, run, beat) {
    const { lead: sock, mate: flower } = team
    const { hero } = run
    if (sock.attack === EMPTIED) {
      blowBack(team, run)
      return "done"
    }
    sock.vx = 0
    sock.vy = 0
    const hang = (speed: number) =>
      flyThere(
        flower,
        sock.x + sock.facing * BEFORE,
        sock.y + BELOW,
        speed,
      )
    switch (beat) {
      case 0:
        turnToHero(sock, run)
        flower.facing = sock.facing
        if (sock.moodSteps > FETCH_STEPS) return "done"
        if (!hang(FETCH_SPEED)) return "on"
        bothTo(team, "windup")
        return "next"
      case 1:
        hang(FETCH_SPEED)
        if (sock.moodSteps < WINDUP_STEPS) return "on"
        bothTo(team, "strike")
        sock.aimY = hero.y
        return "next"
      default: {
        hang(FETCH_SPEED)
        const wave = WAVES.find(({ at }) => at === sock.moodSteps)
        for (const height of wave?.heights ?? []) {
          launch(run, {
            ...SEED,
            x: flower.x + sock.facing * 30,
            y: sock.aimY - height * CELL + SEED.size / 2,
            vx: sock.facing * SEED_SPEED,
            vy: 0,
            lasts: SEED_STEPS,
          })
        }
        if (sock.moodSteps < STRIKE_STEPS) return "on"
        bothTo(team, "rest")
        return "done"
      }
    }
  },
  breaks: blowBack,
}
