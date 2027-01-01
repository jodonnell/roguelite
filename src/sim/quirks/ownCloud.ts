import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { burstSoon } from "./burstSoon"
import { hurtLightly } from "./hurtLightly"
import type { Quirk } from "./quirk"

/** A small cloud with a temper of its own. */
export type Cloud = {
  x: number
  y: number
  /** Steps until it strikes back for a hit, or 0 if it has calmed down. */
  crossSteps: number
}

/** How high it flies over the feet, and how wide its rain is. */
const OVER = 250
const FOLLOWS = 0.09
const RAIN_ASIDE = 130
/** It gets dark before it strikes, so that nobody is surprised. */
const CROSS_STEPS = 34
const STRIKES_WITHIN = 640
const BOLT = 3.5

const nearest = ({ x, y }: Cloud, foes: readonly Foe[]): Foe | undefined => {
  const awayOf = (foe: Foe) => Math.hypot(foe.x - x, foe.y - y - OVER)
  return foes
    .filter((foe) => awayOf(foe) < STRIKES_WITHIN)
    .sort((a, b) => awayOf(a) - awayOf(b))[0]
}

/** Puts out wax that burns in the rain. */
const rain = ({ shots, events }: Run, cloud: Cloud) => {
  for (const shot of shots) {
    if (shot.look !== "puddle") continue
    if (Math.abs(shot.x - cloud.x) > RAIN_ASIDE || shot.y < cloud.y) continue
    burstSoon(shot)
    events.push({ type: "douse", x: shot.x, y: shot.y })
  }
}

export const ownCloud: Quirk = {
  name: "Own Weather",
  blurb:
    "Get hurt: lightning strikes an enemy. The cloud is its own. 15% less health.",
  change(stats) {
    stats.health = Math.round(stats.health * 0.85)
  },
  step(run) {
    const { odd, hero } = run
    odd.cloud ??= { x: hero.x, y: hero.y - OVER, crossSteps: 0 }
    const { cloud } = odd
    cloud.x += (hero.x - cloud.x) * FOLLOWS
    cloud.y += (Math.max(70, hero.y - OVER) - cloud.y) * FOLLOWS
    rain(run, cloud)
    if (cloud.crossSteps === 0) return
    cloud.crossSteps -= 1
    if (cloud.crossSteps > 0) return
    const foe = nearest(cloud, run.rooms[run.at].foes)
    if (!foe) return
    const { damage, cuts } = run.stats
    const y = foe.y - foe.height / 2
    run.events.push({
      type: "bolt",
      x: foe.x,
      y,
      fromX: cloud.x,
      fromY: cloud.y,
    })
    hurtLightly(run, foe, damage * cuts * BOLT, foe.x < cloud.x ? -1 : 1)
  },
  react({ odd, hero, events }) {
    if (!odd.cloud) return
    for (const { type } of events) {
      if (type === "heroHurt") odd.cloud.crossSteps = CROSS_STEPS
      if (type === "room") {
        odd.cloud = { x: hero.x, y: hero.y - OVER, crossSteps: 0 }
      }
    }
  },
}
